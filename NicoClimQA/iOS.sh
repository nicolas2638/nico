#!/usr/bin/env bash
set -euo pipefail
iphone=$(python3 - <<'PY'
import json,subprocess
def sim(*args):
    return subprocess.check_output(['xcrun','simctl',*args],text=True).strip()
runtimes=[r for r in json.loads(sim('list','runtimes','-j'))['runtimes'] if '.iOS-' in r['identifier'] and r['isAvailable']]
rt=sorted(runtimes,key=lambda r:tuple(map(int,r['version'].split('.'))))[-1]['identifier']
try: print(sim('create','NicoClimTest','com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro',rt))
except subprocess.CalledProcessError:
    print(next(r['udid'] for r in json.loads(sim('list','devices','available','-j'))['devices'][rt] if r['name'].endswith(' Pro') and 'iPhone' in r['name']))
PY
)
xcrun simctl boot "$iphone"
trap 'xcrun simctl shutdown "$iphone" || true' EXIT
unzip -q out/*.ipa
app=Payload/NicoClim.app
plutil -replace CFBundleSupportedPlatforms.0 -string iPhoneSimulator "$app/Info.plist"
xcrun --sdk iphonesimulator swiftc -swift-version 5 -parse-as-library -module-name NicoClim -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" -target "$(uname -m)-apple-ios16.0-simulator" NicoClim/ios/*.swift -o "$app/NicoClim"
codesign --force --sign - "$app"
xcrun simctl bootstatus "$iphone" -b
xcrun simctl list devices | grep "$iphone"
xcrun simctl install "$iphone" "$app"
xcrun simctl launch "$iphone" be.nicoclim.remote -AppleLanguages '(fr)' -AppleLocale fr_BE
sleep 6
xcrun simctl io "$iphone" screenshot iPhone.png
xcrun simctl spawn "$iphone" launchctl list | grep -i 'be.nicoclim.remote'
xcrun simctl terminate "$iphone" be.nicoclim.remote
