(()=>{"use strict";
const installButton=document.getElementById("installAppButton");
let deferredInstallPrompt=null;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isStandalone=()=>window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(error=>console.error("PowerPlay offline setup:",error));});}
function hideInstallButton(){if(installButton)installButton.hidden=true;}
if(isStandalone())hideInstallButton();
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();deferredInstallPrompt=event;if(installButton)installButton.hidden=false;});
window.addEventListener("appinstalled",()=>{deferredInstallPrompt=null;hideInstallButton();});
function showInstallHelp(){
 let modal=document.getElementById("pwa-install-help");
 if(!modal){
  modal=document.createElement("div");modal.id="pwa-install-help";
  modal.style.cssText="position:fixed;inset:0;z-index:20000;background:rgba(10,20,14,.66);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Arial,sans-serif";
  const panel=document.createElement("section");
  panel.style.cssText="width:min(100%,390px);background:#fff;color:#263a30;border-radius:18px;padding:24px;box-shadow:0 18px 60px rgba(0,0,0,.25);line-height:1.6";
  const title=document.createElement("h2");title.textContent="Install PowerPlay";title.style.cssText="margin:0 0 10px;color:#123d2c;font-size:21px";
  const copy=document.createElement("p");copy.style.cssText="font-size:14px;margin:0 0 15px";
  copy.textContent=isIOS?"On your iPhone or iPad, open this page in Safari. Tap the Share button, scroll down and choose “Add to Home Screen”, then tap “Add”." :"In your browser, open the menu (⋮ on Chrome) and choose “Install app” or “Add to Home screen”. Follow the prompts to finish.";
  const note=document.createElement("p");note.style.cssText="font-size:12px;color:#68756c;margin:0 0 18px";
  note.textContent=isIOS?"PowerPlay will then appear on your Home Screen and open in its own app window.":"If your browser does not show Install app yet, choose Add to Home screen instead.";
  const close=document.createElement("button");close.type="button";close.textContent="Got it";close.style.cssText="width:100%;border:0;border-radius:10px;background:#176b45;color:#fff;padding:12px;font-weight:700;font-size:14px";
  close.addEventListener("click",()=>modal.remove());panel.append(title,copy,note,close);modal.append(panel);
  modal.addEventListener("click",event=>{if(event.target===modal)modal.remove();});
  document.body.append(modal);
 }
}
if(installButton){installButton.addEventListener("click",async()=>{
 if(deferredInstallPrompt){deferredInstallPrompt.prompt();try{await deferredInstallPrompt.userChoice;}catch(error){console.warn("Install prompt:",error);}deferredInstallPrompt=null;return;}
 showInstallHelp();
});}
})();