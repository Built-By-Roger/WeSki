"""Settings for the Android app, run inside ios-beta/ after `npx cap add android` (the Android twin of configure.py):
version numbers, portrait only, the tracking notification's name, launcher icons and the opening screen from our logo,
and release signing when a keystore is given (ANDROID_KEYSTORE and friends)."""
import json
import os
import re
import shutil
from pathlib import Path
from PIL import Image, ImageDraw

app = Path("android/app")
res = app / "src/main/res"
NAVY = "#010c1b"

# Version: the name people see, and a number that rises with every build (Google Play refuses a repeat).
code = int(os.environ.get("GITHUB_RUN_NUMBER", "1")) * 10 + int(os.environ.get("GITHUB_RUN_ATTEMPT", "1"))
gradle = app / "build.gradle"
text = gradle.read_text()
text, n = re.subn(r"versionCode \d+", f"versionCode {code}", text)
assert n == 1, "versionCode not found in app/build.gradle"
# The same version name as the iPhone app: both come from the release tag (tools/release_version.mjs, #1029).
VERSION_NAME = os.environ["APP_VERSION"]
text, n = re.subn(r'versionName "[^"]*"', f'versionName "{VERSION_NAME}"', text)
assert n == 1, "versionName not found in app/build.gradle"
# R8 shrinks the Play Store file (#1090): Google Play asks for it from February 15, 2027. Capacitor and the plugins bring
# their own keep rules. "minified" is the same app signed with the test key, for the emulated phone: only its web view can
# be asked questions from outside (ios-beta/plugin_test.mjs), which the real file does not allow.
assert text.count("minifyEnabled true") == 1, "release minifyEnabled not found in app/build.gradle"
text += """
android {
    buildTypes {
        minified {
            initWith release
            signingConfig signingConfigs.debug
            matchingFallbacks = ["release"]
        }
    }
}
// Release builds are signed only when a keystore is supplied (the Play Store upload key).
if (System.getenv("ANDROID_KEYSTORE")) {
    android {
        signingConfigs {
            release {
                storeFile file(System.getenv("ANDROID_KEYSTORE"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
        buildTypes { release { signingConfig signingConfigs.release } }
    }
}
"""
gradle.write_text(text)
config = json.loads((app / "src/main/assets/capacitor.config.json").read_text())
config.setdefault("android", {})["webContentsDebuggingEnabled"] = True
(app / "src/minified/assets").mkdir(parents=True, exist_ok=True)
(app / "src/minified/assets/capacitor.config.json").write_text(json.dumps(config))

manifest = app / "src/main/AndroidManifest.xml"
text = manifest.read_text()
assert text.count('android:name=".MainActivity"') == 1
text = text.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="portrait"')
# Sign in with Apple (#625) has no Android sheet: its web sign-in opens in a browser tab and our server sends it back to
# skiwithme://signin with a single-use code, which the sign-in plugin picks up (ios-beta/native.js). The template's
# singleTask launch mode keeps that return in the running app.
assert text.count("android.intent.category.LAUNCHER") == 1 and 'android:launchMode="singleTask"' in text, "MainActivity has changed shape"
start = text.index("android.intent.category.LAUNCHER")
end = text.index("</intent-filter>", start) + len("</intent-filter>")
text = text[:end] + """
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="skiwithme" android:host="signin" />
            </intent-filter>""" + text[end:]
# Invite links open the app (#1089): Android asks the site for public/.well-known/assetlinks.json when the app is installed.
# Only /join, so every other page of the site stays in the browser.
SITE = re.search(r'"routes":\s*\[\{\s*"pattern":\s*"([a-z0-9.-]+)"', Path("../wrangler.assets.jsonc").read_text()).group(1)
text = text[:end] + f"""
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="{SITE}" android:path="/join" />
            </intent-filter>""" + text[end:]
# Backups (#323, owner 2026-12-15): Android's backup and phone-to-phone transfer keep the app's data (saved ski days,
# rider look, settings), as iCloud does on the iPhone, but never the sign-in. The sign-in is a cookie: the app's server
# calls go through CapacitorHttp, whose cookie handler (CapacitorCookies) keeps them in the WebView's cookie store, the
# files below. After a restore the skier signs in again and the pass comes back from the account.
assert text.count('android:allowBackup="true"') == 1, "allowBackup not found in AndroidManifest.xml"
text = text.replace('android:allowBackup="true"',
                    'android:allowBackup="true"\n        android:fullBackupContent="@xml/backup_rules"'
                    '\n        android:dataExtractionRules="@xml/data_extraction_rules"')
SIGN_IN = ("app_webview/Default/Cookies", "app_webview/Default/Cookies-journal", "app_webview/Cookies", "app_webview/Cookies-journal")
rules = "".join(f'        <exclude domain="root" path="{p}"/>\n' for p in SIGN_IN)
(res / "xml").mkdir(exist_ok=True)
# Android 12 and later
(res / "xml/data_extraction_rules.xml").write_text(f"""<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
{rules}    </cloud-backup>
    <device-transfer>
{rules}    </device-transfer>
</data-extraction-rules>
""")
# Android 11 and older
(res / "xml/backup_rules.xml").write_text(f"""<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
{rules.replace("        ", "    ")}</full-backup-content>
""")
NOTIFICATIONS = '<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>'
# Motion activity (#552, ios-beta/PhoneSensorsPlugin.java): "Physical activity" is asked at run time from Android 10,
# the first time the map tracks the skier (on by default); older Android versions use Google's own permission, granted at install.
PERMISSIONS = [NOTIFICATIONS, '<uses-permission android:name="android.permission.ACTIVITY_RECOGNITION"/>',
               '<uses-permission android:name="com.google.android.gms.permission.ACTIVITY_RECOGNITION"/>',
               # the day on the lock screen (#1083): newer Android may show it at the top of the screen too; granted at install
               '<uses-permission android:name="android.permission.POST_PROMOTED_NOTIFICATIONS"/>']
assert text.count("</manifest>") == 1
for line in PERMISSIONS:
    if '"' + line.split('"')[1] + '"' not in text:
        text = text.replace("</manifest>", "    " + line + "\n</manifest>")
# Powder alerts as notifications (#1057): only when an owner has switched PHONE_PUSH on and given Google's file
# (android-beta.yml). A one-colour icon, as Android asks, and no address made at Google before the skier switches them on.
if os.environ.get("PHONE_PUSH") == "on":
    assert text.count("</application>") == 1
    text = text.replace("</application>", """    <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_push" />
        <meta-data android:name="firebase_messaging_auto_init_enabled" android:value="false" />
    </application>""")
    (res / "drawable").mkdir(exist_ok=True)
    (res / "drawable/ic_push.xml").write_text("""<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="M1,20 L9,5 L13,12.5 L15.5,8.5 L23,20 Z" />
</vector>
""")
manifest.write_text(text)

strings = res / "values/strings.xml"
text = strings.read_text()
assert "</resources>" in text
strings.write_text(text.replace("</resources>", '    <string name="capacitor_background_geolocation_notification_channel_name">Ski session tracking</string>\n</resources>'))

# Notification permission (#278). The tracking plugin shows "Recording your ski session" while it records in the
# background, but from Android 13 an app's notifications are off until it asks, and the plugin never asks. A tiny
# plugin of our own asks (ios-beta/native.js calls it when background tracking starts) and says whether they are on.
java = app / "src/main/java/app/builtbyroger/skiwithme"
activity = java / "MainActivity.java"
text = activity.read_text()
if text.count("super.onCreate(savedInstanceState);") == 1:
    # Capacitor 9's template already has onCreate (it turns on edge-to-edge): register our plugin before it runs.
    activity.write_text(text.replace("super.onCreate(savedInstanceState);",
                                     "registerPlugin(TrackingNoticePlugin.class);\n        registerPlugin(PhoneSensorsPlugin.class);\n        registerPlugin(SharePicturePlugin.class);\n        super.onCreate(savedInstanceState);"))
else:
    assert text.count("public class MainActivity extends BridgeActivity {}") == 1, "MainActivity has changed shape"
    activity.write_text(text.replace("import com.getcapacitor.BridgeActivity;", "import android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;").replace(
        "public class MainActivity extends BridgeActivity {}", """public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TrackingNoticePlugin.class);
        registerPlugin(PhoneSensorsPlugin.class);
        registerPlugin(SharePicturePlugin.class);
        super.onCreate(savedInstanceState);
    }
}"""))
(java / "TrackingNoticePlugin.java").write_text("""package app.builtbyroger.skiwithme;

import android.Manifest;
import android.os.Build;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Asks for permission to show notifications (Android 13+), so the background tracking notification is seen. */
@CapacitorPlugin(name = "TrackingNotice", permissions = {
    @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
})
public class TrackingNoticePlugin extends Plugin {
    @PluginMethod
    public void ask(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED) {
            answer(call);
        } else {
            requestPermissionForAlias("notifications", call, "answered");
        }
    }

    @PermissionCallback
    private void answered(PluginCall call) {
        answer(call);
    }

    private void answer(PluginCall call) {
        JSObject result = new JSObject();
        result.put("enabled", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        call.resolve(result);
    }
}
""")

# Phone sensors (#552): our own plugin for the barometer, motion activity, the heading and the battery. Motion activity
# is Google's Activity Recognition, in the same Play services library the tracking plugin already uses for location.
shutil.copyfile("PhoneSensorsPlugin.java", java / "PhoneSensorsPlugin.java")
# The picture of a ski day (#1015): Android's web view has no share sheet, so a small plugin of our own opens the phone's.
# It hands the picture over through the FileProvider that Capacitor's template already sets up for the cache folder.
assert "${applicationId}.fileprovider" in manifest.read_text() and "<cache-path" in (res / "xml/file_paths.xml").read_text(), "FileProvider has changed"
shutil.copyfile("SharePicturePlugin.java", java / "SharePicturePlugin.java")
text = gradle.read_text()
DEPENDENCY = 'implementation "com.google.android.gms:play-services-location:21.4.0"'
if DEPENDENCY not in text:
    assert text.count("dependencies {\n") == 1, "dependencies block not found in app/build.gradle"
    text = text.replace("dependencies {\n", "dependencies {\n    " + DEPENDENCY + "\n")
    gradle.write_text(text)

# Ski days saved as files (#1024): Android's web view can neither save a download nor open a share sheet, so a small plugin
# of our own does, through the FileProvider that Capacitor's template already sets up for the cache folder.
assert "${applicationId}.fileprovider" in manifest.read_text() and "<cache-path" in (res / "xml/file_paths.xml").read_text(), "FileProvider has changed"
shutil.copyfile("ShareFilePlugin.java", java / "ShareFilePlugin.java")
text = activity.read_text()
assert text.count("super.onCreate(savedInstanceState);") == 1, "MainActivity has changed shape"
activity.write_text(text.replace("super.onCreate(savedInstanceState);", "registerPlugin(ShareFilePlugin.class);\n        super.onCreate(savedInstanceState);"))

# The lock screen plugin needs the notification calls of the androidx.core version Capacitor itself builds with.
text = gradle.read_text()
CORE = 'implementation "androidx.core:core:$androidxCoreVersion"'
if CORE not in text:
    assert text.count("dependencies {\n") == 1, "dependencies block not found in app/build.gradle"
    gradle.write_text(text.replace("dependencies {\n", "dependencies {\n    " + CORE + "\n"))
# The day on the lock screen (#1083): our own plugin writes it into the tracking plugin's notification. A one-colour icon,
# as Android asks: with the full-colour one some phones show a white square.
shutil.copyfile("LiveCardPlugin.java", java / "LiveCardPlugin.java")
(res / "drawable").mkdir(exist_ok=True)
(res / "drawable/ic_card.xml").write_text("""<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="M1,20 L9,5 L13,12.5 L15.5,8.5 L23,20 Z" />
</vector>
""")
text = activity.read_text()
activity.write_text(text.replace("super.onCreate(savedInstanceState);", "registerPlugin(LiveCardPlugin.class);\n        super.onCreate(savedInstanceState);"))

background = res / "values/ic_launcher_background.xml"
text, n = re.subn(r"#[0-9A-Fa-f]{6,8}", NAVY, background.read_text())
assert n == 1, "launcher background colour not found"
background.write_text(text)

logo = Image.open("../public/icons/icon-512.png").convert("RGBA")
flat = Image.new("RGB", logo.size, NAVY)
flat.paste(logo, mask=logo.getchannel("A"))


def on_canvas(width, height, share, mode="RGB"):
    """The logo in the middle of a canvas, taking `share` of its shorter side."""
    canvas = Image.new(mode, (width, height), NAVY if mode == "RGB" else (0, 0, 0, 0))
    side = round(min(width, height) * share)
    small = logo.resize((side, side), Image.Resampling.LANCZOS)
    canvas.paste(small, ((width - side) // 2, (height - side) // 2), small)
    return canvas


# Launcher icons. A phone cuts the icon to its own shape (circle, squircle, rounded square) and shows the middle 72 of
# the foreground's 108 units. android-icon.png is that whole foreground: the logo without its rim, with the background
# carried on outward, so every shape is filled and framed like the iPhone icon (tools/store/android_icon.py, #271).
full = Image.open("android-icon.png").convert("RGB")
edge = round(full.size[0] * 18 / 108)
shown = full.crop((edge, edge, full.size[0] - edge, full.size[0] - edge))
for density, px in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
    folder = res / f"mipmap-{density}"
    icon = shown.resize((px, px), Image.Resampling.LANCZOS)
    icon.save(folder / "ic_launcher.png")
    circle = Image.new("L", (px * 4, px * 4), 0)
    ImageDraw.Draw(circle).ellipse((0, 0, px * 4 - 1, px * 4 - 1), fill=255)
    icon.putalpha(circle.resize((px, px), Image.Resampling.LANCZOS))
    icon.save(folder / "ic_launcher_round.png")
    fore = round(px * 108 / 48)
    full.resize((fore, fore), Image.Resampling.LANCZOS).save(folder / "ic_launcher_foreground.png")

# The opening screen: our logo on navy in place of the template's picture.
splashes = list(res.glob("drawable*/splash.png"))
assert splashes, "no splash pictures found"
for path in splashes:
    width, height = Image.open(path).size
    on_canvas(width, height, 0.3).save(path)
print("Android configured: version", VERSION_NAME, "code", code, "-", len(splashes), "splash pictures")
