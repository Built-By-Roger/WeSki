#!/usr/bin/env bash
# Builds both apps for the simulators, as .github/workflows/watch-build.yml does, pointed at a group server on this Mac
# instead of the live one, and the two UI test bundles. Only for the video: run on the throwaway CI checkout.
# Usage: build.sh <folder for the results>
set -euo pipefail
out=$1
mkdir -p "$out"
npm ci --prefix ios-beta --no-audit --no-fund
node ios-beta/prepare.mjs
python3 - <<'P'
import re
host = re.search(r'"routes":\s*\[\{\s*"pattern":\s*"([^"]+)"', open('wrangler.assets.jsonc').read()).group(1)
def swap(path, before, after):
    text = open(path).read()
    assert before in text, path + ' no longer holds ' + before
    open(path, 'w').write(text.replace(before, after))
swap('ios-beta/native.js', "export const server = 'https://" + host + "'", "export const server = 'http://127.0.0.1:8787'")
swap('src/group.js', "wss://" + host, "ws://127.0.0.1:8787")
P
npm run build:assets
mv dist ios-beta/www
( cd ios-beta
  npx --no-install cap add ios
  python3 -m venv "$RUNNER_TEMP/icon-tools"
  "$RUNNER_TEMP/icon-tools/bin/pip" -q install Pillow
  "$RUNNER_TEMP/icon-tools/bin/python" configure.py
  plist=ios/App/App/Info.plist
  # the group server on this Mac has no certificate
  /usr/libexec/PlistBuddy -c 'Add :NSAppTransportSecurity dict' -c 'Add :NSAppTransportSecurity:NSAllowsArbitraryLoads bool true' "$plist"
  xcodebuild -quiet -project ios/App/App.xcodeproj -scheme App -configuration Debug -destination 'generic/platform=iOS Simulator' \
    -derivedDataPath "$RUNNER_TEMP/sim" CODE_SIGNING_ALLOWED=NO build )
cp -R "$RUNNER_TEMP/sim/Build/Products/Debug-iphonesimulator/App.app" "$out/"
cp -R "$RUNNER_TEMP/sim/Build/Products/Debug-watchsimulator/SkiWithMeWatch.app" "$out/"
command -v xcodegen >/dev/null || HOMEBREW_NO_AUTO_UPDATE=1 brew install -q xcodegen
( cd tools/watch-video/uitest
  xcodegen generate
  xcodebuild -quiet -project Agents.xcodeproj -scheme PhoneAgent -destination 'generic/platform=iOS Simulator' -derivedDataPath "$out/agents" build-for-testing
  xcodebuild -quiet -project Agents.xcodeproj -scheme WatchAgent -destination 'generic/platform=watchOS Simulator' -derivedDataPath "$out/agents" build-for-testing )
rm -rf "$out/agents/Build/Intermediates.noindex" "$out/agents/ModuleCache.noindex" "$out/agents/Index.noindex" "$out/agents/SourcePackages"
ls "$out" "$out/agents/Build/Products"
