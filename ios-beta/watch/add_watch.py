"""Add the Apple Watch app and its watch-face widget to the iPhone app's Xcode project (#312, docs/WATCH_PLAN.md).

The Xcode project is made fresh by `npx cap add ios` on every CI run, so the watch targets are added by this script,
called from ios-beta/configure.py when SKIWITHME_WATCH=1. It copies ios-beta/watch/{app,shared,widget} into
ios/App/SkiWithMeWatch/ and edits ios/App/App.xcodeproj/project.pbxproj (saved as an XML plist, which Xcode reads):

- target SkiWithMeWatch (watchOS app, app.builtbyroger.skiwithme.watchkitapp), embedded in the iPhone app under Watch/
- target SkiWithMeWidget (WidgetKit extension, ...watchkitapp.widget), embedded in the watch app under PlugIns/
- the iPhone app gets the WatchConnectivity plugin (watch/phone/SkiWithMeWatchPlugin.swift), and its screen becomes
  MainViewController, which registers the plugin.

All three carry the iPhone app's version and build number: App Store Connect refuses an upload where they differ.
"""
from __future__ import annotations

import hashlib
import json
import plistlib
import shutil
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
PHONE_ID = "app.builtbyroger.skiwithme"
WATCH_ID = PHONE_ID + ".watchkitapp"
WIDGET_ID = WATCH_ID + ".widget"
WATCHOS = "10.0"
WATCH_DIR = "SkiWithMeWatch"   # inside ios/App, next to App/


def load_pbx(path: Path) -> dict:
    data = path.read_bytes()
    try:
        return plistlib.loads(data)   # already XML (a second run, or the test fixture)
    except Exception:
        return plistlib.loads(subprocess.check_output(["plutil", "-convert", "xml1", "-o", "-", str(path)]))


class Project:
    """A small editor for project.pbxproj objects. Every value is a string, as in the file itself."""

    def __init__(self, data: dict):
        self.data = data
        self.objects: dict = data["objects"]
        self.root = self.objects[data["rootObject"]]

    def new_id(self, key: str) -> str:
        oid = hashlib.md5(("skiwithme-watch:" + key).encode()).hexdigest()[:24].upper()
        if oid in self.objects:
            raise ValueError("id clash for " + key)
        return oid

    def add(self, key: str, obj: dict) -> str:
        oid = self.new_id(key)
        self.objects[oid] = obj
        return oid

    def target(self, name: str) -> tuple[str, dict]:
        for oid, obj in self.objects.items():
            if obj.get("isa") == "PBXNativeTarget" and obj.get("name") == name:
                return oid, obj
        raise KeyError(name)

    def phase(self, target: dict, isa: str) -> dict:
        for pid in target["buildPhases"]:
            if self.objects[pid]["isa"] == isa:
                return self.objects[pid]
        raise KeyError(isa)

    def file(self, key: str, path: str, ftype: str, group: dict) -> str:
        fid = self.add("file:" + key, {"isa": "PBXFileReference", "lastKnownFileType": ftype, "name": Path(path).name,
                                       "path": path, "sourceTree": "SOURCE_ROOT"})
        group["children"].append(fid)
        return fid

    def build_file(self, key: str, fid: str, attributes: list[str] | None = None) -> str:
        obj = {"isa": "PBXBuildFile", "fileRef": fid}
        if attributes:
            obj["settings"] = {"ATTRIBUTES": attributes}
        return self.add("build:" + key, obj)

    def build_phase(self, key: str, isa: str, files: list[str], **extra) -> str:
        return self.add("phase:" + key, {"isa": isa, "buildActionMask": "2147483647", "files": files,
                                         "runOnlyForDeploymentPostprocessing": "0", **extra})

    def configs(self, key: str, settings: dict) -> str:
        ids = [self.add(f"config:{key}:{name}", {"isa": "XCBuildConfiguration", "name": name, "buildSettings": dict(settings)})
               for name in ("Debug", "Release")]
        return self.add("configlist:" + key, {"isa": "XCConfigurationList", "buildConfigurations": ids,
                                              "defaultConfigurationIsVisible": "0", "defaultConfigurationName": "Release"})

    def depend(self, key: str, on_id: str, on_name: str) -> str:
        proxy = self.add("proxy:" + key, {"isa": "PBXContainerItemProxy", "containerPortal": self.data["rootObject"],
                                          "proxyType": "1", "remoteGlobalIDString": on_id, "remoteInfo": on_name})
        return self.add("dep:" + key, {"isa": "PBXTargetDependency", "target": on_id, "targetProxy": proxy})


def swift_files(folder: Path) -> list[Path]:
    return sorted(folder.glob("*.swift"))


def watch_icon(out: Path, source: Path) -> None:
    """The watch app's icon: the app's logo on its navy background, 1024 px, no transparency."""
    out.mkdir(parents=True, exist_ok=True)
    (out / "Contents.json").write_text(json.dumps({"info": {"author": "xcode", "version": 1}}))
    icon = out / "AppIcon.appiconset"
    icon.mkdir(exist_ok=True)
    try:
        from PIL import Image
        image = Image.open(source).convert("RGBA")
        base = Image.new("RGB", image.size, "#0b2239")
        base.paste(image, mask=image.getchannel("A"))
        base.resize((1024, 1024), Image.Resampling.LANCZOS).save(icon / "AppIcon.png")
        images = [{"filename": "AppIcon.png", "idiom": "universal", "platform": "watchos", "size": "1024x1024"}]
    except ImportError:   # unit tests without Pillow: an icon set with no picture still builds
        images = [{"idiom": "universal", "platform": "watchos", "size": "1024x1024"}]
    (icon / "Contents.json").write_text(json.dumps({"images": images, "info": {"author": "xcode", "version": 1}}))


def rider_pictures(assets: Path, riders: Path = HERE.parent / "livecard/riders") -> None:
    """The plain riders of the lock screen card, for a friend whose own picture has not arrived yet."""
    for picture in sorted(riders.glob("*.png")):
        folder = assets / f"{picture.stem}.imageset"
        folder.mkdir()
        shutil.copy(picture, folder / picture.name)
        (folder / "Contents.json").write_text(json.dumps({"images": [{"filename": picture.name, "idiom": "universal"}],
                                                          "info": {"author": "xcode", "version": 1}}))


def copy_sources(app_dir: Path, version: str, build: str, icon_source: Path) -> Path:
    """Copy the watch sources into ios/App/SkiWithMeWatch and give their Info.plists the iPhone app's numbers."""
    dest = app_dir / WATCH_DIR
    if dest.exists():
        shutil.rmtree(dest)
    for part in ("app", "shared", "widget"):
        shutil.copytree(HERE / part, dest / part)
    for plist in (dest / "app/Info.plist", dest / "widget/Info.plist"):
        info = plistlib.loads(plist.read_bytes())
        info["CFBundleShortVersionString"] = version
        info["CFBundleVersion"] = build
        plist.write_bytes(plistlib.dumps(info))
    watch_icon(dest / "app/Assets.xcassets", icon_source)
    rider_pictures(dest / "app/Assets.xcassets")
    return dest


def add_targets(project: Project, dest: Path) -> None:
    objects, root = project.objects, project.root
    main_group = objects[root["mainGroup"]]
    products = objects[root["productRefGroup"]]
    app_id, app = project.target("App")
    rel = lambda p: f"{WATCH_DIR}/{p.relative_to(dest).as_posix()}"

    group = {"isa": "PBXGroup", "children": [], "name": "SkiWithMeWatch", "sourceTree": "<group>"}
    main_group["children"].append(project.add("group:watch", group))

    # --- the iPhone app: the plugin that talks to the watch
    plugin = HERE / "phone/SkiWithMeWatchPlugin.swift"
    shutil.copy(plugin, dest / plugin.name)
    plugin_ref = project.file("phone-plugin", rel(dest / plugin.name), "sourcecode.swift", group)
    project.phase(app, "PBXSourcesBuildPhase")["files"].append(project.build_file("phone-plugin", plugin_ref))

    # --- source files of the watch app and the widget (the shared ones go into both)
    refs = {}
    for f in swift_files(dest / "app") + swift_files(dest / "shared") + swift_files(dest / "widget"):
        refs[f] = project.file(rel(f), rel(f), "sourcecode.swift", group)
    for f in ("app/Info.plist", "widget/Info.plist", "app/SkiWithMeWatch.entitlements", "widget/SkiWithMeWidget.entitlements"):
        project.file(f, rel(dest / f), "text.plist.xml" if f.endswith(".plist") else "text.plist.entitlements", group)
    assets = project.file("watch-assets", rel(dest / "app/Assets.xcassets"), "folder.assetcatalog", group)

    def sources(target: str, files: list[Path]) -> str:
        return project.build_phase(target + ":sources", "PBXSourcesBuildPhase",
                                   [project.build_file(f"{target}:{rel(f)}", refs[f]) for f in files])

    common = {
        "SDKROOT": "watchos", "WATCHOS_DEPLOYMENT_TARGET": WATCHOS, "TARGETED_DEVICE_FAMILY": "4",
        "SWIFT_VERSION": "5.0", "CODE_SIGN_STYLE": "Automatic", "SKIP_INSTALL": "YES",
        "GENERATE_INFOPLIST_FILE": "NO", "CURRENT_PROJECT_VERSION": "1", "MARKETING_VERSION": "1.0",
        "ENABLE_PREVIEWS": "NO",
    }

    # --- the widget extension
    widget_product = project.add("product:widget", {"isa": "PBXFileReference", "explicitFileType": "wrapper.app-extension",
                                                    "includeInIndex": "0", "path": "SkiWithMeWidget.appex",
                                                    "sourceTree": "BUILT_PRODUCTS_DIR"})
    products["children"].append(widget_product)
    widget_settings = dict(common, PRODUCT_NAME="SkiWithMeWidget", PRODUCT_BUNDLE_IDENTIFIER=WIDGET_ID,
                           INFOPLIST_FILE=rel(dest / "widget/Info.plist"),
                           CODE_SIGN_ENTITLEMENTS=rel(dest / "widget/SkiWithMeWidget.entitlements"),
                           APPLICATION_EXTENSION_API_ONLY="YES",
                           LD_RUNPATH_SEARCH_PATHS=["$(inherited)", "@executable_path/Frameworks", "@executable_path/../../Frameworks"])
    widget_id = project.new_id("target:widget")
    objects[widget_id] = {
        "isa": "PBXNativeTarget", "name": "SkiWithMeWidget", "productName": "SkiWithMeWidget",
        "productReference": widget_product, "productType": "com.apple.product-type.app-extension",
        "buildConfigurationList": project.configs("widget", widget_settings),
        "buildPhases": [sources("widget", swift_files(dest / "widget") + swift_files(dest / "shared")),
                        project.build_phase("widget:frameworks", "PBXFrameworksBuildPhase", []),
                        project.build_phase("widget:resources", "PBXResourcesBuildPhase", [])],
        "buildRules": [], "dependencies": [],
    }

    # --- the watch app, with the widget inside it
    watch_product = project.add("product:watch", {"isa": "PBXFileReference", "explicitFileType": "wrapper.application",
                                                  "includeInIndex": "0", "path": "SkiWithMeWatch.app",
                                                  "sourceTree": "BUILT_PRODUCTS_DIR"})
    products["children"].append(watch_product)
    watch_settings = dict(common, PRODUCT_NAME="SkiWithMeWatch", PRODUCT_BUNDLE_IDENTIFIER=WATCH_ID,
                          INFOPLIST_FILE=rel(dest / "app/Info.plist"),
                          CODE_SIGN_ENTITLEMENTS=rel(dest / "app/SkiWithMeWatch.entitlements"),
                          ASSETCATALOG_COMPILER_APPICON_NAME="AppIcon",
                          LD_RUNPATH_SEARCH_PATHS=["$(inherited)", "@executable_path/Frameworks"])
    watch_id = project.new_id("target:watch")
    objects[watch_id] = {
        "isa": "PBXNativeTarget", "name": "SkiWithMeWatch", "productName": "SkiWithMeWatch",
        "productReference": watch_product, "productType": "com.apple.product-type.application",
        "buildConfigurationList": project.configs("watch", watch_settings),
        "buildPhases": [sources("watch", swift_files(dest / "app") + swift_files(dest / "shared")),
                        project.build_phase("watch:frameworks", "PBXFrameworksBuildPhase", []),
                        project.build_phase("watch:resources", "PBXResourcesBuildPhase",
                                            [project.build_file("watch:assets", assets)]),
                        project.build_phase("watch:embed", "PBXCopyFilesBuildPhase",
                                            [project.build_file("watch:embed-widget", widget_product, ["RemoveHeadersOnCopy"])],
                                            name="Embed Foundation Extensions", dstPath="", dstSubfolderSpec="13")],
        "buildRules": [], "dependencies": [project.depend("watch-widget", widget_id, "SkiWithMeWidget")],
    }

    # --- the iPhone app carries the watch app
    app["buildPhases"].append(project.build_phase(
        "app:embed-watch", "PBXCopyFilesBuildPhase",
        [project.build_file("app:embed-watch", watch_product, ["RemoveHeadersOnCopy"])],
        name="Embed Watch Content", dstPath="$(CONTENTS_FOLDER_PATH)/Watch", dstSubfolderSpec="16"))
    app.setdefault("dependencies", []).append(project.depend("app-watch", watch_id, "SkiWithMeWatch"))

    root["targets"] += [watch_id, widget_id]
    attrs = root.setdefault("attributes", {}).setdefault("TargetAttributes", {})
    for tid in (watch_id, widget_id):
        attrs[tid] = {"CreatedOnToolsVersion": "15.0"}


def use_main_view_controller(app_dir: Path) -> None:
    """The app's screen becomes MainViewController (in the plugin's file), which registers the watch plugin.
    Capacitor 9's template makes the screen in CapacitorView.swift (SwiftUI)."""
    view = app_dir / "App/CapacitorView.swift"
    text = view.read_text() if view.exists() else ""
    if text.count("CAPBridgeViewController()") != 1:
        raise SystemExit("Review the watch setup: CapacitorView.swift no longer creates CAPBridgeViewController() once")
    view.write_text(text.replace("CAPBridgeViewController()", "MainViewController()"))


def add_watch(app_dir: Path = Path("ios/App"), icon_source: Path = HERE.parent.parent / "public/icons/icon-512.png") -> None:
    info = plistlib.loads((app_dir / "App/Info.plist").read_bytes())
    version, build = str(info.get("CFBundleShortVersionString", "1.0")), str(info.get("CFBundleVersion", "1"))
    pbx = app_dir / "App.xcodeproj/project.pbxproj"
    project = Project(load_pbx(pbx))
    try:
        project.target("SkiWithMeWatch")
        raise SystemExit("The watch app is already in this Xcode project")
    except KeyError:
        pass
    dest = copy_sources(app_dir, version, build, icon_source)
    add_targets(project, dest)
    pbx.write_bytes(plistlib.dumps(project.data))
    use_main_view_controller(app_dir)
    print(f"Added the watch app {WATCH_ID} and widget {WIDGET_ID} (version {version}, build {build})")


if __name__ == "__main__":
    add_watch()
