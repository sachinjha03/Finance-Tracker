#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
tools="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
out=$(mktemp -d)
mkdir -p "$out/res/drawable" "$out/classes"
npm run android
cp -r mobile/res/. "$out/res/"
cp android/app/src/main/res/drawable/ember_wallet.xml "$out/res/drawable/"
"$tools/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$tools/aapt2" link -I "$platform" --manifest mobile/AndroidManifest.xml -A dist -o "$out/app.apk" "$out/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -classpath "$platform" -d "$out/classes" mobile/MainActivity.java
"$tools/d8" --lib "$platform" --min-api 26 --output "$out" "$out"/classes/app/emberwallet/finance/*.class
(cd "$out" && zip -q app.apk classes.dex)
"$tools/zipalign" -f 4 "$out/app.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks "$KEYSTORE" --ks-pass env:STORE_PASSWORD --out "$PWD/My-CA.apk" "$out/aligned.apk"
"$tools/apksigner" verify --verbose My-CA.apk
