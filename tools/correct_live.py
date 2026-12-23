#!/usr/bin/env python3
"""Correct the ratings of a live map without rebuilding it (no OpenStreetMap needed).

usage: node tools/maps_r2.mjs pull <id>                   start from the live copy
       python3 tools/correct_live.py <id> [<id> ...]      dry run: print every change, write nothing
       python3 tools/correct_live.py <id> --write         change public/data/<id>/resort.json
       node tools/preview/maps.mjs <id>                   show it on the preview; push live only once approved

It makes the map agree with tools/official/<id>.json and with "scheme" in tools/resorts/<id>.json:
  - a run's level and colour are raised to the resort's rating;
  - a map drawn with North American symbols whose resort uses piste colours is switched to colours.
It never makes a run easier, in level or in colour. Where the resort's rating is easier than the live map, the run
stays as it is and is listed under "left alone": that needs a normal rebuild and a check by hand. When a map is
switched to colours, a run the resort's list does not cover is drawn in the colour of its level: green circle blue,
blue square red, black diamond black, double black as a ski route (yellow).

A run or lift the config leaves out ("drop_ways") that is still on the live map is hidden, with the config's reason. Look at the
run's joins first: directions stop where it starts.

Nothing else changes. Directions, warnings, the legend and the lift colours read the ratings from the run, so nothing
else in the map has to be worked out again; the build stamp is made from the content when the map is uploaded.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import official_ratings as o  # noqa: E402

SYMBOL_COLOUR = [1, 2, 3, 4]    # colour class of a run known only by its level (build_zones.py)


def rating_for(T, off, find):
    """The resort's rating of one run as (value, is blue-black), None when the list does not cover it. The same order
    as build_zones.py: name, then number, the harder of two names on a shared stretch, then the way's own rating."""
    ref = T.get("ref")
    nums = off.get("ways", {}).get(str(T.get("osm")))
    if nums:
        ref = max(nums, key=lambda n: (o.by_number(off, n) or (-1,))[0])
    hits = [(find(T["name"]) if T.get("name") else None) or o.by_number(off, T.get("name"), ref)]
    hits += [find(n) for n in T.get("also") or []]
    for k in ("way_ratings", "keep_live") if off.get("scheme") == "colour" else ("way_ratings",):
        v = (off.get(k) or {}).get(str(T.get("osm")))
        if v is not None:
            hits = [(int(v), False)]
    return max((h for h in hits if h), default=None)


def correct(R, off, cfg):
    """Raise R's ratings in place. Returns (changes, refused), each a list of
    {name, osm, old: (level, colour, blue-black), new: the same, resort: value}."""
    rid, tz, have = R["id"], R.get("tz", ""), R.get("scheme", "us")
    want = cfg.get("scheme") or ("eu" if tz.startswith("Europe/") else "jp" if tz.startswith("Asia/") else "us")
    o.check_scheme(rid, off, want)
    o.check_way_levels(rid, R["trails"], off)
    if have != want and have != "us":
        sys.exit(f"{rid}: the live map is drawn as '{have}' and the config says '{want}': that needs a rebuild")
    colour_list = bool(off) and off.get("scheme") == "colour"
    find = o.lookup(off) if off else None
    changes, refused, checked = [], [], 0
    for T in R["trails"]:
        old = (T["d"], T.get("c"), bool(T.get("bb")))
        hit = rating_for(T, off, find) if off and not T.get("own") else None
        d, c, bb = old
        if want != "us" and c is None:
            c = o.LEVEL_COLOUR[d] if hit and colour_list else SYMBOL_COLOUR[d]
            if hit and colour_list and d == 0:
                c = hit[0]                      # green circle: green or blue piste, as the resort says
        if hit and T.get("name") and find(T["name"]):
            if not o.not_on_list(T, off):
                T.pop("unl", None)              # the resort's list names it: no "connecting piece"
            if str(T.get("osm")) not in (off.get("unconfirmed") or {}):
                T.pop("unof", None)             # and it is on the resort's map: directions may use it
        if hit:
            v = hit[0]
            level = o.COLOUR_LEVEL[v] if colour_list else v
            wl = (off.get("way_levels") or {}).get(str(T.get("osm")))
            if wl is not None:                  # a harder level kept under the resort's colour (#650)
                level = max(level, int(wl))
            easier = level < d or (colour_list and v < c) or (not colour_list and level == d and bb and not hit[1])
            d = max(d, level)
            if colour_list:
                c = max(c, v)
            bb = d == 1 and not colour_list and (bb or hit[1])
            if easier:
                refused.append({"name": T["name"], "osm": T.get("osm"), "old": old, "new": (d, c, bb), "resort": v})
            else:
                T["ok"] = True
                T.pop("u", None)
                checked += 1
        if o.mark_unconfirmed(T, off) and hit and not easier:
            checked -= 1
        if off and not T.get("own"):           # "way_levels": a harder level kept under the resort's colour
            probe = {"osm": T.get("osm"), "d": d}
            if o.way_level(probe, off):
                d, bb = probe["d"], False
        if c is not None:
            c = o.colour_at_least(c, d)
            T["c"] = c
        T["d"] = d
        T.pop("bb", None)
        if bb:
            T["bb"] = True
        if (d, c, bb) != old:
            changes.append({"name": T["name"], "osm": T.get("osm"), "old": old, "new": (d, c, bb),
                            "resort": hit[0] if hit else None})
    if want != "us":
        R["scheme"] = want
    hardest = {}
    for T in R["trails"]:
        if T["name"]:
            hardest[T["name"]] = max(T["d"], hardest.get(T["name"], 0))
    for a in R.get("areas") or []:              # the outline of a wide slope is drawn like its run
        if a.get("name") in hardest:
            a["d"] = max(a["d"], hardest[a["name"]])
    # a map without this mark is listed as not rating-checked in public/data/index.json, and the two must agree: the next
    # rebuild sets both, so a correction can go live without waiting for a merge
    if off and R["sources"].get("ratings"):
        R["sources"]["ratings"] = f"{off['source']}, {off['fetched']}: {checked} runs checked"
    return changes, refused


def hide_dropped(R, cfg):
    """Hide the runs and lifts the config leaves out ("drop_ways" {way id: reason}). Returns them. The app neither draws
    a hidden one nor sends anyone along it, so the connections stay as they are; the next rebuild takes it off."""
    out = []
    for T in R["trails"] + R.get("lifts", []):
        why = (cfg.get("drop_ways") or {}).get(str(T.get("osm")))
        if why and not T.get("hide"):
            T["hide"] = why
            out.append(T)
    return out


def sign(r):
    d, c, bb = r
    return o.COLOURS[c] + (" piste" if c < 4 else "") if c is not None else "blue-black square" if bb else \
        ["green circle", "blue square", "black diamond", "double black"][d]


def main(argv):
    write, ids = "--write" in argv, [a for a in argv if not a.startswith("--")]
    if not ids or set(argv) - set(ids) - {"--write"}:
        sys.exit(__doc__)
    for rid in ids:
        p = f"{HERE}/../public/data/{rid}/resort.json"
        with open(p) as f:
            R = json.load(f)
        with open(f"{HERE}/resorts/{rid}.json") as f:
            cfg = json.load(f)
        off = o.load(rid)
        shown = {T.get("osm"): not T.get("hide") for T in R["trails"]}
        was = R.get("scheme", "us")
        changes, refused = correct(R, off, cfg)
        gone = hide_dropped(R, cfg)
        names = o.COLOURS if off and off.get("scheme") == "colour" else o.NAMES
        print(f"\n## {R['name']} ({rid}): {len(changes)} runs change, {len(refused)} left alone, "
              f"signs {was} -> {R.get('scheme', 'us')}\n")
        for title, rows in (("", changes), ("Left alone: the resort's rating is easier than the live map", refused)):
            if not rows:
                continue
            print(f"{title}{title and chr(10) * 2}| Run | Old sign | New sign | Old level | New level | Resort |\n| --- | --- | --- | --- | --- | --- |")
            for r in rows:
                print(f"| {r['name'] or 'unnamed'} ({r['osm']}){'' if shown[r['osm']] else ', hidden'} | {sign(r['old'])} "
                      f"| {sign(r['new'])} | {r['old'][0]} | {r['new'][0]} "
                      f"| {names[r['resort']] if r['resort'] is not None else 'not on its list'} |")
            print()
        for T in R["trails"]:
            if str(T.get("osm")) in ((off or {}).get("unconfirmed") or {}):
                print(f"Shown as a guess: {T['name'] or 'unnamed'} ({T['osm']}): {off['unconfirmed'][str(T['osm'])]}\n")
        for T in gone:
            print(f"Hidden: {T['name'] or 'unnamed'} ({T['osm']}): {T['hide']}\n")
        if write:
            with open(p, "w") as f:
                json.dump(R, f, separators=(",", ":"), ensure_ascii=False)
            print(f"written: {os.path.relpath(p)}")
    if not write:
        print("dry run: nothing written (--write changes public/data)")


if __name__ == "__main__":
    main(sys.argv[1:])
