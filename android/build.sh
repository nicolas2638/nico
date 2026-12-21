#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"/..
sdk="$ANDROID_HOME"
bt="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
if ! test -f "$jar" || ! test -e "$bt/d8"; then
  "$sdk/cmdline-tools/latest/bin/sdkmanager" "platforms;android-35" "build-tools;35.0.0"
fi
mkdir -p build/{classes,dex,res/drawable-nodpi,assets}
cp build/{launcher,banner}.png build/res/drawable-nodpi/
cp build/Hub.html build/assets/
"$bt/aapt2" compile --dir build/res -o build/res.zip
"$bt/aapt2" link -I "$jar" -o build/base.apk --manifest android/AndroidManifest.xml -A build/assets build/res.zip
javac -source 8 -target 8 -encoding UTF-8 -classpath "$jar" -d build/classes android/*.java
"$bt/d8" --min-api 26 --release --lib "$jar" --output build/dex build/classes/be/nicolashub/app/*.class
(cd build/dex && zip -q ../base.apk classes.dex)
"$bt/zipalign" -f -p 4 build/base.apk build/NicolasHub-1.0.0-unsigned.apk
"$bt/aapt2" dump badging build/NicolasHub-1.0.0-unsigned.apk
cp "$bt/lib/apksigner.jar" build/
