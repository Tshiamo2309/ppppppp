# PowerPlay Android app

This repository contains the existing PowerPlay learner portal and a Capacitor-based native Android wrapper.

## What is packaged

The Android app bundles the existing learner login, learner dashboard, Grade 11 and Grade 12 learning pages, and their local assets. The admin portal is intentionally excluded from the learner app bundle. The website files and existing Supabase integration are not redesigned by this setup.

## Requirements for a local Android build

- Node.js 22 or later
- Android Studio and Android SDK
- Android SDK Platform 36

## Build locally

```bash
npm install
npm run android:add
npm run android:open
```

For later web-content updates:

```bash
npm run android:sync
```

In Android Studio, select a device or emulator and run the app. To create a debug APK, use Build > Build Bundle(s) / APK(s) > Build APK(s), or run `cd android && ./gradlew assembleDebug`.

## Build an APK using GitHub Actions

Open the repository's Actions tab, select **Build PowerPlay Android APK**, choose **Run workflow**, and wait for the build to finish. Download the `PowerPlay-Android-APK` artifact from the completed run. It contains `app-debug.apk`, which can be installed on an Android device for testing.

The debug APK is for private testing. A signed release build and Play Store publishing are separate steps.
