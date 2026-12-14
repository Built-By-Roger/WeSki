#!/usr/bin/env python3
"""Put newly built mountains into the committed Forecast catalog without rebuilding it.

For each built id in public/data/index.json that the catalog lacks, the nearest OpenSkiData row (osd-...) in the
same country within 8 km takes the built id, name, summit and base from the index and the has-map flag; the old
osd id becomes an id alias so watchlists that saved it keep working. Its detail entry moves to the new id.
Rebuilding the whole catalog (tools/build_forecast_catalog.py) can drop ids people watch, so batches use this.

    python3 tools/bulk/catalog_add.py            # every built id missing from the catalog
    python3 tools/bulk/catalog_add.py --check    # list them, change nothing
"""
import json
import math
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import catalog_json  # noqa: E402

INDEX, CAT, DETAIL = "public/data/index.json", "public/forecast/catalog-index.json", "public/forecast/detail/{}.json"
F_HAS_MAP = 8
MAX_KM = 8


def km(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2))
    return 6371 * math.hypot(x, math.radians(c - a))


def main():
    check = "--check" in sys.argv
    built = json.load(open(INDEX))
    cat = json.load(open(CAT))
    F = {f: i for i, f in enumerate(cat["fields"])}
    rows = cat["rows"]
    have = {r[0] for r in rows}
    aliases = cat.setdefault("idAliases", {})
    details, failed, done = {}, [], []
    for b in built:
        if b["id"] in have:
            continue
        best = None
        for r in rows:
            if not r[0].startswith("osd-"):
                continue
            dist = km(b["lat"], b["lon"], r[F["lat"]], r[F["lon"]])
            if dist <= MAX_KM and (best is None or dist < best[0]):
                best = (dist, r)
        if best is None:
            failed.append(b["id"])
            continue
        dist, r = best
        done.append(f"{b['id']} <- {r[0]} {r[F['name']]!r} ({dist:.1f} km)")
        if check:
            continue
        old = r[0]
        cc = r[F["cc"]]
        if b["tz"] not in cat["tz"]:
            cat["tz"].append(b["tz"])
        r[F["id"]], r[F["name"]] = b["id"], b["name"]
        r[F["lat"]], r[F["lon"]] = round(b["lat"], 4), round(b["lon"], 4)
        r[F["baseLat"]], r[F["baseLon"]] = round(b["baseLat"], 4), round(b["baseLon"], 4)
        r[F["top"]], r[F["base"]] = round(b["top"]), round(b["base"])
        r[F["tz"]] = cat["tz"].index(b["tz"])
        r[F["flags"]] = F_HAS_MAP
        for k, v in list(aliases.items()):
            if v == old:
                aliases[k] = b["id"]
        aliases[old] = b["id"]
        if cc not in details:
            details[cc] = json.load(open(DETAIL.format(cc)))
        d = details[cc].pop(old, None) or {}
        d.update({"src": {"base": "built", "top": "built"}, "flags": [],
                  "base": {"lat": round(b["baseLat"], 4), "lon": round(b["baseLon"], 4), "elev": round(b["base"])},
                  "top": {"lat": round(b["lat"], 4), "lon": round(b["lon"], 4), "elev": round(b["top"])}})
        details[cc][b["id"]] = d
    print("\n".join(done) or "nothing to add")
    if failed:
        print("no catalog row within %d km (add by hand): %s" % (MAX_KM, " ".join(failed)))
    if check:
        return
    catalog_json.dump_index(cat, CAT)
    for cc, d in details.items():
        catalog_json.dump_detail(d, DETAIL.format(cc))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
