"""The names the app shows for each mountain (owner, 2026-12-13 and 2026-12-14).

"name" is the English (or Latin-letter) name, shown first in English; "local" is the mountain's own name in its own
script, shown underneath; "names" holds OpenStreetMap's name:<lang> for the app's other languages (tools/fetch_names.py,
tools/names_i18n.json), shown first in that language. Used by tools/build_index.py; run alone it updates
public/data/index.json in place:

    python3 tools/place_names.py
"""
import json
import os
import re
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ENGLISH = json.load(open(os.path.join(HERE, "english_names.json")))
OSM = json.load(open(os.path.join(HERE, "names_i18n.json"))) if os.path.exists(os.path.join(HERE, "names_i18n.json")) else {}
OTHER = ["de", "es", "fr", "it", "ja", "ko", "nl", "pt", "zh"]


def latin(part):
    """True when every letter in the text is a Latin letter (any accents)."""
    return all("LATIN" in unicodedata.name(c, "") for c in part if c.isalpha())


def name_first(r):
    """OpenStreetMap often names a resort "local, English" (白樺2in1スキー場, Shirakaba 2 in 1). Show the Latin-letter
    name first and keep the local one for the line underneath."""
    if "local" in r:
        return
    parts = [p.strip() for p in r["name"].split(",") if p.strip()]
    lat = [p for p in parts if latin(p) and any(c.isalpha() for c in p)]
    loc = [p for p in parts if not latin(p)]
    if r["id"] in ENGLISH and loc:
        r["name"], r["local"] = ENGLISH[r["id"]], loc[0]
        return
    if lat and loc:
        r["name"], r["local"] = lat[0], loc[0]
        return
    m = re.fullmatch(r"\s*(.+?)\s*\((.+)\)\s*", r["name"])  # "Губаха (Gubaha)" or "ChangBaiShan International (长白山)"
    if m:
        a, b = m.group(1), m.group(2)
        if latin(a) != latin(b):
            r["name"], r["local"] = (a, b) if latin(a) else (b, a)
            return
    en = OSM.get(r["id"], {}).get("en", "")
    if not latin(r["name"]) and en and latin(en):  # only the local script: OpenStreetMap's English name goes first
        r["name"], r["local"] = en, r["name"]


def apply(r):
    name_first(r)
    # a Japanese, Korean or Chinese name written in Latin letters adds nothing to the English one
    own = {k: v for k, v in OSM.get(r["id"], {}).items()
           if k in OTHER and v != r["name"] and not (k in ("ja", "ko", "zh") and latin(v))}
    r.pop("names", None)
    if own:
        r["names"] = dict(sorted(own.items()))


if __name__ == "__main__":
    p = os.path.join(HERE, "..", "public", "data", "index.json")
    index = json.load(open(p))
    for r in index:
        apply(r)
    json.dump(index, open(p, "w"), indent=1)
    print(f"{sum('local' in r for r in index)} with a local name underneath, {sum('names' in r for r in index)} with names in other languages")
