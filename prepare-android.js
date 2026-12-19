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
    /<path fill="([^"]+)"(?: stroke="([^"]+)" stroke-width="([^"]+)" stroke-linecap="round" stroke-linejoin="round")? d="([^"]+)"\s*\/>/g,
  ),
];
if (!paths.length) throw Error("Missing wallet paths");
writeFileSync(
  base + "res/drawable/ember_wallet.xml",
  `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${paths.map(([, fill, stroke, width, d]) => `<path ${stroke ? `android:strokeColor="${stroke}" android:strokeWidth="${width}" android:strokeLineCap="round" android:strokeLineJoin="round"` : `android:fillColor="${fill}"`} android:pathData="${d}"/>`).join("\n")}
</vector>`,
);

const strings = base + "res/values/strings.xml";
const { appName } = JSON.parse(readFileSync("capacitor.config.json", "utf8"));
writeFileSync(
  strings,
  readFileSync(strings, "utf8").replace(
    /(<string name="(?:app_name|title_activity_main)">)[^<]*/g,
    "$1" + appName,
  ),
);
