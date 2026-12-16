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
    "CFBundleShortVersionString": "1.2.0",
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

# Backups (#323, owner 2026-12-15): iCloud backup and a move to a new iPhone keep the app's data (saved ski days, rider
# look, settings) but not the sign-in, as on Android (configure_android.py). The sign-in is a cookie: the app's server
# calls go through CapacitorHttp (URLSession), whose cookies Capacitor keeps in HTTPCookieStorage and copies into the
# web view, and both keep them in Library/Cookies. That folder is marked "not backed up" at every start (the mark stays
# on the folder however its files are rewritten). After a restore the skier signs in again; the pass comes from the account.
EXCLUDE_COOKIES = """
        // keep the sign-in (cookies) out of iCloud backups (#323, ios-beta/configure.py)
        if var cookies = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask).first?.appendingPathComponent("Cookies", isDirectory: true) {
            try? FileManager.default.createDirectory(at: cookies, withIntermediateDirectories: true)
            var values = URLResourceValues()
            values.isExcludedFromBackup = true
            try? cookies.setResourceValues(values)
        }
"""


def exclude_cookies_from_backup(delegate):
    text = Path(delegate).read_text()
    if "isExcludedFromBackup" in text:
        return
    text, n = re.subn(r"(func application\(_ application: UIApplication, didFinishLaunchingWithOptions[^{]*\{\n)",
                      lambda m: m.group(1) + EXCLUDE_COOKIES.lstrip("\n"), text, count=1)
    if n != 1:
        raise SystemExit("Review the backup step: AppDelegate.swift no longer has didFinishLaunchingWithOptions")
    Path(delegate).write_text(text)


exclude_cookies_from_backup(app / "AppDelegate.swift")

# The page runs up under the status bar (#543): the start screen's picture fills the strip behind the clock, as the
# page's viewport-fit=cover asks. On a real iPhone with iOS 27.2, the build made with Xcode 27 showed a black strip
# there instead: iOS laid the page out below the status bar. The web view is told that nothing of the app covers its
# content (obscuredContentInsets, iOS 26), and its scroll view adds no inset and no blur at the top. The page keeps
# clear of the clock itself with env(safe-area-inset-top). Should a strip still be left, the window behind it is the
# start screen's navy (capacitor.config.json's backgroundColor), not black.
UNDER_STATUS_BAR = """
// The page runs up under the status bar (#543, ios-beta/configure.py).
final class SkiWithMeBridgeViewController: CAPBridgeViewController {
    private var obscuredInsetsSet = false

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        drawUnderStatusBar()
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        drawUnderStatusBar()
    }

    private func drawUnderStatusBar() {
        guard let webView = webView else { return }
        let scroll = webView.scrollView
        if scroll.contentInsetAdjustmentBehavior != .never { scroll.contentInsetAdjustmentBehavior = .never }
        if scroll.contentInset != .zero { scroll.contentInset = .zero }
        // set only what differs: setting a value again can ask for another layout, which calls this again
        if #available(iOS 26.0, *) {
            if !obscuredInsetsSet {
                obscuredInsetsSet = true
                webView.obscuredContentInsets = .zero
            }
            if !scroll.topEdgeEffect.isHidden { scroll.topEdgeEffect.isHidden = true }
        }
        if let window = view.window, window.backgroundColor != webView.backgroundColor {
            window.backgroundColor = webView.backgroundColor
        }
    }
}
"""


def draw_under_status_bar(view):
    text = Path(view).read_text()
    if "SkiWithMeBridgeViewController" in text:
        return
    text, n = re.subn(r"(func makeUIViewController\(context: Context\) -> CAPBridgeViewController \{\s*)CAPBridgeViewController\(\)",
                      r"\g<1>SkiWithMeBridgeViewController()", text, count=1)
    if n != 1:
        raise SystemExit("Review the status bar step: CapacitorView.swift no longer makes a CAPBridgeViewController")
    Path(view).write_text(text.rstrip("\n") + "\n" + UNDER_STATUS_BAR)


draw_under_status_bar(app / "CapacitorView.swift")
