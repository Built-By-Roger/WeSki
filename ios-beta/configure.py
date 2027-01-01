import os
import plistlib
from pathlib import Path
from subprocess import run
from PIL import Image
import json
import re
import shutil

version = os.environ["APP_VERSION"]   # from the release tag (tools/release_version.mjs, #1029)
app = Path("ios/App/App")
plist = app / "Info.plist"
info = plistlib.loads(plist.read_bytes())
info.update({
    "NSLocationWhenInUseUsageDescription": "Show your position on the ski map, and record your runs and lift lines when you start tracking.",
    "NSLocationAlwaysAndWhenInUseUsageDescription": "Keep recording runs and updating your group during an active ski session while your screen is locked.",
    # motion sensors (#552, ios-beta/PhoneSensorsPlugin.swift): the barometric altimeter and motion activity
    "NSMotionUsageDescription": "Use the barometer and your motion (standing, walking, driving) for steadier vertical, quicker lift and run detection, and to leave walking and driving out of your ski stats. It stays on your phone.",
    # "Save Image" or "Save Video" in the share sheet of a ski day (src/daypic.js, src/dayvideo.js): add only, the app never reads photos
    "NSPhotoLibraryAddUsageDescription": "Save a picture or video of your ski day to your photos.",
    "UIBackgroundModes": ["location"],
    "ITSAppUsesNonExemptEncryption": False,
    "CFBundleShortVersionString": version,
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

# Phone sensors (#552): our own small plugin (ios-beta/PhoneSensorsPlugin.swift) for the barometer, motion activity, the
# heading and the battery. The file is added to the app target's sources, after the template's CapacitorView.swift, and
# its class name to capacitor.config.json's packageClassList (written by `cap add ios` above), where Capacitor looks for
# the plugins it registers at start. The web view controller stays the template's, or the status bar step's.
def add_swift_source(project, app_dir, source="PhoneSensorsPlugin.swift", ids=("5A1F00000000000000000003", "5A1F00000000000000000004")):
    name = Path(source).name
    shutil.copyfile(source, Path(app_dir) / name)
    text = Path(project).read_text()
    if name in text:
        return
    file_id, build_id = ids
    edits = [
        (r"(\n(\t+)\w+ /\* CapacitorView\.swift in Sources \*/ = \{isa = PBXBuildFile;[^\n]*)",
         r"\g<1>\n\g<2>" + build_id + " /* " + name + " in Sources */ = {isa = PBXBuildFile; fileRef = " + file_id + " /* " + name + " */; };"),
        (r"(\n(\t+)\w+ /\* CapacitorView\.swift \*/ = \{isa = PBXFileReference;[^\n]*)",
         r"\g<1>\n\g<2>" + file_id + " /* " + name + " */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = " + name + '; sourceTree = "<group>"; };'),
        (r"(\n(\t+)\w+ /\* CapacitorView\.swift \*/,)", r"\g<1>\n\g<2>" + file_id + " /* " + name + " */,"),
        (r"(\n(\t+)\w+ /\* CapacitorView\.swift in Sources \*/,)", r"\g<1>\n\g<2>" + build_id + " /* " + name + " in Sources */,"),
    ]
    for pattern, replacement in edits:
        text, n = re.subn(pattern, replacement, text, count=1)
        if n != 1:
            raise SystemExit("Review the step that adds " + name + ": the Xcode project no longer matches " + pattern)
    Path(project).write_text(text)


def register_plugin(config, name="PhoneSensorsPlugin"):
    data = json.loads(Path(config).read_text())
    plugins = data.setdefault("packageClassList", [])
    if name not in plugins:
        plugins.append(name)
        Path(config).write_text(json.dumps(data, indent="\t") + "\n")


add_swift_source("ios/App/App.xcodeproj/project.pbxproj", app)
register_plugin(app / "capacitor.config.json")

# Saving a ski day to Apple Health (#1056, ios-beta/HealthPlugin.swift, docs/STRAVA_AND_HEALTH.md): off until an owner sets the
# repository variable APPLE_HEALTH to "on". It needs the HealthKit capability on the App ID and a new provisioning profile,
# so without the switch nothing of it is in the build: no plugin, no permission text, no entitlement, and no button.
HEALTH_ON = os.environ.get("APPLE_HEALTH", "").strip().lower() == "on"
HEALTH_TEXTS = {
    "NSHealthUpdateUsageDescription": "Save a ski day you choose as a workout, with its distance and route.",
    # SkiWithMe never reads health data; Apple's upload check can ask every app with HealthKit for this text
    "NSHealthShareUsageDescription": "SkiWithMe does not read your health data. It only saves the ski days you choose.",
}
HEALTH_ENTITLEMENT = {"com.apple.developer.healthkit": True}
if HEALTH_ON:
    add_swift_source("ios/App/App.xcodeproj/project.pbxproj", app, "HealthPlugin.swift", ("5A1F00000000000000000005", "5A1F00000000000000000006"))
    register_plugin(app / "capacitor.config.json", "HealthPlugin")
    info.update(HEALTH_TEXTS)
    plist.write_bytes(plistlib.dumps(info))

# The card on the lock screen (#1083, ios-beta/LiveCardPlugin.swift and ios-beta/livecard/, docs/LOCK_SCREEN.md): off until an
# owner sets the repository variable LOCK_CARD to "on". Apple draws the card in a small extension of its own, which needs
# its own App ID and provisioning profile, so without the switch nothing of it is in the build. A hand run on another
# branch than main builds it unsigned, to try it (.github/workflows/ios-beta.yml).
CARD_ON = os.environ.get("LOCK_CARD", "").strip().lower() == "on"
CARD_ID = "app.builtbyroger.skiwithme.card"
CARD_INFO = {
    "CFBundleDevelopmentRegion": "en", "CFBundleDisplayName": "SkiWithMe", "CFBundleExecutable": "$(EXECUTABLE_NAME)",
    "CFBundleIdentifier": "$(PRODUCT_BUNDLE_IDENTIFIER)", "CFBundleInfoDictionaryVersion": "6.0", "CFBundleName": "$(PRODUCT_NAME)",
    "CFBundlePackageType": "XPC!", "NSExtension": {"NSExtensionPointIdentifier": "com.apple.widgetkit-extension"},
}


def imageset(folder, name, image):
    target = Path(folder) / f"{name}.imageset"
    target.mkdir(parents=True, exist_ok=True)
    image.save(target / f"{name}.png")
    (target / "Contents.json").write_text(json.dumps({"images": [{"filename": f"{name}.png", "idiom": "universal"}], "info": {"author": "xcode", "version": 1}}))


def add_card_extension(project, folder, info):
    """The target LiveCard in ios/App/LiveCard, built into the app. info: the app's Info.plist, for the version numbers."""
    folder = Path(folder)
    folder.mkdir(exist_ok=True)
    for name in ("LiveCardViews.swift", "LiveCardWidget.swift", "LiveCardAttributes.swift"):
        shutil.copyfile(Path("livecard") / name, folder / name)
    (folder / "Info.plist").write_bytes(plistlib.dumps({**CARD_INFO, **{k: info[k] for k in ("CFBundleShortVersionString", "CFBundleVersion")}}))
    assets = folder / "Assets.xcassets"
    assets.mkdir(exist_ok=True)
    (assets / "Contents.json").write_text(json.dumps({"info": {"author": "xcode", "version": 1}}))
    imageset(assets, "CardIcon", Image.open(iconset / "SkiWithMe.png").resize((96, 96), Image.Resampling.LANCZOS))
    for rider in sorted(Path("livecard/riders").glob("*.png")):
        imageset(assets, rider.stem, Image.open(rider))
    text = Path(project).read_text()
    if "LiveCard.appex" in text:
        return
    n = lambda i: f"5A1F000000000000000001{i:02X}"
    PRODUCT, INFO, ASSETS, GROUP, TARGET, SOURCES, RESOURCES, FRAMEWORKS, EMBED, PROXY, DEPENDS, CONFIGS, DEBUG, RELEASE, IN_APP, IN_RES = map(n, range(16))
    files = [("LiveCardViews.swift", n(32), n(48)), ("LiveCardWidget.swift", n(33), n(49)), ("LiveCardAttributes.swift", n(34), n(50))]
    settings = f"""CODE_SIGN_STYLE = Automatic; CURRENT_PROJECT_VERSION = 1; MARKETING_VERSION = 1.0; GENERATE_INFOPLIST_FILE = NO; INFOPLIST_FILE = LiveCard/Info.plist;
				IPHONEOS_DEPLOYMENT_TARGET = 16.2; APPLICATION_EXTENSION_API_ONLY = YES; SKIP_INSTALL = YES; SWIFT_VERSION = 5.0; TARGETED_DEVICE_FAMILY = "1,2";
				LD_RUNPATH_SEARCH_PATHS = ("$(inherited)", "@executable_path/Frameworks", "@executable_path/../../Frameworks");
				PRODUCT_BUNDLE_IDENTIFIER = {CARD_ID}; PRODUCT_NAME = "$(TARGET_NAME)"; ASSETCATALOG_COMPILER_GENERATE_SWIFT_ASSET_SYMBOL_EXTENSIONS = NO;"""
    phase = lambda i, isa, members: f"\t\t{i} = {{isa = {isa}; buildActionMask = 2147483647; files = ({''.join(m + ', ' for m in members)}); runOnlyForDeploymentPostprocessing = 0; }};\n"
    config = lambda i, name: f"\t\t{i} = {{isa = XCBuildConfiguration; buildSettings = {{{settings}}}; name = {name}; }};\n"
    root = re.search(r"rootObject = (\w+)", text).group(1)
    objects = (
        "".join(f'\t\t{ref} = {{isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = {name}; sourceTree = "<group>"; }};\n\t\t{build} = {{isa = PBXBuildFile; fileRef = {ref}; }};\n' for name, ref, build in files)
        + f'\t\t{INFO} = {{isa = PBXFileReference; lastKnownFileType = text.plist.xml; path = Info.plist; sourceTree = "<group>"; }};\n'
        + f'\t\t{ASSETS} = {{isa = PBXFileReference; lastKnownFileType = folder.assetcatalog; path = Assets.xcassets; sourceTree = "<group>"; }};\n'
        + f"\t\t{IN_RES} = {{isa = PBXBuildFile; fileRef = {ASSETS}; }};\n"
        + f'\t\t{PRODUCT} = {{isa = PBXFileReference; explicitFileType = "wrapper.app-extension"; includeInIndex = 0; path = LiveCard.appex; sourceTree = BUILT_PRODUCTS_DIR; }};\n'
        + f"\t\t{IN_APP} = {{isa = PBXBuildFile; fileRef = {PRODUCT}; settings = {{ATTRIBUTES = (RemoveHeadersOnCopy, ); }}; }};\n"
        + f"""\t\t{GROUP} = {{isa = PBXGroup; children = ({', '.join([ref for _, ref, _ in files] + [INFO, ASSETS])}, ); path = LiveCard; sourceTree = "<group>"; }};\n"""
        + phase(SOURCES, "PBXSourcesBuildPhase", [build for _, _, build in files]) + phase(FRAMEWORKS, "PBXFrameworksBuildPhase", []) + phase(RESOURCES, "PBXResourcesBuildPhase", [IN_RES])
        + f'\t\t{EMBED} = {{isa = PBXCopyFilesBuildPhase; buildActionMask = 2147483647; dstPath = ""; dstSubfolderSpec = 13; files = ({IN_APP}, ); name = "Embed App Extensions"; runOnlyForDeploymentPostprocessing = 0; }};\n'
        + f"\t\t{PROXY} = {{isa = PBXContainerItemProxy; containerPortal = {root}; proxyType = 1; remoteGlobalIDString = {TARGET}; remoteInfo = LiveCard; }};\n"
        + f"\t\t{DEPENDS} = {{isa = PBXTargetDependency; target = {TARGET}; targetProxy = {PROXY}; }};\n"
        + config(DEBUG, "Debug") + config(RELEASE, "Release")
        + f"\t\t{CONFIGS} = {{isa = XCConfigurationList; buildConfigurations = ({DEBUG}, {RELEASE}, ); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release; }};\n"
        + f'\t\t{TARGET} = {{isa = PBXNativeTarget; buildConfigurationList = {CONFIGS}; buildPhases = ({SOURCES}, {FRAMEWORKS}, {RESOURCES}, ); buildRules = (); dependencies = (); name = LiveCard; productName = LiveCard; productReference = {PRODUCT}; productType = "com.apple.product-type.app-extension"; }};\n'
    )
    edits = [
        (r"(\n\tobjects = \{\n)", lambda m: m.group(1) + "\n/* The card on the lock screen, ios-beta/configure.py */\n" + objects),
        (r"(/\* App \*/ = \{\s*isa = PBXNativeTarget;.*?buildPhases = \([^)]*?)(\t\t\t\);)", lambda m: m.group(1) + f"\t\t\t\t{EMBED},\n" + m.group(2)),
        (r"(/\* App \*/ = \{\s*isa = PBXNativeTarget;.*?dependencies = \(\n)", lambda m: m.group(1) + f"\t\t\t\t{DEPENDS},\n"),
        (r"(/\* Products \*/ = \{\s*isa = PBXGroup;\s*children = \(\n)", lambda m: m.group(1) + f"\t\t\t\t{PRODUCT},\n"),
        (r"(/\* Products \*/,\n)", lambda m: m.group(1) + f"\t\t\t\t{GROUP},\n"),
        (r"(\n\t\t\ttargets = \(\n)", lambda m: m.group(1).rstrip("\n") + "\n" + f"\t\t\t\t{TARGET},\n"),
    ]
    for pattern, change in edits:
        text, count = re.subn(pattern, change, text, count=1, flags=re.S)
        if count != 1:
            raise SystemExit("Review the lock screen card step: the Xcode project no longer matches " + pattern)
    Path(project).write_text(text)


if CARD_ON:
    XCODE = "ios/App/App.xcodeproj/project.pbxproj"
    add_swift_source(XCODE, app, "LiveCardPlugin.swift", ("5A1F00000000000000000007", "5A1F00000000000000000008"))
    # the app hands the card over and draws it for the build's own pictures, so it shares these two with the extension
    add_swift_source(XCODE, app, "livecard/LiveCardAttributes.swift", ("5A1F00000000000000000009", "5A1F0000000000000000000A"))
    add_swift_source(XCODE, app, "livecard/LiveCardViews.swift", ("5A1F0000000000000000000B", "5A1F0000000000000000000C"))
    add_card_extension(XCODE, app.parent / "LiveCard", info)
    register_plugin(app / "capacitor.config.json", "LiveCardPlugin")
    info["NSSupportsLiveActivities"] = True
    # a tap on the card opens skiwithme://sos or skiwithme://map
    info.setdefault("CFBundleURLTypes", []).append({"CFBundleURLName": "card", "CFBundleURLSchemes": ["skiwithme"]})
    plist.write_bytes(plistlib.dumps(info))

# Age signals (Texas SB 2420; src/agesignal.js): Apple's Declared Age Range needs this entitlement. The signing step in
# .github/workflows/ios-beta.yml uses the file only when the provisioning profile carries the capability (Apple
# Developer -> Identifiers -> app.builtbyroger.skiwithme -> Declared Age Range, then a new profile); without it the app
# still builds and the year-of-birth question decides alone.
# Sign in with Apple (#625) needs its own entitlement, which the profile carries once the App ID has the Sign in with
# Apple capability. The signing step keeps only the entitlements the profile carries, so a build never fails for one.
entitlements = {"com.apple.developer.declared-age-range": True, "com.apple.developer.applesignin": ["Default"]}
# Invite links open the app (#1089): Associated Domains, with the site that carries public/.well-known/apple-app-site-association.
entitlements["com.apple.developer.associated-domains"] = ["applinks:" + re.search(
    r'"routes":\s*\[\{\s*"pattern":\s*"([a-z0-9.-]+)"', Path("../wrangler.assets.jsonc").read_text()).group(1)]
# Powder alerts as notifications (#1057): only when an owner has switched PHONE_PUSH on (ios-beta/prepare.mjs).
PUSH = os.environ.get("PHONE_PUSH") == "on"
if PUSH:
    entitlements["aps-environment"] = "production"
if HEALTH_ON:
    entitlements.update(HEALTH_ENTITLEMENT)
(app / "App.entitlements").write_bytes(plistlib.dumps(entitlements))

# Google's sign-in on the iPhone (#625) returns to the app by the iPhone client's reversed id, an address scheme that has
# to be in Info.plist when the app is built. It comes from GOOGLE_IOS_CLIENT_ID in wrangler.assets.jsonc; while that is
# empty the app has no scheme and shows no Google button (ios-beta/native.js, googleIosBuilt).
google_ios = re.search(r'"GOOGLE_IOS_CLIENT_ID":\s*"([^"]*)"', Path("../wrangler.assets.jsonc").read_text())
google_ios = google_ios.group(1) if google_ios else ""
if google_ios:
    if not re.fullmatch(r"[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com", google_ios):
        raise SystemExit("Review GOOGLE_IOS_CLIENT_ID in wrangler.assets.jsonc: an iPhone client id is needed")
    reversed_id = ".".join(reversed(google_ios.split(".")))
    info = plistlib.loads(plist.read_bytes())
    types = info.setdefault("CFBundleURLTypes", [])
    if not any(reversed_id in t.get("CFBundleURLSchemes", []) for t in types):
        types.append({"CFBundleURLName": "google-sign-in", "CFBundleURLSchemes": [reversed_id]})
    plist.write_bytes(plistlib.dumps(info))

# The Apple Watch app (#312, docs/WATCH_PLAN.md) is added only when asked (SKIWITHME_WATCH=1): the "Apple Watch build"
# check on pull requests, and the TestFlight build once the repository variable WATCH_IN_TESTFLIGHT is "true"
# (it needs the watch's bundle ids, app group and provisioning profiles first). Left out, the iPhone app is unchanged.
if os.environ.get("SKIWITHME_WATCH") == "1":
    from watch.add_watch import add_watch
    add_watch()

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

# Apple hands the phone's address for notifications to the app delegate; the push plugin waits for it there (#1057).
PUSH_ADDRESS = """
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
"""


def hand_over_push_address(delegate):
    text = Path(delegate).read_text()
    if "didRegisterForRemoteNotificationsWithDeviceToken" in text:
        return
    text, n = re.subn(r"(class AppDelegate: [^{]*\{\n)", lambda m: m.group(1) + PUSH_ADDRESS.lstrip("\n") + "\n", text, count=1)
    if n != 1:
        raise SystemExit("Review the notifications step: AppDelegate.swift has changed shape")
    Path(delegate).write_text(text)


if PUSH:
    hand_over_push_address(app / "AppDelegate.swift")
print("iPhone app configured: version", version, "build", info["CFBundleVersion"])
