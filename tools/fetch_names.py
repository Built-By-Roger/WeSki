"""Mountain names in the app's languages, from OpenStreetMap (owner, 2026-12-14).

Reads each built mountain's ski-area outline (area_osm in tools/resorts/<id>.json), asks the OpenStreetMap API for its
tags 100 at a time, and writes tools/names_i18n.json: {id: {"name": ..., "en": ..., "de": ..., ...}} with the tags
name and name:<lang> for the app's languages. tools/build_index.py turns it into the names the app shows. Run it again
after adding mountains:

    python3 tools/fetch_names.py
"""
import glob
import json
import os
import time
import urllib.request

if os.environ.get("WESKI_OFFLINE"):   # tools/pipeline.py --offline: this step downloads, so it must not run
    raise SystemExit("fetch_names.py: refused with --offline (WESKI_OFFLINE is set): it downloads from api.openstreetmap.org")

HERE = os.path.dirname(os.path.abspath(__file__))
LANGS = ["en", "de", "es", "fr", "it", "ja", "ko", "nl", "pt", "zh"]
OUT = os.path.join(HERE, "names_i18n.json")

built = {r["id"] for r in json.load(open(os.path.join(HERE, "..", "public", "data", "index.json")))}
want = {}  # (type, osm id) -> mountain id
for f in sorted(glob.glob(os.path.join(HERE, "resorts", "*.json"))):
    j = json.load(open(f))
    a = j.get("area_osm")
    if j.get("id") in built and a and "/" in a:
        t, n = a.split("/", 1)
        if t in ("way", "relation") and n.isdigit():
            want[(t, int(n))] = j["id"]

names = {}
for t in ("way", "relation"):
    ids = sorted(n for (tt, n) in want if tt == t)
    for i in range(0, len(ids), 100):
        part = ids[i:i + 100]
        url = f"https://api.openstreetmap.org/api/0.6/{t}s.json?{t}s={','.join(map(str, part))}"
        req = urllib.request.Request(url, headers={"User-Agent": "weski-build"})
        try:
            els = json.load(urllib.request.urlopen(req, timeout=60))["elements"]
        except Exception as e:  # one deleted element fails the whole batch: ask one by one
            print(f"{t} batch {i}: {e}; asking one at a time")
            els = []
            for n in part:
                try:
                    r = urllib.request.Request(f"https://api.openstreetmap.org/api/0.6/{t}s.json?{t}s={n}", headers={"User-Agent": "weski-build"})
                    els += json.load(urllib.request.urlopen(r, timeout=60))["elements"]
                except Exception:
                    pass
        for e in els:
            tags = e.get("tags", {})
            got = {k: tags[f"name:{k}"].strip() for k in LANGS if tags.get(f"name:{k}", "").strip()}
            if tags.get("name"):
                got["name"] = tags["name"].strip()
            if got:
                names[want[(t, e["id"])]] = got
        time.sleep(1)
json.dump(dict(sorted(names.items())), open(OUT, "w"), ensure_ascii=False, indent=1)
print(f"{len(names)} of {len(want)} outlines have a name; "
      + ", ".join(f"{k}: {sum(k in v for v in names.values())}" for k in LANGS))
