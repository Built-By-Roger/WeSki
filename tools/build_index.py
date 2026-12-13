#!/usr/bin/env python3
"""List the built resorts for the app's resort picker: public/data/index.json.

usage: build_index.py <public/data dir> [--with-held]

A resort whose config carries "hold" (the automatic builder's quality gate held it for a person's look,
tools/bulk/gate.py) is left out, unless --with-held (used only for the preview site, never for the live index).
Each entry says whether the ratings were checked against the resort's own list ("checked") and, for maps on 30 m
terrain, "coarse": the app's resort card says both. "ext" is the map's size in metres, used by the server to drop
map-help squares outside the map.
"""
import unicodedata
import json
import re
import os
import sys

out = sys.argv[1]
with_held = "--with-held" in sys.argv
cfgdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "resorts")
index = []
for d in sorted(os.listdir(out)):
    p = f"{out}/{d}/resort.json"
    if not os.path.exists(p):
        continue
    cp = f"{cfgdir}/{d}.json"
    if not with_held and os.path.exists(cp) and json.load(open(cp)).get("hold"):
        continue
    r = json.load(open(p))
    s = r["summary"]
    size = sum(os.path.getsize(f"{out}/{d}/{f}") for f in os.listdir(f"{out}/{d}"))
    index.append({"id": r["id"], "name": r["name"], "region": r["region"], "tz": r["tz"],
                  "lat": s["summit"][0], "lon": s["summit"][1], "baseLat": s["baseAt"][0], "baseLon": s["baseAt"][1],
                  "top": s["top"], "base": s["base"], "trails": s["trails"], "lifts": s["lifts"],
                  "zones": bool(r["parks"] or any(t["slow"] for t in r["trails"])), "bytes": size,
                  "checked": bool(r["sources"].get("ratings")),
                  **({"coarse": True} if r["sources"].get("terrainRes", 1) >= 30 else {}),
                  # the map's size in metres (x, y from its south-west corner): the server drops map-help squares
                  # outside it (worker/evidence.js, #224)
                  "ext": [round((r["grid"]["nx"] - 1) * r["grid"]["cell"]), round((r["grid"]["ny"] - 1) * r["grid"]["cell"])]})
# resorts kept in R2 (public/data/r2.json) and not downloaded here keep their existing entry
r2 = json.load(open(f"{out}/r2.json"))["ids"] if os.path.exists(f"{out}/r2.json") else []
have = {r["id"] for r in index}
old = json.load(open(f"{out}/index.json")) if os.path.exists(f"{out}/index.json") else []
index += [r for r in old if r["id"] in r2 and r["id"] not in have]


ENGLISH = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "english_names.json")))


def latin(part):
    """True when every letter in the text is a Latin letter (any accents)."""
    return all("LATIN" in unicodedata.name(c, "") for c in part if c.isalpha())


def name_first(r):
    """OpenStreetMap often names a resort "local, English" (白樺2in1スキー場, Shirakaba 2 in 1). Show the Latin-letter
    name first and keep the local one for the line underneath (owner, 2026-12-13)."""
    if "local" in r:
        return
    if r["id"] in ENGLISH and not latin(r["name"]):
        r["name"], r["local"] = ENGLISH[r["id"]], r["name"]
        return
    parts = [p.strip() for p in r["name"].split(",") if p.strip()]
    lat = [p for p in parts if latin(p) and any(c.isalpha() for c in p)]
    loc = [p for p in parts if not latin(p)]
    if lat and loc:
        r["name"], r["local"] = lat[0], loc[0]
        return
    m = re.fullmatch(r"\s*(.+?)\s*\((.+)\)\s*", r["name"])  # "Губаха (Gubaha)" or "ChangBaiShan International (长白山)"
    if m:
        a, b = m.group(1), m.group(2)
        if latin(a) != latin(b):
            r["name"], r["local"] = (a, b) if latin(a) else (b, a)


for r in index:
    name_first(r)
index.sort(key=lambda r: r["id"])
json.dump(index, open(f"{out}/index.json", "w"), indent=1)
print([(r["id"], r["trails"], r["lifts"], r["bytes"]) for r in index])
