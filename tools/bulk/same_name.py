"""Runs whose level came by NAME although the resort may have several things of that name.

    python3 tools/bulk/same_name.py                 every map on disk (public/data), most runs first
    python3 tools/bulk/same_name.py --maps DIR      maps in another folder
    python3 tools/bulk/same_name.py <id> ...        these mountains, every run

A ratings file holds one level per name. In Ski Juwel and the 4 Vallées the resort has two or three things of one name
(piste and ski route, or a blue, a red and a black "Lacs"), so some runs got the level of the wrong one. This only says
where to look: the resort's own map decides. It cannot see a name the resort lists twice when the file kept one of them.

  missing  the resort's list has a similar name with another level that no run on our map carries: our run may well be
           that one ("Les Esserts" was "Planards - Esserts")
  loose    our run's name is not written as on the list, and the list has a similar name with another level ("Lac"
           took the black of "Lacs"; there is also a red "Lacs II")
  apart    pieces of one name lie more than 300 m from each other and share no end: they may be two runs. Give each its
           own level by its way (way_ratings). A mountain's score card (tools/pipeline.py) warns of these
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from official_ratings import _plain, by_number, key, load, lookup, loose

FILL = {"piste", "pista", "abfahrt", "skiroute", "route", "itineraire", "itinerary", "ski", "variante", "variant", "run",
        "trail", "la", "le", "les", "l", "il", "lo", "der", "die", "das", "de", "du", "des", "di", "the", "and", "nr", "no"}
PART = {"i", "ii", "iii", "iv", "upper", "lower", "middle"}
MIN, FAR = 150, 300


def words(name):
    """The words that make a name, without numbers, part words and words such as "piste" or "ski route"."""
    return frozenset(re.sub(r"(?<=\w{3})s$", "", w) for w in re.split(r"[\W_]+", _plain(name))
                     if w and w not in FILL and w not in PART and not re.fullmatch(r"\d+[a-z]?", w))


def similar(a, b):
    a, b = words(a), words(b)
    return bool(a and b) and (a <= b or b <= a) and max(map(len, min(a, b, key=len))) > 2


def pieces_apart(runs):
    """Groups of runs of one name, each more than FAR metres from the next."""
    groups = []
    for t in runs:
        p = list(zip(t["pts"][::2], t["pts"][1::2]))
        near = [g for g in groups if any((x - u) ** 2 + (y - v) ** 2 < FAR ** 2 for x, y in p for u, v in g[1])]
        groups = [g for g in groups if g not in near] + [([t] + [r for g in near for r in g[0]], p + [q for g in near for q in g[1]])]
    return [g[0] for g in groups]


def look(R, off):
    """[(kind, name, level, [runs], text)] for one map and its ratings file."""
    find, own = lookup(off), {**(off.get("way_ratings") or {}), **(off.get("keep_live") or {})}
    by, seen = {}, set()
    for i, t in enumerate(R["trails"]):
        if t.get("hide") or not t.get("name"):
            continue
        hit = find(t["name"]) or by_number(off, t["name"], t.get("ref"))
        alias = (off.get("map_names") or {}).get(t["name"], t["name"])
        seen |= {key(alias), loose(alias)}
        if hit and str(t.get("osm")) not in own and t.get("ok"):
            by.setdefault(alias, (hit[0], []))[1].append(i)
    listed, out = {key(n) for n in off["runs"]}, []
    for name, (lev, idx) in by.items():
        runs = [R["trails"][i] for i in idx]
        long = [t for t in runs if t["len"] >= MIN]
        if not long:
            continue
        others = [(n, v) for n, v in off["runs"].items() if v != lev and key(n) != key(name) and similar(n, name)
                  and n not in (off.get("not_runs") or {}) and n not in (off.get("same_as") or {})]
        gone = [(n, v) for n, v in others if key(n) not in seen and loose(n) not in seen]
        odd = [t for t in long if key(t["name"]) not in listed and t["name"] not in (off.get("map_names") or {})]
        if gone:
            out.append(("missing", name, lev, long, "; ".join(f"{n} = {v}" for n, v in gone[:4])))
        elif others and odd:
            out.append(("loose", name, lev, odd, "; ".join(f"{n} = {v}" for n, v in others[:4])))
        far = pieces_apart(long)
        if len(far) > 1:
            slope = [100 * sum(t.get("top", 0) - t.get("bot", 0) for t in g) / sum(t["len"] for t in g) for g in far]
            out.append(("apart", name, lev, long, f"{len(far)} places, slope " + " / ".join(f"{x:.0f}%" for x in slope)))
    return out


def main(argv):
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/data")
    if "--maps" in argv:
        i = argv.index("--maps")
        base = argv[i + 1]
        del argv[i:i + 2]
    ids = argv or sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(base + "/*/resort.json"))
    rows, read = [], 0
    for rid in ids:
        off = load(rid)
        if not off or not os.path.exists(f"{base}/{rid}/resort.json"):
            continue
        read += 1
        found = look(json.load(open(f"{base}/{rid}/resort.json")), off)
        if found:
            n = {k: sum(len(f[3]) for f in found if f[0] == k) for k in ("missing", "loose", "apart")}
            rows.append((len({t["osm"] for f in found for t in f[3]}), rid, n, found))
    rows.sort(key=lambda r: (-r[0], r[1]))
    for total, rid, n, found in rows:
        print(f"{total:4d} {rid}: " + ", ".join(f"{k} {v}" for k, v in n.items() if v))
        for k, name, lev, runs, text in found if argv else ():
            print(f"       {k}: {name} = {lev}, {len(runs)} runs, {sum(t['len'] for t in runs)} m {text} "
                  f"({', '.join(str(t['osm']) for t in runs[:6])})")
    print(f"{read} maps read, {sum(r[0] for r in rows)} runs to look at on {len(rows)} maps")


if __name__ == "__main__":
    main(sys.argv[1:])
