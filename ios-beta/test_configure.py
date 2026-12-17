# The iPhone build's backup step (ios-beta/configure.py, #323) against the AppDelegate of Capacitor's own iOS templates,
# when ios-beta's packages are installed (the "Checks" python job does not install them: it tests a copy kept here).
import re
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


# The phone sensors step (#552): our plugin's Swift file joins the app target, and CapacitorView.swift makes our web view
# controller, which registers the plugin. Checked against Capacitor's own templates when they are installed.
SENSORS = SOURCE[SOURCE.index("def add_swift_source"):SOURCE.index("\nadd_swift_source(")]
VIEW = """import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CAPBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
"""


def templates():
    assets = HERE / "node_modules/@capacitor/cli/assets"
    for name in ("ios-spm-template.tar.gz", "ios-pods-template.tar.gz"):
        if (assets / name).exists():
            with tarfile.open(assets / name) as t:
                files = {}
                for m in t.getmembers():
                    if m.name.endswith(("project.pbxproj", "CapacitorView.swift")):
                        files[Path(m.name).name] = t.extractfile(m).read().decode()
                yield name, files


class SensorsStep(unittest.TestCase):
    def test_bridge_controller_replaces_the_template_one_once(self):
        scope = {"re": re, "Path": Path, "shutil": __import__("shutil")}
        exec(SENSORS, scope)
        views = [("kept copy", VIEW)] + [(n, f["CapacitorView.swift"]) for n, f in templates()]
        for name, text in views:
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                f = Path(d) / "CapacitorView.swift"
                f.write_text(text)
                scope["use_bridge_controller"](f)
                scope["use_bridge_controller"](f)
                out = f.read_text()
                self.assertEqual(out.count("SkiWithMeBridgeViewController()"), 1)
                self.assertNotIn("        CAPBridgeViewController()", out)

    def test_plugin_source_joins_the_app_target(self):
        scope = {"re": re, "Path": Path, "shutil": __import__("shutil")}
        exec(SENSORS, scope)
        for name, files in templates():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                project = Path(d) / "project.pbxproj"
                project.write_text(files["project.pbxproj"])
                scope["add_swift_source"](project, d, source=str(HERE / "PhoneSensorsPlugin.swift"))
                scope["add_swift_source"](project, d, source=str(HERE / "PhoneSensorsPlugin.swift"))
                out = project.read_text()
                self.assertTrue((Path(d) / "PhoneSensorsPlugin.swift").exists())
                self.assertEqual(out.count("PhoneSensorsPlugin.swift in Sources */,"), 1)
                self.assertEqual(out.count("path = PhoneSensorsPlugin.swift;"), 1)
                sources = out[out.index("/* Sources */ = {"):]
                self.assertIn("PhoneSensorsPlugin.swift in Sources", sources[:sources.index("};")])

    def test_plugin_registers_under_the_name_native_js_uses(self):
        swift = (HERE / "PhoneSensorsPlugin.swift").read_text()
        java = (HERE / "PhoneSensorsPlugin.java").read_text()
        native = (HERE / "native.js").read_text()
        self.assertIn("registerPlugin('PhoneSensors')", native)
        self.assertIn('jsName = "PhoneSensors"', swift)
        self.assertIn('@CapacitorPlugin(name = "PhoneSensors"', java)
        for method in ("available", "askMotion", "startBaro", "stopBaro", "startActivity", "stopActivity",
                       "startHeading", "stopHeading", "startBattery", "stopBattery"):
            self.assertIn(f'CAPPluginMethod(name: "{method}"', swift)
            self.assertRegex(java, r"@PluginMethod\s+public void " + method + r"\(")
        info = (HERE / "configure.py").read_text()
        self.assertIn('"NSMotionUsageDescription"', info)
        android = (HERE / "configure_android.py").read_text()
        self.assertIn("android.permission.ACTIVITY_RECOGNITION", android)
        self.assertIn("registerPlugin(PhoneSensorsPlugin.class)", android)


if __name__ == "__main__":
    unittest.main()
