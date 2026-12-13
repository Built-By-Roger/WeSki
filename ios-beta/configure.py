import os
import plistlib
from pathlib import Path
from subprocess import run
from PIL import Image
import json
import re
import shutil

app = Path("ios/App/App")
plist = app / "Info.plist"
info = plistlib.loads(plist.read_bytes())
info.update({
    "NSLocationWhenInUseUsageDescription": "Show your position on the ski map, and record your runs and lift lines when you start tracking.",
    "NSLocationAlwaysAndWhenInUseUsageDescription": "Keep recording runs and updating your group during an active ski session while your screen is locked.",
    "UIBackgroundModes": ["location"],
    "ITSAppUsesNonExemptEncryption": False,
    "CFBundleShortVersionString": "1.0.1",
    "CFBundleVersion": str(int(os.environ.get("GITHUB_RUN_NUMBER", "1")) * 10 + int(os.environ.get("GITHUB_RUN_ATTEMPT", "1"))),
    "UISupportedInterfaceOrientations": ["UIInterfaceOrientationPortrait"],
    # iPads also stay upright (the template allows all four ways); full screen, as iPads only allow a fixed
    # orientation for apps that do not share the screen with another app
    "UISupportedInterfaceOrientations~ipad": ["UIInterfaceOrientationPortrait", "UIInterfaceOrientationPortraitUpsideDown"],
    "UIRequiresFullScreen": True,
})
plist.write_bytes(plistlib.dumps(info))
iconset = app / "Assets.xcassets/AppIcon.appiconset"
image = Image.open("../public/icons/icon-512.png").convert("RGBA")
base = Image.new("RGB", image.size, "#0b2239")
base.paste(image, mask=image.getchannel("A"))
base.resize((1024, 1024), Image.Resampling.LANCZOS).save(iconset / "SkiWithMe.png")
(iconset / "Contents.json").write_text(json.dumps({"images":[{"filename":"SkiWithMe.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}))

# The app's privacy manifest (ios-beta/PrivacyInfo.xcprivacy): copied next to Info.plist and added to the app target's
# resources, the same way the template lists capacitor.config.json. Keep it the same as the App Store Connect answers.
def add_privacy_manifest(project, app_dir, manifest="PrivacyInfo.xcprivacy"):
    shutil.copyfile(manifest, Path(app_dir) / "PrivacyInfo.xcprivacy")
    text = Path(project).read_text()
    if "PrivacyInfo.xcprivacy" in text:
        return
    file_id, build_id = "5A1F00000000000000000001", "5A1F00000000000000000002"
    edits = [
        # PBXBuildFile and PBXFileReference entries, after capacitor.config.json's own
        (r"(\n(\t+)\w+ /\* capacitor\.config\.json in Resources \*/ = \{isa = PBXBuildFile;[^\n]*)",
         r"\g<1>\n\g<2>" + build_id + " /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = " + file_id + " /* PrivacyInfo.xcprivacy */; };"),
        (r"(\n(\t+)\w+ /\* capacitor\.config\.json \*/ = \{isa = PBXFileReference;[^\n]*)",
         r"\g<1>\n\g<2>" + file_id + ' /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };'),
        # the App group's file list and the Resources build phase
        (r"(\n(\t+)\w+ /\* capacitor\.config\.json \*/,)", r"\g<1>\n\g<2>" + file_id + " /* PrivacyInfo.xcprivacy */,"),
        (r"(\n(\t+)\w+ /\* capacitor\.config\.json in Resources \*/,)", r"\g<1>\n\g<2>" + build_id + " /* PrivacyInfo.xcprivacy in Resources */,"),
    ]
    for pattern, replacement in edits:
        text, n = re.subn(pattern, replacement, text, count=1)
        if n != 1:
            raise SystemExit("Review the privacy manifest step: the Xcode project no longer matches " + pattern)
    Path(project).write_text(text)


add_privacy_manifest("ios/App/App.xcodeproj/project.pbxproj", app)

# Age signals (Texas SB 2420; src/agesignal.js): Apple's Declared Age Range needs this entitlement. The signing step in
# .github/workflows/ios-beta.yml uses the file only when the provisioning profile carries the capability (Apple
# Developer -> Identifiers -> app.builtbyroger.skiwithme -> Declared Age Range, then a new profile); without it the app
# still builds and the year-of-birth question decides alone.
(app / "App.entitlements").write_bytes(plistlib.dumps({"com.apple.developer.declared-age-range": True}))

# The Apple Watch app (#312, docs/WATCH_PLAN.md) is added only when asked (SKIWITHME_WATCH=1): the "Apple Watch build"
# check on pull requests, and the TestFlight build once the repository variable WATCH_IN_TESTFLIGHT is "true"
# (it needs the watch's bundle ids, app group and provisioning profiles first). Left out, the iPhone app is unchanged.
if os.environ.get("SKIWITHME_WATCH") == "1":
    from watch.add_watch import add_watch
    add_watch()
