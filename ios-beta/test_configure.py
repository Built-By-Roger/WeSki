# The iPhone build's backup step (ios-beta/configure.py, #323) against the AppDelegate of Capacitor's own iOS templates,
# when ios-beta's packages are installed (the "Checks" python job does not install them: it tests a copy kept here).
import json
import re
import shutil
import tarfile
import tempfile
import unittest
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


if __name__ == "__main__":
    unittest.main()
