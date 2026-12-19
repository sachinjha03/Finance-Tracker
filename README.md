# Ember Wallet

Offline personal finance tracker in INR. Income adds to available funds. Expenses and investment contributions reduce them. The dashboard covers the selected month or calendar year. Excel exports include all periods.

Use Node 24 and npm ci. Run npm run dev for development or npm run build for a self-contained dist/index.html. Run node test.js after building with Chromium installed (set CHROME to override its location).

Run npm run android to generate and sync the Capacitor Android project, apply the wallet icon and disable Android backup. Open the generated android folder in Android Studio for device testing.

Browser previews start with removable sample entries. Native installs start empty. Records use localStorage in the current browser or WebView. Clearing site data or uninstalling removes records. Export before clearing. Excel files are unencrypted.

Icons by Lucide (ISC and MIT), Manrope via Fontsource (OFL).
