#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"/..
sdk="${ANDROID_HOME:?SDK manquant}"
bt="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
if ! test -f "$jar" || ! test -x "$bt/d8"; then
  "$sdk/cmdline-tools/latest/bin/sdkmanager" "platforms;android-35" "build-tools;35.0.0"
fi
mkdir -p build/{classes,generated,dex,res/drawable-nodpi,res/drawable,assets,tests} out
cp icon.png build/res/drawable-nodpi/icon.png
cp android/status.xml build/res/drawable/
cp /usr/share/common-licenses/Apache-2.0 build/assets/Apache-2.0.txt
echo 'ZXing core 3.5.4, Copyright ZXing authors. Apache License 2.0. https://github.com/zxing/zxing' > build/assets/NOTICE.txt
curl -fsSL --retry 3 'https://repo.maven.apache.org/maven2/com/google/zxing/core/3.5.4/core-3.5.4.jar' -o build/zxing.jar
echo '71de5d89341b5fcf5dd89da7f44e84d825d0e084cdf3ec77c9abe26b0f0ceb13  build/zxing.jar' | sha256sum --check
javac --release 8 -encoding UTF-8 -d build/tests android/{Remote,Wire}.java tests/Verify.java
java -cp build/tests be.nicoclim.relay.Verify
"$bt/aapt2" compile --dir build/res -o build/res.zip
"$bt/aapt2" link -I "$jar" -o build/base.apk --manifest android/AndroidManifest.xml --java build/generated -A build/assets build/res.zip
javac -source 8 -target 8 -encoding UTF-8 -classpath "$jar:build/zxing.jar" -d build/classes android/*.java build/generated/be/nicoclim/relay/R.java
"$bt/d8" --min-api 28 --release --lib "$jar" --output build/dex build/classes/be/nicoclim/relay/*.class build/zxing.jar
(cd build/dex && zip -q ../base.apk classes*.dex)
"$bt/zipalign" -f -p 4 build/base.apk build/aligned.apk
keydir=$(mktemp -d)
trap 'rm -rf "$keydir"' EXIT
export PASS_NC="$(openssl rand -hex 32)"
keytool -genkeypair -alias nicoclim -keyalg RSA -keysize 3072 -validity 3650 -dname 'CN=Nico Clim Test' -keystore "$keydir/test.jks" -storepass:env PASS_NC -keypass:env PASS_NC
file=out/NicoClim-0.1.0-P30-Pro-TEST.apk
"$bt/apksigner" sign --ks "$keydir/test.jks" --ks-pass env:PASS_NC --key-pass env:PASS_NC --v4-signing-enabled false --out "$file" build/aligned.apk
"$bt/apksigner" verify --verbose --print-certs "$file"
"$bt/aapt2" dump badging "$file"
"$bt/zipalign" -c 4 "$file"
unzip -tq "$file"
(cd out && sha256sum *.apk | tee SHA256-Android.txt)
