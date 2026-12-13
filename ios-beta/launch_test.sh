#!/usr/bin/env bash
# Starts the Android app on the emulated phone and fails unless it is still open 30 seconds later (android-beta.yml).
# Usage: launch_test.sh <app file> <folder for the screenshot and the log>
#
# One kind of close is tried again: a fresh emulator restarts Google Play services about a minute after it starts, and
# Android closes every app that is reading a font from it at that moment. Android's web view, which draws our screens,
# does that at every start. Android names this reason (DEPENDENCY DIED, "depends on provider ...gms...FontsProvider");
# a crash, a freeze, low memory or any other reason fails at once.
set -uo pipefail
apk=$1
out=$2
app=app.builtbyroger.skiwithme

adb install "$apk" || exit 1
open=no
for try in 1 2 3; do
  adb shell am start -W -n "$app/.MainActivity" || break
  sleep "${WAIT_SECONDS:-30}"
  adb exec-out screencap -p > "$out/SkiWithMe-android-launch.png"
  if adb shell pidof "$app"; then open=yes; break; fi
  # the newest entry comes first; the web view's own helper processes have longer names and are skipped
  why=$(adb shell dumpsys activity exit-info "$app" | grep -A 1 -m 1 "process=$app reason=")
  echo "Try $try: the app is no longer open. Android's reason:"
  echo "$why"
  if [[ "$why" != *"DEPENDENCY DIED"* || "$why" != *"com.google.android.gms/.fonts.provider.FontsProvider"* ]]; then break; fi
  echo 'Google Play services restarted under it, which is not a fault in the app: starting it again.'
done

{
  adb shell dumpsys activity exit-info "$app"
  adb logcat -d -b main,system,crash -s 'Capacitor:*' 'Capacitor/Console:*' 'chromium:*' 'cr_*:W' 'AndroidRuntime:E' 'DEBUG:*' 'libc:F' 'ActivityManager:I' 'lowmemorykiller:*' | tail -n 3000
} > "$out/SkiWithMe-android-log.txt" || true

if [ "$open" != yes ]; then echo '::error::The Android app closed after it was started.'; exit 1; fi
echo 'The app started and stayed open.'
