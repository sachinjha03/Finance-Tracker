import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const base = "android/app/src/main/";
copyFileSync("wallet.xml", base + "res/drawable/ember_wallet.xml");
const manifest = base + "AndroidManifest.xml";
writeFileSync(
  manifest,
  readFileSync(manifest, "utf8")
    .replace(/@mipmap\/ic_launcher(_round)?/g, "@drawable/ember_wallet")
    .replace('android:allowBackup="true"', 'android:allowBackup="false"'),
);
