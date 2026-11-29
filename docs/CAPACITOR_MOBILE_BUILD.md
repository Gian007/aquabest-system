# AquaBest Mobile App Build Guide (Capacitor Android & iOS)

AquaBest is packaged with **Capacitor** (`appId: com.aquabest.fairview`, `appName: AquaBest`, `webDir: dist`) so the exact same mobile-first React + Vite codebase builds into a native Android `.apk` and an iOS Xcode project.

---

## 1. Prerequisites

| Target | Requirements |
| :--- | :--- |
| **Shared (All Platforms)** | Node.js 20+, `npm install` completed at repo root |
| **Android APK** | Android Studio (Ladybug / Meerkat or newer), Android SDK Platform 34+, JDK 17+ (`JAVA_HOME` configured) |
| **iOS App** | macOS with Xcode 15+, CocoaPods (`sudo gem install cocoapods`), Apple Developer account (free personal team works for local device testing) |

---

## 2. Connecting the Mobile App to Your Live Backend

When running inside a Capacitor WebView (`https://localhost` on Android or `capacitor://localhost` on iOS), relative `/api` requests need a target backend URL unless you are running in offline static Demo Mode.

### Option A — Build-Time API URL (Recommended for Proposal Defense & Production)
Create or update `.env.api` (or `.env.local`) in the repository root before building:

```env
# Run in API mode so the mobile app syncs live with your laptop's SQLite backend
VITE_DATA_MODE=api

# Point to your active Cloudflare Tunnel / ngrok HTTPS URL (no trailing slash)
# OR your laptop's LAN IP on the same Wi-Fi (e.g., http://192.168.1.25:8787)
VITE_API_BASE_URL=https://your-tunnel-subdomain.trycloudflare.com
```

Then rebuild and sync the mobile projects:

```bash
npm run build -- --mode api
npx cap sync
```

> **Note:** CORS is pre-enabled in `server/app.js` and `capacitor.config.json` enables `cleartext: true` + `androidScheme: 'https'` so both HTTPS tunnels and local LAN IPs connect cleanly without CORS or mixed-content errors.

### Option B — Offline Standalone Demo Mode (Zero Backend Needed)
If you want an APK that works completely offline on any phone with the bundled 3-month dataset:

```bash
npm run build:pages
npx cap sync
```

---

## 3. Building the Android `.apk`

Native Android project path: `android/`

### Method 1 — Command Line (Fastest Debug APK)
From the repository root:

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

*(On Windows PowerShell / CMD, run `.\gradlew.bat assembleDebug` inside `android\`.)*

Your installable Android APK will be generated at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Transfer `app-debug.apk` to any Android phone (USB, Google Drive, or Messenger) and tap to install (enable **Install unknown apps** if prompted).

### Method 2 — Android Studio (Run on Device or Signed Release APK / AAB)
```bash
npm run cap:android
```
1. Wait for Gradle Sync to complete in Android Studio.
2. Connect an Android phone with **USB Debugging** enabled (or select an Android Virtual Device) and click **Run ▶**.
3. To generate a signed release APK or Play Store `.aab`, choose **Build → Generate Signed App Bundle / APK**.

---

## 4. Building the iOS Project (Xcode on macOS)

Native iOS project path: `ios/`

> iOS binaries must be compiled on macOS using Xcode.

1. Sync the latest web build into the iOS workspace:
   ```bash
   npm run build
   npx cap sync ios
   ```
2. Open the Xcode workspace:
   ```bash
   npx cap open ios
   ```
   *(Or open `ios/App/App.xcworkspace` directly in Xcode.)*
3. In Xcode:
   - Select the **App** target → **Signing & Capabilities** → choose your Apple **Team** and verify Bundle Identifier `com.aquabest.fairview`.
   - Select your connected iPhone (or an iOS Simulator such as iPhone 15) in the device picker and press **⌘R (Run)**.
4. For distribution (TestFlight / App Store), choose **Product → Archive** → **Distribute App**.

---

## 5. Quick Reference Scripts

| Command | Action |
| :--- | :--- |
| `npm run cap:sync` | Runs `npm run build` and syncs `dist/` into both `android/` and `ios/` |
| `npm run cap:android` | Builds `dist/`, syncs Android, and opens Android Studio |
| `npm run cap:ios` | Builds `dist/`, syncs iOS, and opens Xcode (macOS only) |
