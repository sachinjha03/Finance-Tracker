import { readFileSync, writeFileSync } from "node:fs";
const base = "android/app/src/main/";
const manifest = base + "AndroidManifest.xml";
writeFileSync(
  manifest,
  readFileSync(manifest, "utf8")
    .replace(/@mipmap\/ic_launcher(_round)?/g, "@drawable/ember_wallet")
    .replace('android:allowBackup="true"', 'android:allowBackup="false"'),
);
// Share the same flat paths between the web favicon and Android VectorDrawable.
const paths = [
  ...readFileSync("wallet.svg", "utf8").matchAll(
    /<path fill="([^"]+)" d="([^"]+)"\s*\/>/g,
  ),
];
if (!paths.length) throw Error("Missing wallet paths");
writeFileSync(
  base + "res/drawable/ember_wallet.xml",
  `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${paths.map(([, fill, d]) => `<path android:fillColor="${fill}" android:pathData="${d}"/>`).join("\n")}
</vector>`,
);
