"""Fails when an Android app file (.aab) breaks Google Play's rule of February 15, 2027 (docs/STORE_RELEASE.md): an app with more
than 10 MB of code must have at least 25% of it optimized, shrunk and obfuscated. The shares are the ones R8 itself writes into
the file. Asked of every file, whatever its size, so growing past 10 MB later cannot surprise us.
Usage: python3 check_dex.py <file.aab>"""
import json
import sys
import zipfile

LEAST = 25
METADATA = "BUNDLE-METADATA/com.android.tools/r8.json"


def shares(r8):
    """The percentages of the code that R8 did work on, from its own count of what it had to leave alone."""
    stats = r8["stats"]
    return {name: 100 - stats[f"no{name}Percentage"] for name in ("Optimization", "Shrinking", "Obfuscation")}


def check(path):
    with zipfile.ZipFile(path) as bundle:
        code = sum(i.file_size for i in bundle.infolist() if i.filename.endswith(".dex"))
        print(f"{path}: {code / 1e6:.2f} MB of code")
        if METADATA not in bundle.namelist():
            return ["the file was not shrunk with R8 (no " + METADATA + ")"]
        r8 = json.loads(bundle.read(METADATA))
    print(json.dumps({k: v for k, v in r8.items() if k not in ("dexFiles", "resourceOptimization")}))
    got = shares(r8)
    print(", ".join(f"{k} {v:.1f}%" for k, v in got.items()))
    return [f"{k} covers {v:.1f}% of the code, Google asks for {LEAST}%" for k, v in got.items() if v < LEAST]


if __name__ == "__main__":
    wrong = check(sys.argv[1])
    for line in wrong:
        print("::error::" + line)
    sys.exit(1 if wrong else 0)
