#!/usr/bin/env python3
"""List runs whose rating may come from another part of the run: Upper / Lower / Middle, Obere / Untere, Haut / Bas ...

usage: python3 tools/bulk/part_names.py [<id> ...]           maps in public/data (node tools/maps_r2.mjs pull <id>)
       python3 tools/bulk/part_names.py --live [<id> ...]    the maps skiers see now, read from the live site
       --all                                                 also the runs that are not easier than another part

Without ids: every mountain with a ratings file. Reads only, changes nothing.

A run whose exact name is on the resort's list is left out (but see D), and so is one whose way has a rating of its own
(way_ratings, keep_live, unconfirmed). The others are listed when the resort's list has the same name for another part:
  A  the list has two or more parts of the run (or the plain name and a part), but not this one
  B  the list has only the plain name ("Retirement"), the map run is a part ("Lower Retirement")
  C  the list has only one other part ("Upper X"), the map run is "X" or "Lower X"
  D  the map run and the list have the same plain name ("X"), but the list also has a harder part ("Upper X") that no
     run on the map is called: the line drawn for X may contain it
"EASIER" marks a run shown easier than one of the listed parts: look at those first. B shows no level mistake by itself,
because the only listed level is the one the run took: compare it with the resort's map by hand.
Fix with an entry of its own under "runs", or with "way_ratings" and its note; never make a run easier from this list.
"""
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
import check_easier  # noqa: E402
import correct_live  # noqa: E402
import official_ratings as o  # noqa: E402

PARTS = {
    "up": "upper top ober obere oberer oberes oberen haut haute hauts superieur superieure superior superiore alta alto "
          "ovre gornja gornji zgornja zgornji gorna horna horni verkhnyaya верхняя верхний верх",
    "low": "lower bottom unter untere unterer unteres unteren bas basse inferieur inferieure inferior inferiore bassa basso "
           "baja bajo baixa baixo nedre donja donji spodnja spodnji dolna dolni нижняя нижний низ",
    "mid": "middle mid mittlere mittlerer mittleres mittleren milieu intermediaire media medio mellom mellan srednja srednji "
           "средняя средний",
}
PART = {w: p for p, ws in PARTS.items() for w in ws.split()}
FILL = set("the trail run piste pista pist skiroute abfahrt teil partie part tratto section of le la les il lo el los las "
           "die der das de di du del della".split())


def split(name):
    """('low', 'retirement') for 'Lower Retirement'; part '' when the name says none."""
    s = unicodedata.normalize("NFKD", unicodedata.normalize("NFKC", o.unnumbered(name)).lower().replace("ø", "o"))
    s = "".join(c for c in s if not unicodedata.combining(c)).replace("'", "").replace("’", "").replace("&", " and ")
    s = re.sub(r"([上中下])部", lambda m: {"上": " upper ", "中": " middle ", "下": " lower "}[m.group(1)], s)
    words = [w for w in re.split(r"[\W_]+", s) if w and w not in FILL]
    part = " ".join(sorted({PART[w] for w in words if w in PART}))
    return part, re.sub(r"s$", "", "".join(w for w in words if w not in PART))


def look(R, off):
    colour, find = off.get("scheme") == "colour", o.lookup(off)
    by_stem, exact = {}, {o.key(n) for n in list(off["runs"]) + list(off.get("map_names") or {}) + list(off.get("not_same") or [])}
    for n, v in off["runs"].items():
        part, stem = split(n)
        if stem:
            by_stem.setdefault(stem, []).append((part, n, v))
    own = {w for k in ("way_ratings", "keep_live", "unconfirmed") for w in (off.get(k) or {})}
    on_map = {split(n) for T in R["trails"] if not T.get("hide") for n in [T.get("name"), *(T.get("also") or [])] if n}
    out = []
    for T in R["trails"]:
        if T.get("hide") or T.get("own") or str(T.get("osm")) in own:
            continue
        for name in [T.get("name"), *(T.get("also") or [])]:
            if not name:
                continue
            part, stem = split(name)
            sib = by_stem.get(stem) or []
            plain = o.key(name) in exact
            if plain:
                sib = [] if part else [x for x in sib if x[0] and (x[0], stem) not in on_map]
            if not sib or not part and all(p == "" for p, _, _ in sib) or any(p == part for p, _, _ in sib):
                continue
            kind = "D" if plain else "A" if len({p for p, _, _ in sib}) > 1 else "B" if sib[0][0] == "" else "C"
            shown = T.get("c", 0) if colour and T.get("c") is not None else T["d"]
            hard = max(v for _, _, v in sib)
            level = o.COLOUR_LEVEL[hard] if colour else hard
            if plain and level <= T["d"] and hard <= shown:
                continue                # not harder than the line: nothing hidden in it
            hit = find(name)
            out.append((kind, shown < hard if colour and T.get("c") is not None else T["d"] < level, name, T["osm"], T["len"],
                        correct_live.sign(check_easier.rank(T) if T.get("c") is not None else (T["d"], None, bool(T.get("bb")))),
                        "rated by the name match" if hit else "not rated from the list by name",
                        ", ".join(f"{n}: {(o.COLOURS if colour else o.NAMES)[v]}" for _, n, v in sib)))
    return sorted(out, key=lambda r: (not r[1], r[0], r[2]))


def main(argv):
    live, everything = "--live" in argv, "--all" in argv
    ids = [a for a in argv if not a.startswith("--")] or sorted(f[:-5] for f in os.listdir(f"{HERE}/../official") if re.fullmatch(r"[^.]+\.json", f))
    total, easier, missing = 0, 0, []
    for rid in ids:
        off = o.load(rid)
        if not off or not isinstance(off.get("runs"), dict):
            print(f"{rid}: no ratings file with a run list")
            continue
        p = f"{HERE}/../../public/data/{rid}/resort.json"
        try:
            R = check_easier.fetch(check_easier.LIVE, rid) if live else json.load(open(p))
        except OSError:
            missing.append(rid)
            continue
        rows = look(R, off)
        total, easier = total + len(rows), easier + sum(r[1] for r in rows)
        rows = [r for r in rows if everything or r[1] or r[0] == "B"]
        if rows:
            print(f"## {rid}")
            for kind, low, name, osm, length, sign, how, sib in rows:
                print(f"  {kind} {'EASIER ' if low else ''}{name} ({osm}, {length} m): shown {sign}, {how}; list: {sib}")
    print(f"{total} runs on {len(ids) - len(missing)} mountains, {easier} shown easier than another part")
    if missing:
        print(f"NOT LOOKED AT, no map here: {len(missing)}: {' '.join(missing[:20])}{' ...' if len(missing) > 20 else ''}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
