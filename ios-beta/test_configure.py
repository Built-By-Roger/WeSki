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


VIEW_STEP = SOURCE[SOURCE.index("UNDER_STATUS_BAR = "):SOURCE.index("\ndraw_under_status_bar(app")]
VIEW_TEMPLATE = '''import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CAPBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
'''


def views():
    yield "kept copy", VIEW_TEMPLATE
    assets = HERE / "node_modules/@capacitor/cli/assets"
    for name in ("ios-spm-template.tar.gz", "ios-pods-template.tar.gz"):
        if (assets / name).exists():
            with tarfile.open(assets / name) as t:
                member = next(m for m in t.getmembers() if m.name.endswith("CapacitorView.swift"))
                yield name, t.extractfile(member).read().decode()


class StatusBarStep(unittest.TestCase):
    def test_the_app_uses_the_view_controller_that_draws_under_the_status_bar(self):
        scope = {"re": re, "Path": Path}
        exec(VIEW_STEP, scope)
        for name, text in views():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                f = Path(d) / "CapacitorView.swift"
                f.write_text(text)
                scope["draw_under_status_bar"](f)
                scope["draw_under_status_bar"](f)   # a second run changes nothing
                out = f.read_text()
                self.assertEqual(out.count("final class SkiWithMeBridgeViewController: CAPBridgeViewController"), 1)
                made = out[out.index("func makeUIViewController"):]
                self.assertLess(made.index("SkiWithMeBridgeViewController()"), made.index("}"))
                self.assertIn("obscuredContentInsets = .zero", out)


if __name__ == "__main__":
    unittest.main()
