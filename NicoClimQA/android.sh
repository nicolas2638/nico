#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
if test -e /dev/kvm; then
    sudo chgrp "$(id -gn)" /dev/kvm
    sudo chmod g+rw /dev/kvm
fi
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
sys='system-images;android-30;google_apis;x86_64'
sdkmanager --install "emulator" "$sys" >/dev/null
echo no | avdmanager create avd --force -n LocalNico -k "$sys" -d pixel_4
if ! test -r "$ANDROID_AVD_HOME/LocalNico.ini"; then
  avdfile=$(find "$HOME" -name "LocalNico.ini" -print -quit)
  test -n "$avdfile"
  export ANDROID_AVD_HOME="$(dirname "$avdfile")"
fi
emulator -list-avds
emulator -avd LocalNico -no-snapshot -no-boot-anim -no-window -no-audio -gpu swiftshader_indirect -camera-back none -camera-front none -no-metrics > /tmp/avd.log 2>&1 &
emupid=$!
trap 'kill "$emupid" || true' EXIT
for n in {1..125}; do
  if ! kill -0 "$emupid";then tail -40 /tmp/avd.log;exit 1;fi
  if [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" = 1 ]]; then break;fi
  sleep 2
done
adb shell getprop ro.build.version.release
adb shell input keyevent 82
adb shell svc wifi enable
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell toybox nc --help || true
adb install -g out/*.apk
adb shell am start -W -n be.nicoclim.relay/.Home
python3 NicoClimQA/verify_service.py || { adb logcat -d -b crash | tail -60; exit 1; }
