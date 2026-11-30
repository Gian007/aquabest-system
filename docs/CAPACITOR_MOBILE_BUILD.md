# AquaBest Capacitor Mobile Build Guide (Android & iOS)

AquaBest is packaged with **Capacitor 8** (`capacitor.config.json`: `appId: "com.aquabest.fairview"`, `appName: "AquaBest"`, `webDir: "dist"`) and connects directly to **Supabase BaaS** (with automatic local Demo fallback when `.env` keys are unset).

---

## Native Plugins Bundled
- `@capacitor/filesystem` — writes generated PDF reports and Payment QR images into `Directory.Cache` on Android/iOS WebViews (fixing silent `<a download>` failures).
- `@capacitor/share` — opens the native OS Share / Save sheet for PDF reports, receipts, and Payment QR images.
- `@capacitor/local-notifications` — native staff assignment alerts, 15-minute refill SLA warnings, and customer order updates.
- `@capacitor/haptics` — tactile mobile feedback on POS/task confirmations.
- `@capacitor/status-bar` — edge-to-edge Light & Dark status bar integration.

---

## Syncing Web Assets to Android & iOS

```bash
npm run build
npx cap sync
```

---

## Building Android `.apk` (Windows, macOS, or Linux)

You can build Android `.apk` files directly via Android Studio or Gradle CLI:

```bash
# 1. Build web bundle & sync Android project
npm run build
npx cap sync android

# 2. Build Business-only or Customer-only Debug APK
cd android
./gradlew assembleDebug
# Or flavored dual APKs:
# VITE_APP_TARGET=business npm run build && npx cap sync android && ./gradlew assembleBusinessDebug
# VITE_APP_TARGET=customer npm run build && npx cap sync android && ./gradlew assembleCustomerDebug
```

Or open in Android Studio:
```bash
npm run cap:android
```

---

## Building Signed iOS `.ipa` (Requires macOS + Xcode)

- **Signed iOS `.ipa` for physical iPhones / App Store / TestFlight requires a Mac with Xcode installed.**
- On macOS:
  ```bash
  npm run cap:ios
  ```
  Then select your Apple Developer Team under **Signing & Capabilities** in Xcode and choose **Product → Archive → Distribute App**.
- On GitHub Actions (`macos-latest`), `.github/workflows/build-ios-ipa.yml` automatically builds unsigned `AquaBest-Business.ipa` and `AquaBest-Customer.ipa` artifacts for Xcode signing or sideloading (AltStore / Sideloadly).
