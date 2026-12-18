#!/usr/bin/env bash
set -eu
adb install -r build/Forge.apk
adb shell am start -W -n fit.forge.logbook/.Main
for attempt in {1..15}; do
  if adb shell uiautomator dump /sdcard/forge.xml && adb shell cat /sdcard/forge.xml | grep -qi 'Start workout'; then
    echo "Forge dashboard loaded"
    exit 0
  fi
  sleep 2
done
adb logcat -d AndroidRuntime:E chromium:E '*:S'
exit 1
