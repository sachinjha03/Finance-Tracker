# My CA

Offline personal finance tracker in INR. Income adds to available funds. Expenses and investment contributions reduce them. The dashboard covers the selected month or calendar year. Select the download icon on Dashboard to export a month or year. Each row includes its account. Earlier entries without accounts remain unassigned until edited.

Use Node 24 and npm ci. Run npm run dev for development or npm run build for a self-contained dist/index.html. Run node test.js after building with Chromium installed (set CHROME to override its location).

Run npm run android to generate and sync the Capacitor Android project, apply the wallet icon and disable Android backup. Open the generated android folder in Android Studio for device testing.

All new installs start empty. Records use localStorage in the current browser or WebView. Clearing site data or uninstalling removes records. Export before clearing. Excel files are unencrypted.

Icons by Lucide (ISC and MIT), Inter via Fontsource (OFL).

## Signed Android release

The direct APK build uses mobile/MainActivity.java with the bundled web UI, no network permission and Android's document picker for Excel. Use JDK 21, Android SDK platform 35 and build tools 35.0.0. Set ANDROID_HOME, KEYSTORE (absolute path to your private release keystore) and STORE_PASSWORD securely. Run bash mobile/build.sh after npm ci. Keep signing material outside Git. Use the same key and increment versionCode for updates.

To verify the packaged UI, extract assets/index.html from My-CA.apk and run TEST_HTML=/path/to/extracted/index.html node test.js. This simulates the native export bridge. Verify installation, keyboard, persistence and document saving on Android before distribution.

## My CA 1.1

Android 12+ uses the system splash with the wallet drawable. Older versions use the in-app splash. The existing application ID and local storage origin are retained for upgrades.

Open Categories → Accounts for payment accounts. Net worth uses manual balances independent of transactions and exports. On Android the PIN is processed with an installation-specific Android Keystore HMAC key before PBKDF2 and AES-GCM encryption. A four-digit PIN has limited entropy. There is no PIN recovery. Clearing storage or uninstalling destroys access. The lock protects the net worth panel only.

Run node vault.test.js after building to test the PIN and balance flows. These browser tests simulate Android bridge calls and do not exercise Android Keystore hardware or native startup.
