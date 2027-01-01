# The iPhone build's backup step (ios-beta/configure.py, #323) against the AppDelegate of Capacitor's own iOS templates,
# when ios-beta's packages are installed (the "Checks" python job does not install them: it tests a copy kept here).
import contextlib
import json
import os
import plistlib
import re
import shutil
import tarfile
import tempfile
import unittest
import unittest.mock
from xml.etree import ElementTree
from pathlib import Path

HERE = Path(__file__).parent
SOURCE = (HERE / "configure.py").read_text()
# only the step itself, without the rest of the script (which needs the generated Xcode project)
STEP = SOURCE[SOURCE.index("EXCLUDE_COOKIES = "):SOURCE.index("\nexclude_cookies_from_backup(app")]
TEMPLATE = '''import UIKit
import Capacitor

class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        return true
    }
}
'''


def delegates():
    yield "kept copy", TEMPLATE
    assets = HERE / "node_modules/@capacitor/cli/assets"
    for name in ("ios-spm-template.tar.gz", "ios-pods-template.tar.gz"):
        if (assets / name).exists():
            with tarfile.open(assets / name) as t:
                member = next(m for m in t.getmembers() if m.name.endswith("AppDelegate.swift"))
                yield name, t.extractfile(member).read().decode()


# The phone sensors step (#552): our plugin's Swift file joins the app target, and its class name joins
# capacitor.config.json's packageClassList. Checked against Capacitor's own templates when they are installed.
SENSORS = SOURCE[SOURCE.index("def add_swift_source"):SOURCE.index("\nadd_swift_source(")]


def projects():
    assets = HERE / "node_modules/@capacitor/cli/assets"
    for name in ("ios-spm-template.tar.gz", "ios-pods-template.tar.gz"):
        if (assets / name).exists():
            with tarfile.open(assets / name) as t:
                member = next(m for m in t.getmembers() if m.name.endswith("project.pbxproj"))
                yield name, t.extractfile(member).read().decode()


class SensorsStep(unittest.TestCase):
    def setUp(self):
        self.scope = {"re": re, "Path": Path, "json": json, "shutil": shutil}
        exec(SENSORS, self.scope)

    def test_plugin_source_joins_the_app_target(self):
        for name, text in projects():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                project = Path(d) / "project.pbxproj"
                project.write_text(text)
                self.scope["add_swift_source"](project, d, source=str(HERE / "PhoneSensorsPlugin.swift"))
                self.scope["add_swift_source"](project, d, source=str(HERE / "PhoneSensorsPlugin.swift"))
                out = project.read_text()
                self.assertTrue((Path(d) / "PhoneSensorsPlugin.swift").exists())
                self.assertEqual(out.count("PhoneSensorsPlugin.swift in Sources */,"), 1)
                self.assertEqual(out.count("path = PhoneSensorsPlugin.swift;"), 1)
                sources = out[out.index("/* Sources */ = {"):]
                self.assertIn("PhoneSensorsPlugin.swift in Sources", sources[:sources.index("};")])

    def test_plugin_joins_the_class_list_once(self):
        with tempfile.TemporaryDirectory() as d:
            config = Path(d) / "capacitor.config.json"
            config.write_text(json.dumps({"appId": "app.builtbyroger.skiwithme", "packageClassList": ["BackgroundGeolocation"]}))
            self.scope["register_plugin"](config)
            self.scope["register_plugin"](config)
            data = json.loads(config.read_text())
            self.assertEqual(data["packageClassList"], ["BackgroundGeolocation", "PhoneSensorsPlugin"])
            self.assertEqual(data["appId"], "app.builtbyroger.skiwithme")

    def test_plugin_registers_under_the_names_capacitor_and_native_js_use(self):
        swift = (HERE / "PhoneSensorsPlugin.swift").read_text()
        java = (HERE / "PhoneSensorsPlugin.java").read_text()
        native = (HERE / "native.js").read_text()
        self.assertIn("registerPlugin('PhoneSensors')", native)
        self.assertIn('jsName = "PhoneSensors"', swift)
        # NSClassFromString finds the class by its Objective-C name, the one in packageClassList
        self.assertIn("@objc(PhoneSensorsPlugin)", swift)
        self.assertNotIn("BridgeViewController", swift)
        self.assertIn('@CapacitorPlugin(name = "PhoneSensors"', java)
        for method in ("available", "askMotion", "startBaro", "stopBaro", "startActivity", "stopActivity",
                       "startHeading", "stopHeading", "startBattery", "stopBattery"):
            self.assertIn(f'CAPPluginMethod(name: "{method}"', swift)
            self.assertRegex(java, r"@PluginMethod\s+public void " + method + r"\(")
        self.assertIn('"NSMotionUsageDescription"', SOURCE)
        android = (HERE / "configure_android.py").read_text()
        self.assertIn("android.permission.ACTIVITY_RECOGNITION", android)
        self.assertIn("registerPlugin(PhoneSensorsPlugin.class)", android)

    def test_iphone_may_save_the_picture_or_video_of_a_day_but_never_reads_photos(self):
        self.assertRegex(SOURCE, r'"NSPhotoLibraryAddUsageDescription": "[^"]*picture or video of your ski day[^"]*"')
        self.assertNotIn("NSPhotoLibraryUsageDescription", SOURCE)

    def test_android_shares_the_picture_of_a_day_with_our_own_plugin(self):
        java = (HERE / "SharePicturePlugin.java").read_text()
        android = (HERE / "configure_android.py").read_text()
        self.assertIn("registerPlugin('SharePicture')", (HERE / "native.js").read_text())
        self.assertIn('@CapacitorPlugin(name = "SharePicture")', java)
        for method in ("add", "share"):   # a video goes over in pieces (#1026)
            self.assertRegex(java, r"@PluginMethod\s+public void " + method + r"\(")
        self.assertEqual(android.count("registerPlugin(SharePicturePlugin.class)"), 2)   # both shapes of MainActivity
        self.assertIn('shutil.copyfile("SharePicturePlugin.java"', android)


class HealthStep(unittest.TestCase):
    """Save to Apple Health (#1056): nothing of it in the build unless the switch APPLE_HEALTH is on."""
    STEP = SOURCE[SOURCE.index("HEALTH_ON = "):SOURCE.index("\n# Age signals")]
    ENTITLEMENTS = SOURCE[SOURCE.index('entitlements = {"com.apple'):SOURCE.index("\n# Google's sign-in")]

    def build(self, switch):
        with tempfile.TemporaryDirectory() as d, contextlib.chdir(HERE):   # configure.py runs in ios-beta
            app, added = Path(d), []
            (app / "capacitor.config.json").write_text(json.dumps({"packageClassList": ["PhoneSensorsPlugin"]}))
            plist = app / "Info.plist"
            scope = {"os": os, "re": re, "Path": Path, "json": json, "shutil": shutil, "plistlib": plistlib, "app": app, "plist": plist, "info": {"A": "b"}}
            exec(SENSORS, scope)
            scope["add_swift_source"] = lambda *a: added.append(a[2:])
            plist.write_bytes(plistlib.dumps(scope["info"]))
            with unittest.mock.patch.dict(os.environ, {} if switch is None else {"APPLE_HEALTH": switch}):
                if switch is None:
                    os.environ.pop("APPLE_HEALTH", None)
                exec(self.STEP, scope)
                exec(self.ENTITLEMENTS, scope)
            return (added, json.loads((app / "capacitor.config.json").read_text())["packageClassList"],
                    plistlib.loads(plist.read_bytes()), plistlib.loads((app / "App.entitlements").read_bytes()))

    def test_off_leaves_the_build_as_it_was(self):
        for switch in (None, "", "off"):
            with self.subTest(switch):
                added, plugins, info, entitlements = self.build(switch)
                self.assertEqual((added, plugins, info), ([], ["PhoneSensorsPlugin"], {"A": "b"}))
                self.assertEqual(sorted(entitlements), ["com.apple.developer.applesignin", "com.apple.developer.associated-domains", "com.apple.developer.declared-age-range"])

    def test_on_adds_the_plugin_its_texts_and_the_entitlement(self):
        added, plugins, info, entitlements = self.build("on")
        self.assertEqual(added[0][0], "HealthPlugin.swift")
        self.assertEqual(plugins, ["PhoneSensorsPlugin", "HealthPlugin"])
        self.assertIn("does not read", info["NSHealthShareUsageDescription"])
        self.assertTrue(info["NSHealthUpdateUsageDescription"])
        self.assertIs(entitlements["com.apple.developer.healthkit"], True)

    def test_both_plugins_join_the_app_target_side_by_side(self):
        for name, text in projects():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                scope = {"re": re, "Path": Path, "json": json, "shutil": shutil}
                exec(SENSORS, scope)
                project = Path(d) / "project.pbxproj"
                project.write_text(text)
                scope["add_swift_source"](project, d, str(HERE / "PhoneSensorsPlugin.swift"))
                scope["add_swift_source"](project, d, str(HERE / "HealthPlugin.swift"), ("5A1F00000000000000000005", "5A1F00000000000000000006"))
                out = project.read_text()
                for plugin in ("PhoneSensorsPlugin", "HealthPlugin"):
                    self.assertEqual(out.count(plugin + ".swift in Sources */,"), 1)
                self.assertEqual(len(re.findall(r"5A1F0000000000000000000[3-6] /\*[^*]*\*/ = ", out)), 4)

    def test_the_plugin_only_writes(self):
        swift = (HERE / "HealthPlugin.swift").read_text()
        self.assertIn("read: nil", swift)
        self.assertNotRegex(swift, r"HK\w*Query|activeEnergyBurned")
        self.assertIn('jsName = "SkiHealth"', swift)
        self.assertIn("@objc(HealthPlugin)", swift)
        self.assertIn("registerPlugin('SkiHealth')", (HERE / "native.js").read_text())
        workflow = (HERE / "../.github/workflows/ios-beta.yml").read_text()
        self.assertIn("APPLE_HEALTH: ${{ vars.APPLE_HEALTH }}", workflow)


class CardStep(unittest.TestCase):
    """The card on the lock screen (#1083): its own small target, and nothing of it unless the switch LOCK_CARD is on."""
    STEP = SOURCE[SOURCE.index("CARD_ON = "):SOURCE.index("\n# Age signals")]

    def build(self, switch, text):
        here = os.getcwd()
        with tempfile.TemporaryDirectory() as d:
            work = Path(d) / "ios-beta"
            app = work / "ios/App/App"
            (app / "Assets.xcassets/AppIcon.appiconset").mkdir(parents=True)
            (work / "ios/App/App.xcodeproj").mkdir()
            project = work / "ios/App/App.xcodeproj/project.pbxproj"
            project.write_text(text)
            (app / "capacitor.config.json").write_text("{}")
            (app / "Assets.xcassets/AppIcon.appiconset/SkiWithMe.png").write_bytes(b"")
            shutil.copytree(HERE / "livecard", work / "livecard")
            shutil.copyfile(HERE / "LiveCardPlugin.swift", work / "LiveCardPlugin.swift")
            info = {"CFBundleShortVersionString": "1.4.0", "CFBundleVersion": "4711"}
            plist = app / "Info.plist"
            plist.write_bytes(plistlib.dumps(info))
            app = Path("ios/App/App")
            scope = {"os": os, "re": re, "Path": Path, "json": json, "shutil": shutil, "plistlib": plistlib, "app": app, "plist": app / "Info.plist",
                     "info": info, "iconset": app / "Assets.xcassets/AppIcon.appiconset", "Image": unittest.mock.MagicMock()}
            exec(SENSORS, scope)
            with unittest.mock.patch.dict(os.environ, {"LOCK_CARD": switch}):
                os.chdir(work)
                try:
                    exec(self.STEP, scope)
                finally:
                    os.chdir(here)
            card = work / "ios/App/LiveCard/Info.plist"
            return (project.read_text(), plistlib.loads(plist.read_bytes()), json.loads((work / app / "capacitor.config.json").read_text()),
                    plistlib.loads(card.read_bytes()) if card.exists() else None)

    def test_off_leaves_the_build_as_it_was(self):
        for name, text in projects():
            for switch in ("", "off"):
                with self.subTest(name, switch=switch):
                    out, info, config, card = self.build(switch, text)
                    self.assertEqual((out, config, card), (text, {}, None))
                    self.assertNotIn("NSSupportsLiveActivities", info)

    def test_on_builds_the_card_into_the_app(self):
        for name, text in projects():
            with self.subTest(name):
                out, info, config, card = self.build("on", text)
                self.assertIs(info["NSSupportsLiveActivities"], True)
                self.assertEqual(info["CFBundleURLTypes"], [{"CFBundleURLName": "card", "CFBundleURLSchemes": ["skiwithme"]}])
                self.assertEqual(config["packageClassList"], ["LiveCardPlugin"])
                # Apple refuses an extension whose version is not the app's
                self.assertEqual((card["CFBundleShortVersionString"], card["CFBundleVersion"]), ("1.4.0", "4711"))
                self.assertEqual(out.count("{"), out.count("}"))
                self.assertEqual(out.count("("), out.count(")"))
                target = re.search(r"(\w+) = \{isa = PBXNativeTarget;[^\n]*name = LiveCard;", out).group(1)
                self.assertRegex(out, r"targets = \(\s*" + target)
                self.assertRegex(out, r"target = " + target)
                defined = set(re.findall(r"\n\t\t(5A1F\w{20})\b[^\n]*? = \{", out))
                self.assertEqual(set(re.findall(r"5A1F\w{20}", out)) - defined, set())
                app = out[out.index("/* App */ = {\n\t\t\tisa = PBXNativeTarget"):]
                embed = re.search(r"(\w+) = \{isa = PBXCopyFilesBuildPhase", out).group(1)
                self.assertIn(embed, app[:app.index(");")])

    def test_the_names_agree_everywhere(self):
        native = (HERE / "native.js").read_text()
        swift, java = (HERE / "LiveCardPlugin.swift").read_text(), (HERE / "LiveCardPlugin.java").read_text()
        android = (HERE / "configure_android.py").read_text()
        self.assertIn("registerPlugin('LiveCard')", native)
        self.assertIn('jsName = "LiveCard"', swift)
        self.assertIn("@objc(LiveCardPlugin)", swift)
        self.assertIn('@CapacitorPlugin(name = "LiveCard")', java)
        for method in ("update", "end"):
            self.assertIn(f'CAPPluginMethod(name: "{method}"', swift)
            self.assertRegex(java, r"@PluginMethod\s+public void " + method + r"\(")
        self.assertIn("registerPlugin(LiveCardPlugin.class)", android)
        self.assertIn("POST_PROMOTED_NOTIFICATIONS", android)
        workflow = (HERE / "../.github/workflows/ios-beta.yml").read_text()
        self.assertIn("&& 'on' || vars.LOCK_CARD }}", workflow)
        self.assertIn("app.builtbyroger.skiwithme.card", workflow)

    def test_android_writes_into_the_tracking_plugins_own_notification(self):
        java = (HERE / "LiveCardPlugin.java").read_text()
        service = HERE / "node_modules/@capacitor-community/background-geolocation/android/src/main/java/com/equimaps/capacitor_background_geolocation/BackgroundGeolocationService.java"
        self.assertIn("TRACKING = 28351;", java)
        self.assertIn('CHANNEL = "com.equimaps.capacitor_background_geolocation";', java)
        if service.exists():
            self.assertIn("NOTIFICATION_ID = 28351;", service.read_text())
            self.assertIn("package com.equimaps.capacitor_background_geolocation;", service.read_text())


class BackupStep(unittest.TestCase):
    def test_cookies_folder_marked_once_at_launch(self):
        scope = {"re": re, "Path": Path}
        exec(STEP, scope)
        for name, text in delegates():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                f = Path(d) / "AppDelegate.swift"
                f.write_text(text)
                scope["exclude_cookies_from_backup"](f)
                scope["exclude_cookies_from_backup"](f)   # a second run changes nothing
                out = f.read_text()
                self.assertEqual(out.count("isExcludedFromBackup = true"), 1)
                launch = out[out.index("didFinishLaunchingWithOptions"):]
                self.assertLess(launch.index('appendingPathComponent("Cookies"'), launch.index("return true"))

    def test_android_keeps_the_data_but_not_the_cookies(self):
        text = (HERE / "configure_android.py").read_text()
        self.assertIn('android:allowBackup="true"\\n', text)
        self.assertNotIn('android:allowBackup="false"', text)
        for path in ("app_webview/Default/Cookies", "app_webview/Cookies"):
            self.assertIn(path, text)
        self.assertNotRegex(text, r'exclude domain="(file|database|sharedpref|external)"')



# Invite links open the installed app (#1089): what the apps claim must be what the site's two files give them.
class InviteLinks(unittest.TestCase):
    SITE = json.loads(re.sub(r"(?m)(^|\s)//.*$", "", (HERE / "../wrangler.assets.jsonc").read_text()).split('"routes":')[1].split("]")[0] + "]")[0]["pattern"]
    APP = json.loads((HERE / "capacitor.config.json").read_text())["appId"]
    FILES = HERE / "../public/.well-known"

    def test_iphone_claims_the_site_and_the_site_names_the_app(self):
        step = SOURCE[SOURCE.index('entitlements["com.apple.developer.associated-domains"]'):SOURCE.index("# Powder alerts as notifications (#1057)")]
        scope = {"re": re, "entitlements": {}, "Path": lambda p: HERE / p}
        exec(step, scope)
        self.assertEqual(scope["entitlements"], {"com.apple.developer.associated-domains": ["applinks:" + self.SITE]})
        details = json.loads((self.FILES / "apple-app-site-association").read_text())["applinks"]["details"]
        self.assertEqual(len(details), 1)
        self.assertRegex(details[0]["appIDs"][0], r"^[A-Z0-9]{10}\." + re.escape(self.APP) + "$")
        self.assertEqual([c["/"] for c in details[0]["components"]], ["/join"])

    def test_signing_step_keeps_our_own_list_and_only_when_the_profile_has_the_capability(self):
        workflow = (HERE / "../.github/workflows/ios-beta.yml").read_text()
        line = re.search(r"^ *(kept = \{.*\})$", workflow, re.M).group(1)
        key, ours = "com.apple.developer.associated-domains", ["applinks:" + self.SITE]
        # a profile lists this capability as "*", which must not end up in the app
        for carried, kept in (({key: "*"}, {key: ours}), ({key: ["*"]}, {key: ours}), ({}, {})):
            scope = {"carried": carried, "wanted": {key: ours}}
            exec(line, scope)
            self.assertEqual(scope["kept"], kept)

    def test_android_claims_only_the_invite_link(self):
        android = (HERE / "configure_android.py").read_text()
        start = 'text = text.replace(\'android:name=".MainActivity"\''
        step = android[android.index(start):android.index("# Backups (#323")]
        text = """<activity android:name=".MainActivity" android:launchMode="singleTask">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>"""
        scope = {"re": re, "Path": lambda p: HERE / p, "text": text}
        exec(step, scope)
        root = ElementTree.fromstring('<manifest xmlns:android="http://schemas.android.com/apk/res/android">' + scope["text"] + "</manifest>")
        name = "{http://schemas.android.com/apk/res/android}"
        checked = [f for f in root.iter("intent-filter") if f.get(name + "autoVerify") == "true"]
        self.assertEqual([[d.attrib for d in f.iter("data")] for f in checked],
                         [[{name + "scheme": "https", name + "host": self.SITE, name + "path": "/join"}]])
        self.assertEqual({c.get(name + "name").split(".")[-1] for c in checked[0].iter("category")}, {"DEFAULT", "BROWSABLE"})
        self.assertEqual([d.get(name + "host") for d in root.iter("data")].count("signin"), 1)   # Apple's sign-in still comes back
        target = json.loads((self.FILES / "assetlinks.json").read_text())[0]["target"]
        self.assertEqual(target["package_name"], self.APP)
        for print_ in target["sha256_cert_fingerprints"]:
            self.assertRegex(print_, r"^([0-9A-F]{2}:){31}[0-9A-F]{2}$")

    def test_the_link_plugin_leaves_androids_back_button_alone(self):
        config = json.loads((HERE / "capacitor.config.json").read_text())
        self.assertIs(config["plugins"]["App"]["disableBackButtonHandler"], True)


# Powder alerts as notifications (#1057): everything native waits for the build switch PHONE_PUSH.
class PushStep(unittest.TestCase):
    def test_app_delegate_hands_over_the_address_once(self):
        scope = {"re": re, "Path": Path}
        exec(SOURCE[SOURCE.index("PUSH_ADDRESS = "):SOURCE.index("\nif PUSH:\n    hand_over")], scope)
        for name, text in delegates():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                f = Path(d) / "AppDelegate.swift"
                f.write_text(text)
                scope["hand_over_push_address"](f)
                scope["hand_over_push_address"](f)
                out = f.read_text()
                self.assertEqual(out.count("name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken"), 1)
                self.assertEqual(out.count("name: .capacitorDidFailToRegisterForRemoteNotifications, object: error"), 1)
                self.assertEqual(out.count("{"), out.count("}"))
                self.assertIn("didFinishLaunchingWithOptions", out)

    def test_nothing_native_without_the_switch(self):
        android = (HERE / "configure_android.py").read_text()
        self.assertIn('PUSH = os.environ.get("PHONE_PUSH") == "on"', SOURCE)
        self.assertRegex(SOURCE, r'if PUSH:\n    entitlements\["aps-environment"\] = "production"')
        self.assertRegex(SOURCE, r"\nif PUSH:\n    hand_over_push_address\(")
        self.assertLess(android.index('if os.environ.get("PHONE_PUSH") == "on":'), android.index("com.google.firebase"))
        package = json.loads((HERE / "package.json").read_text())
        # Capacitor builds in what "dependencies" lists; prepare.mjs moves the plugin there when the switch is on
        self.assertNotIn("@capacitor/push-notifications", package["dependencies"])
        self.assertRegex(package["optionalDependencies"]["@capacitor/push-notifications"], r"^\d+\.\d+\.\d+$")


# Google Play's rule of February 15, 2027 (#1090): the Play Store file is shrunk, and check_dex.py stops one that is not enough.
class SmallerAndroidCode(unittest.TestCase):
    def test_the_template_shrinks_and_we_leave_it_on(self):
        android = (HERE / "configure_android.py").read_text()
        self.assertNotIn("minifyEnabled false", android)
        self.assertIn('text.count("minifyEnabled true") == 1', android)
        self.assertIn("initWith release", android)   # the version the emulated phone starts is the released one

    def test_check_dex(self):
        import zipfile
        import check_dex
        def file(stats, folder):
            path = Path(folder) / "app.aab"
            with zipfile.ZipFile(path, "w") as z:
                z.writestr("base/dex/classes.dex", b"dex")
                if stats is not None:
                    z.writestr(check_dex.METADATA, json.dumps({"stats": dict(zip(("noOptimizationPercentage", "noShrinkingPercentage", "noObfuscationPercentage"), stats))}))
            return path
        with tempfile.TemporaryDirectory() as d, unittest.mock.patch("builtins.print"):
            self.assertEqual(check_dex.check(file((75, 40, 10), d)), [])
            self.assertEqual(check_dex.check(file((76, 40, 10), d)), ["Optimization covers 24.0% of the code, Google asks for 25%"])
            self.assertEqual(len(check_dex.check(file(None, d))), 1)


if __name__ == "__main__":
    unittest.main()
