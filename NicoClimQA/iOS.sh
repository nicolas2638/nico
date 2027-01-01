#!/usr/bin/env bash
set -euo pipefail
iphone=$(python3 - <<'PY'
import json,subprocess
def sim(*args):
    return subprocess.check_output(['xcrun','simctl',*args],text=True).strip()
runtimes=[r for r in json.loads(sim('list','runtimes','-j'))['runtimes'] if '.iOS-' in r['identifier'] and r['isAvailable']]
def version(r): return tuple(map(int,r['version'].split('.')))
runtimes=sorted(runtimes,key=version)
rt=next((r for r in runtimes if version(r)>=(18,0)),runtimes[-1])['identifier']
devices=json.loads(sim('list','devices','available','-j'))['devices'][rt]
existing=next((d for d in devices if d['name']=='iPhone 16 Pro'),None)
if existing:
    print(existing['udid']);raise SystemExit(0)
try: print(sim('create','NicoClimTest','com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro',rt))
except subprocess.CalledProcessError:
    print(next(r['udid'] for r in json.loads(sim('list','devices','available','-j'))['devices'][rt] if r['name'].endswith(' Pro') and 'iPhone' in r['name']))
PY
)
echo "Préparation du simulateur $iphone"
xcrun simctl list devices | grep -F "$iphone"
xcrun simctl boot "$iphone" 
trap 'xcrun simctl shutdown "$iphone" || true' EXIT
unzip -q out/*.ipa
app=Payload/NicoClim.app
plutil -replace CFBundleSupportedPlatforms.0 -string iPhoneSimulator "$app/Info.plist"
xcrun --sdk iphonesimulator swiftc -swift-version 5 -parse-as-library -module-name NicoClim -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" -target "$(uname -m)-apple-ios16.0-simulator" NicoClim/ios/*.swift -o "$app/NicoClim"
codesign --force --sign - "$app"
python3 - "$iphone" <<'PY'
import subprocess,sys
try:subprocess.run(['xcrun','simctl','bootstatus',sys.argv[1],'-b'],timeout=150)
except subprocess.TimeoutExpired:print("Vérification directe de l’installation")
PY
xcrun simctl list devices | grep "$iphone"
xcrun simctl install "$iphone" "$app"
xcrun simctl launch "$iphone" be.nicoclim.remote -AppleLanguages '(fr)' -AppleLocale fr_BE
sleep 12
xcrun simctl io "$iphone" screenshot iPhone.png
xcrun simctl spawn "$iphone" launchctl list | grep -i 'be.nicoclim.remote' 
xcrun simctl terminate "$iphone" be.nicoclim.remote
