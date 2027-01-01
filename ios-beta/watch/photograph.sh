#!/bin/bash
# Pictures of every watch screen on a simulated Apple Watch (.github/workflows/watch-build.yml), filled with what
# tools/dev/watch_demo.mjs wrote. Uses the last watch of the newest watchOS whose name holds the first word given.
#   photograph.sh <part of the name> <SkiWithMeWatch.app> <folder with the demo> <folder for the pictures>
set -euo pipefail
app=$2 demo=$3 out=$4 id=app.builtbyroger.skiwithme.watchkitapp
# by id, never by name: names repeat across runtimes on the runner
picked=$(xcrun simctl list -j | python3 -c '
import json, subprocess, sys
data = json.load(sys.stdin)
runtimes = [r for r in data["runtimes"] if r.get("platform") == "watchOS" and r.get("isAvailable")]
if not runtimes: sys.exit("No watchOS simulator runtime on this runner")
rt = sorted(runtimes, key=lambda r: [int(x) for x in r["version"].split(".")])[-1]
devices = [d for d in data["devices"].get(rt["identifier"], []) if d.get("isAvailable") and sys.argv[1] in d["name"]]
if devices: print(devices[-1]["udid"], devices[-1]["name"])
else:
    kinds = [t for t in rt.get("supportedDeviceTypes", []) if "Watch" in t["name"] and sys.argv[1] in t["name"]]
    if not kinds: sys.exit("No watch simulator called " + sys.argv[1])
    print(subprocess.check_output(["xcrun", "simctl", "create", "CI Watch", kinds[-1]["identifier"], rt["identifier"]], text=True).strip(), kinds[-1]["name"])
' "$1")
watch=${picked%% *}
echo "Watch simulator: ${picked#* } ($watch)"
xcrun simctl boot "$watch"
xcrun simctl bootstatus "$watch" -b
xcrun simctl install "$watch" "$app"
mkdir -p "$out"
# the empty start (no phone)
xcrun simctl launch "$watch" "$id"
sleep 8
xcrun simctl io "$watch" screenshot "$out/0-no-phone.png"
xcrun simctl terminate "$watch" "$id"
for file in "$demo"/[0-9]*.json; do
  shot=$(basename "$file" .json)
  xcrun simctl launch "$watch" "$id" -demo "$demo" -shot "$shot"
  sleep 5
  xcrun simctl io "$watch" screenshot "$out/$shot.png"
  # a picture of the watch face would mean the app stopped
  xcrun simctl terminate "$watch" "$id" || { echo "The watch app stopped on $shot"; exit 1; }
done
xcrun simctl shutdown "$watch"
