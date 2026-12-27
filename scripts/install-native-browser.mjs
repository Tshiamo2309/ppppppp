import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const base = resolve(root, 'android/app/src/main');
const javaDir = resolve(base, 'java/com/powerplay/admin');
await mkdir(javaDir, { recursive: true });

const plugin = String.raw`package com.powerplay.admin;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PowerPlayBrowser")
public class PowerPlayBrowserPlugin extends Plugin {
    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url", "https://www.google.com");
        Intent intent = new Intent(getContext(), PowerPlayBrowserActivity.class);
        intent.putExtra("start_url", url);
        getActivity().runOnUiThread(() -> {
            getActivity().startActivity(intent);
            call.resolve();
        });
    }
}`;

const activity = String.raw`package com.powerplay.admin;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.view.View;
import android.view.ViewGroup;
import android.view.Gravity;
import android.view.Window;
import android.view.WindowManager;
import android.view.KeyEvent;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.widget.*;
import android.text.InputType;
import java.util.Locale;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class PowerPlayBrowserActivity extends Activity {
    private WebView web;
    private EditText address;
    private TextView status;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private FrameLayout root;
    private Button backButton, forwardButton, fullButton;
    private boolean immersiveMode = false;
    private static final Set<String> BLOCKED = new HashSet<>(Arrays.asList(
        "doubleclick.net","googlesyndication.com","googleadservices.com",
        "adservice.google.com","adnxs.com","popads.net","popcash.net",
        "taboola.com","outbrain.com","zedo.com","adform.net","exoclick.com",
        "trafficjunky.net","propellerads.com","clickadu.com","hilltopads.net"
    ));

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(12, 54, 37));
        getWindow().setNavigationBarColor(Color.BLACK);
        buildScreen();
        String initial = getIntent().getStringExtra("start_url");
        loadAddress(initial == null ? "https://www.google.com" : initial);
    }

    private void buildScreen() {
        root = new FrameLayout(this);
        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(Color.WHITE);
        root.addView(shell, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.VERTICAL);
        bar.setPadding(dp(10), dp(8), dp(10), dp(8));
        bar.setBackgroundColor(Color.rgb(12, 54, 37));
        shell.addView(bar, new LinearLayout.LayoutParams(-1, -2));

        LinearLayout addressRow = new LinearLayout(this);
        addressRow.setGravity(Gravity.CENTER_VERTICAL);
        bar.addView(addressRow, new LinearLayout.LayoutParams(-1, dp(46)));
        address = new EditText(this);
        address.setSingleLine(true);
        address.setTextColor(Color.BLACK);
        address.setHintTextColor(Color.GRAY);
        address.setHint("Search or enter website address");
        address.setTextSize(14);
        address.setPadding(dp(12), 0, dp(8), 0);
        address.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        address.setImeOptions(EditorInfo.IME_ACTION_GO);
        address.setBackgroundColor(Color.WHITE);
        addressRow.addView(address, new LinearLayout.LayoutParams(0, -1, 1));
        Button go = button("Go");
        addressRow.addView(go, new LinearLayout.LayoutParams(dp(58), -1));
        go.setOnClickListener(v -> submitAddress());
        address.setOnEditorActionListener((v, action, event) -> {
            if (action == EditorInfo.IME_ACTION_GO || (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER)) {
                submitAddress(); return true;
            }
            return false;
        });

        LinearLayout controls = new LinearLayout(this);
        controls.setGravity(Gravity.CENTER);
        controls.setPadding(0, dp(7), 0, 0);
        bar.addView(controls, new LinearLayout.LayoutParams(-1, dp(42)));
        backButton = addControl(controls, "‹ Back", () -> { if (web != null && web.canGoBack()) web.goBack(); });
        forwardButton = addControl(controls, "Forward ›", () -> { if (web != null && web.canGoForward()) web.goForward(); });
        addControl(controls, "↻", () -> { if (web != null) web.reload(); });
        addControl(controls, "Home", () -> loadAddress("https://www.google.com"));
        fullButton = addControl(controls, "⛶ Full", this::toggleImmersiveMode);
        addControl(controls, "✕", this::finish);

        status = new TextView(this);
        status.setText("Ready");
        status.setTextColor(Color.rgb(90, 100, 95));
        status.setTextSize(11);
        status.setPadding(dp(10), dp(3), dp(10), dp(3));
        shell.addView(status, new LinearLayout.LayoutParams(-1, dp(22)));

        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
                if (scheme.equals("http") || scheme.equals("https")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String host = request.getUrl().getHost();
                if (host != null) {
                    String h = host.toLowerCase(Locale.ROOT);
                    for (String domain : BLOCKED) {
                        if (h.equals(domain) || h.endsWith("." + domain)) {
                            return new WebResourceResponse("text/plain", "UTF-8", null);
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
            @Override public void onPageStarted(WebView view, String url, Bitmap icon) {
                address.setText(url); status.setText("Loading…"); updateNavigationButtons();
            }
            @Override public void onPageFinished(WebView view, String url) {
                address.setText(url); status.setText(view.getTitle() == null ? url : view.getTitle()); updateNavigationButtons();
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) status.setText("Unable to load page. Check your connection or address.");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int progress) {
                if (progress < 100) status.setText("Loading " + progress + "%");
            }
            @Override public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view; customViewCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(-1, -1));
                shell.setVisibility(View.GONE);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            }
            @Override public void onHideCustomView() { hideCustomView(); }
        });
        shell.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
    }

    private Button button(String label) {
        Button b = new Button(this);
        b.setText(label); b.setTextColor(Color.WHITE); b.setTextSize(13);
        b.setAllCaps(false); b.setPadding(dp(4), 0, dp(4), 0);
        b.setBackgroundColor(Color.rgb(25, 105, 69));
        return b;
    }
    private Button addControl(LinearLayout row, String label, Runnable action) {
        Button b = button(label);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1);
        lp.setMargins(dp(2), 0, dp(2), 0);
        row.addView(b, lp); b.setOnClickListener(v -> action.run());
        return b;
    }
    private void updateNavigationButtons() {
        if (backButton != null && web != null) backButton.setEnabled(web.canGoBack());
        if (forwardButton != null && web != null) forwardButton.setEnabled(web.canGoForward());
    }
    private void toggleImmersiveMode() {
        immersiveMode = !immersiveMode;
        applyImmersiveMode();
        if (fullButton != null) fullButton.setText(immersiveMode ? "⛶ Exit" : "⛶ Full");
    }
    private void applyImmersiveMode() {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                if (immersiveMode) {
                    controller.hide(android.view.WindowInsets.Type.statusBars() | android.view.WindowInsets.Type.navigationBars());
                    controller.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                } else {
                    controller.show(android.view.WindowInsets.Type.statusBars() | android.view.WindowInsets.Type.navigationBars());
                }
            }
        } else {
            int flags = immersiveMode
                ? (View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE)
                : View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
            getWindow().getDecorView().setSystemUiVisibility(flags);
        }
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveMode && customView == null) applyImmersiveMode();
    }
    private void submitAddress() {
        String value = address.getText().toString().trim();
        ((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(), 0);
        loadAddress(value);
    }
    private void loadAddress(String value) {
        if (value == null || value.trim().isEmpty()) return;
        String target = value.trim();
        if (!target.matches("(?i)^https?://.*")) {
            if (target.matches("(?i)^[a-z0-9.-]+\\.[a-z]{2,}([/:?#].*)?$")) target = "https://" + target;
            else target = "https://www.google.com/search?q=" + Uri.encode(target);
        }
        web.loadUrl(target);
    }
    private int dp(int v) { return (int)(v * getResources().getDisplayMetrics().density + 0.5f); }
    private void hideCustomView() {
        if (customView == null) return;
        root.removeView(customView); customView = null;
        if (customViewCallback != null) customViewCallback.onCustomViewHidden();
        customViewCallback = null;
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (root.getChildCount() > 0) root.getChildAt(0).setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed() {
        if (customView != null) { hideCustomView(); return; }
        if (immersiveMode) { immersiveMode = false; applyImmersiveMode(); if (fullButton != null) fullButton.setText("⛶ Full"); return; }
        if (web != null && web.canGoBack()) { web.goBack(); updateNavigationButtons(); }
        else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        if (web != null) { web.stopLoading(); web.destroy(); }
        super.onDestroy();
    }
}`;

const mainActivity = String.raw`package com.powerplay.admin;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(PowerPlayBrowserPlugin.class);
        super.onCreate(savedInstanceState);
    }
}`;

await writeFile(resolve(javaDir, 'PowerPlayBrowserPlugin.java'), plugin);
await writeFile(resolve(javaDir, 'PowerPlayBrowserActivity.java'), activity);
await writeFile(resolve(javaDir, 'MainActivity.java'), mainActivity);

const manifestPath = resolve(base, 'AndroidManifest.xml');
let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('android.permission.INTERNET')) {
  manifest = manifest.replace('<manifest', '<manifest');
  manifest = manifest.replace(/<application/, '<uses-permission android:name="android.permission.INTERNET" />\n    <application');
}
if (!manifest.includes('PowerPlayBrowserActivity')) {
  manifest = manifest.replace(/<\/application>/, '        <activity android:name=".PowerPlayBrowserActivity" android:exported="false" android:configChanges="keyboard|keyboardHidden|orientation|screenSize" android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>');
}
await writeFile(manifestPath, manifest);
console.log('Installed PowerPlay native WebView browser.');
