# Building the Android app

The Android project is in `android/` (Capacitor). It wraps the same web app, so a change to the web code is a change to the app.

## One time setup
1. Install **Node.js 20+** and **Android Studio** (latest). Android Studio brings its own JDK and Android SDK.
2. In this folder, run `npm install`.

## Open and run
1. Run `npm run android`. It builds the web app, copies it into the Android project and opens Android Studio.
   (Or run `npm run build`, then `npx cap sync android`, then open the `android` folder in Android Studio yourself.)
2. Wait for Gradle sync to finish (the first time it downloads a lot).
3. Pick a phone or emulator at the top and press the green Run button.

## Make an APK to share
Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)**. The file lands in `android/app/build/outputs/apk/debug/app-debug.apk`.

## Play Store
Use **Build > Generate Signed App Bundle / APK**, create a keystore (keep it safe, you cannot replace it later), and choose **Android App Bundle**.
Change `appId` in `capacitor.config.json` (and the package folder) to your own ID before publishing. Raise `versionCode` in `android/app/build.gradle` for every upload.

## Notes
- **Printing:** Android WebViews ignore `window.print()`. `MainActivity.java` adds a small bridge, so the Report buttons open the system print dialog, where "Save as PDF" works. This was written without an Android device to test on, so check it once.
- Saved details live in the app's own storage and stay on the phone.
- The build was prepared without access to the Android SDK, so it has not been compiled yet. If Gradle reports a version problem, accept Android Studio's suggested upgrade.
