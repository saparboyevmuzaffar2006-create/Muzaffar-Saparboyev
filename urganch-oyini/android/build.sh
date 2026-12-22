#!/bin/bash
# APK yig'ish. Kerak: ANDROID_SDK (platforms/android-35, build-tools), JDK 17+, KEYSTORE va KEYPASS o'zgaruvchilari.
# KEYSTORE va parolni hech qachon GitHub'ga yuklamang: yangilanishlar aynan shu kalit bilan imzolanadi.
set -e; cd "$(dirname "$0")"; BT=$(ls -d "$ANDROID_SDK"/build-tools/* | tail -1); PL="$ANDROID_SDK/platforms/android-35/android.jar"; W=$(mktemp -d); mkdir -p "$W"/{www,cls}
(cd .. && node build.mjs); mkdir "$W/a"; mkdir "$W/a/www"; cp ../index.html "$W/a/www/"; cp -r ../assets "$W/a/www/"
"$BT/aapt2" compile --dir res -o "$W/res.zip"; "$BT/aapt2" link -o "$W/a.apk" -I "$PL" --manifest AndroidManifest.xml -A "$W/a" --auto-add-overlay -0 webp -0 bin -0 glb -0 woff2 "$W/res.zip"
javac --release 11 -cp "$PL" -d "$W/cls" $(find src -name '*.java'); "$BT/d8" --release --min-api 24 --lib "$PL" --output "$W" $(find "$W/cls" -name '*.class'); (cd "$W" && zip -q a.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/a.apk" "$W/b.apk"; "$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out "${1:-Urganch-1.2.apk}" "$W/b.apk"; rm -rf "$W"
