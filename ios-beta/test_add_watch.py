"""Checks ios-beta/watch/add_watch.py against a copy of the Xcode project `npx cap add ios` makes (Capacitor 8).

The real build is only proven on GitHub's Mac runners (the "Apple Watch build" workflow); this catches a broken
project file (a reference to nothing, a missing target or embed step) before that, in seconds, on any machine.
"""
import plistlib
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from watch.add_watch import WATCH_ID, WIDGET_ID, add_watch  # noqa: E402

ID = re.compile(r"^[0-9A-F]{24}$")


def ids_in(value):
    if isinstance(value, str):
        if ID.match(value):
            yield value
    elif isinstance(value, list):
        for v in value:
            yield from ids_in(v)
    elif isinstance(value, dict):
        for v in value.values():
            yield from ids_in(v)


class AddWatchTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        app = self.tmp / "ios/App"
        (app / "App.xcodeproj").mkdir(parents=True)
        (app / "App/Base.lproj").mkdir(parents=True)
        shutil.copy(HERE / "watch/testdata/project.pbxproj", app / "App.xcodeproj/project.pbxproj")
        (app / "App/Info.plist").write_bytes(plistlib.dumps({"CFBundleShortVersionString": "1.0", "CFBundleVersion": "4321"}))
        (app / "App/SceneDelegate.swift").write_text("window?.rootViewController = CAPBridgeViewController()\n")
        (app / "App/Base.lproj/Main.storyboard").write_text(
            '<viewController id="BYZ-38-t0r" customClass="CAPBridgeViewController" customModule="Capacitor"/>')
        self.app = app
        add_watch(app, HERE / "../public/icons/icon-512.png")
        self.data = plistlib.loads((app / "App.xcodeproj/project.pbxproj").read_bytes())
        self.objects = self.data["objects"]

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def target(self, name):
        return next(o for o in self.objects.values() if o.get("isa") == "PBXNativeTarget" and o.get("name") == name)

    def settings(self, target):
        configs = self.objects[target["buildConfigurationList"]]["buildConfigurations"]
        return [self.objects[c]["buildSettings"] for c in configs]

    def test_every_reference_points_at_an_object(self):
        missing = {i for o in self.objects.values() for i in ids_in(o) if i not in self.objects}
        self.assertEqual(missing, set())
        self.assertIn(self.data["rootObject"], self.objects)

    def test_targets_and_bundle_ids(self):
        root = self.objects[self.data["rootObject"]]
        names = [self.objects[t]["name"] for t in root["targets"]]
        self.assertEqual(names, ["App", "SkiWithMeWatch", "SkiWithMeWidget"])
        for s in self.settings(self.target("SkiWithMeWatch")):
            self.assertEqual(s["PRODUCT_BUNDLE_IDENTIFIER"], WATCH_ID)
            self.assertEqual(s["SDKROOT"], "watchos")
            self.assertEqual(s["SKIP_INSTALL"], "YES")
        for s in self.settings(self.target("SkiWithMeWidget")):
            self.assertEqual(s["PRODUCT_BUNDLE_IDENTIFIER"], WIDGET_ID)
            self.assertEqual(s["APPLICATION_EXTENSION_API_ONLY"], "YES")
        # the iPhone app's own settings are untouched
        for s in self.settings(self.target("App")):
            self.assertEqual(s["PRODUCT_BUNDLE_IDENTIFIER"], "app.builtbyroger.skiwithme")

    def test_watch_app_is_embedded_in_the_phone_app_and_the_widget_in_the_watch_app(self):
        def embed(target, spec):
            phases = [self.objects[p] for p in target["buildPhases"]]
            return next(p for p in phases if p["isa"] == "PBXCopyFilesBuildPhase" and p["dstSubfolderSpec"] == spec)
        app_embed = embed(self.target("App"), "16")
        self.assertEqual(app_embed["dstPath"], "$(CONTENTS_FOLDER_PATH)/Watch")
        product = self.objects[self.objects[app_embed["files"][0]]["fileRef"]]
        self.assertEqual(product["path"], "SkiWithMeWatch.app")
        widget_embed = embed(self.target("SkiWithMeWatch"), "13")
        self.assertEqual(self.objects[self.objects[widget_embed["files"][0]]["fileRef"]]["path"], "SkiWithMeWidget.appex")
        deps = [self.objects[self.objects[d]["target"]]["name"] for d in self.target("App")["dependencies"]]
        self.assertEqual(deps, ["SkiWithMeWatch"])

    def test_sources_go_to_the_right_targets(self):
        def sources(name):
            phase = next(self.objects[p] for p in self.target(name)["buildPhases"] if self.objects[p]["isa"] == "PBXSourcesBuildPhase")
            return sorted(Path(self.objects[self.objects[b]["fileRef"]]["path"]).name for b in phase["files"])
        self.assertIn("SkiWithMeWatchPlugin.swift", sources("App"))
        self.assertIn("AppDelegate.swift", sources("App"))
        self.assertNotIn("Views.swift", sources("App"))
        self.assertEqual(sources("SkiWithMeWidget"), ["L10n.swift", "SkiWithMeWidget.swift", "Snapshot.swift", "WidgetText.swift"])
        self.assertIn("Views.swift", sources("SkiWithMeWatch"))
        self.assertIn("L10n.swift", sources("SkiWithMeWatch"))
        self.assertIn("Snapshot.swift", sources("SkiWithMeWatch"))
        self.assertNotIn("SkiWithMeWidget.swift", sources("SkiWithMeWatch"))
        for name in ("SkiWithMeWatch", "SkiWithMeWidget"):
            phase = next(self.objects[p] for p in self.target(name)["buildPhases"] if self.objects[p]["isa"] == "PBXSourcesBuildPhase")
            for b in phase["files"]:
                path = self.objects[self.objects[b]["fileRef"]]["path"]
                self.assertTrue((self.app / path).exists(), path)

    def test_versions_match_the_phone_app(self):
        for plist in ("app/Info.plist", "widget/Info.plist"):
            info = plistlib.loads((self.app / "SkiWithMeWatch" / plist).read_bytes())
            self.assertEqual((info["CFBundleShortVersionString"], info["CFBundleVersion"]), ("1.0", "4321"))
        watch = plistlib.loads((self.app / "SkiWithMeWatch/app/Info.plist").read_bytes())
        self.assertEqual(watch["WKCompanionAppBundleIdentifier"], "app.builtbyroger.skiwithme")
        self.assertTrue(watch["WKApplication"])

    def test_the_phone_screen_registers_the_plugin(self):
        self.assertIn("MainViewController()", (self.app / "App/SceneDelegate.swift").read_text())
        self.assertIn('customClass="MainViewController"', (self.app / "App/Base.lproj/Main.storyboard").read_text())

    def test_refuses_to_add_it_twice(self):
        with self.assertRaises(SystemExit):
            add_watch(self.app, HERE / "../public/icons/icon-512.png")


if __name__ == "__main__":
    unittest.main()
