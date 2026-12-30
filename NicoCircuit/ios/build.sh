#!/bin/bash
set -euo pipefail
export LC_ALL=en_US.UTF-8
app=build/Payload/NicoCircuit.app
mkdir -p "$app" out
xcodebuild -version
sdk=$(xcrun --sdk iphoneos --show-sdk-path)
xcrun --sdk iphoneos swiftc -swift-version 5 -parse-as-library -O -whole-module-optimization -sdk "$sdk" -target arm64-apple-ios16.0 -module-name NicoCircuit -framework UIKit -framework WebKit -framework AVFoundation -Xlinker -no_adhoc_codesign ios/App.swift -o "$app/NicoCircuit"
cp build/index.html LICENCES.txt "$app/"
for px in 120 180; do
  sips -z "$px" "$px" ios/Icon.png --out "$app/AppIcon60x60@$((px/60))x.png"
done
cp ios/Icon.png "$app/Artwork.png"
python3 - <<'PY'
import plistlib, subprocess, zipfile, pathlib, os
app=pathlib.Path('build/Payload/NicoCircuit.app')
sdk=subprocess.check_output(['xcrun','--sdk','iphoneos','--show-sdk-version'],text=True).strip()
info=dict(CFBundleName='NicoCircuit',CFBundleDisplayName='Nico Circuit',CFBundleIdentifier='com.nico.circuitgame',CFBundleExecutable='NicoCircuit',CFBundleVersion='19',CFBundleShortVersionString='1.5.4',CFBundlePackageType='APPL',CFBundleDevelopmentRegion='fr',CFBundleInfoDictionaryVersion='6.0',CFBundleSupportedPlatforms=['iPhoneOS'],MinimumOSVersion='16.0',UIDeviceFamily=[1],LSRequiresIPhoneOS=True,UIRequiredDeviceCapabilities=['arm64','metal'],UILaunchScreen={},UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False),UIStatusBarHidden=True,UIRequiresFullScreen=True,UISupportedInterfaceOrientations=['UIInterfaceOrientationLandscapeRight','UIInterfaceOrientationLandscapeLeft'],CFBundleIcons=dict(CFBundlePrimaryIcon=dict(CFBundleIconFiles=['AppIcon60x60'])),DTPlatformName='iphoneos',DTSDKName='iphoneos'+sdk,DTPlatformVersion=sdk,CADisableMinimumFrameDurationOnPhone=True)
(app/'Info.plist').write_bytes(plistlib.dumps(info,fmt=plistlib.FMT_BINARY))
ipa='out/Nico-Circuit-1.5.4-iPhone-TEST-unsigned.ipa'
with zipfile.ZipFile(ipa,'w',zipfile.ZIP_DEFLATED) as z:
 for f in app.iterdir(): z.write(f,f.relative_to('build'))
with zipfile.ZipFile(ipa) as z:
 assert z.testzip() is None
 assert z.read('Payload/NicoCircuit.app/index.html')==pathlib.Path('build/index.html').read_bytes()
PY
plutil -lint "$app/Info.plist"
xcrun vtool -show-build "$app/NicoCircuit" | grep -w IOS
xcrun lipo "$app/NicoCircuit" -verify_arch arm64
if codesign -dv "$app/NicoCircuit" 2>/dev/null; then echo 'Signature inattendue'; exit 1; fi
shasum -a 256 out/*.ipa build/index.html
