#!/usr/bin/env python3
"""Lists chairlifts that are probably shown too slow (#841): 4 or more seats, longer than 900 m, 2.6 m/s or slower, and with no ride time or detachable mark from the resort in tools/resorts/<id>.json. A long quad can really be slow: the
list says where to look, never what is true. A chair of any size that the map itself marks detachable and still shows slow is listed
too: that map only has to be built or corrected again. Hidden lifts are left out. Most visited mountains first (the order in tools/bulk/hand-check-priority.md),
then the biggest.

    python3 tools/slow_chairs.py [--maps <folder of <id>/resort.json>] [--write]     # --write: tools/bulk/slow-chairs.md
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEATS, LENGTH, SPEED = 4, 900, 2.6


def slow_chairs(resort, config):
    """The lifts of one built map to look at."""
    out = []
    for l in resort["lifts"]:
        tags = config.get("way_tags", {}).get(str(l.get("osm")), {})
        if (l["kind"] == "chair" and not l.get("hide") and l["dur"] > 0 and l["len"] / l["dur"] <= SPEED
                and (l.get("detach") or (l.get("seats") or 0) >= SEATS and l["len"] > LENGTH)
                and "aerialway:duration" not in tags and tags.get("aerialway:detachable") != "yes"):
            out.append(l)
    return out


def famous(text):
    """Mountain id -> place in the table "The order" of hand-check-priority.md."""
    part = re.search(r"^## The order.*?(?=^## |\Z)", text, re.S | re.M)
    rows = re.findall(r"^\| (\d+) \| [^|]*\(`([^`]+)`\)", part[0], re.M) if part else []
    return {rid: int(n) for n, rid in rows}


def main(args):
    maps = args[args.index("--maps") + 1] if "--maps" in args else f"{ROOT}/public/data"
    order = famous(open(f"{ROOT}/tools/bulk/hand-check-priority.md").read())
    rows, looked = [], 0
    for r in json.load(open(f"{ROOT}/public/data/index.json")):
        path, cfg = f"{maps}/{r['id']}/resort.json", f"{ROOT}/tools/resorts/{r['id']}.json"
        if not os.path.exists(path):
            continue
        looked += 1
        found = slow_chairs(json.load(open(path)), json.load(open(cfg)) if os.path.exists(cfg) else {})
        if found:
            here = r["region"].split(", ")[-1] in ("USA", "Canada")
            rows.append((not here, order.get(r["id"], 999), -(r["trails"] + 3 * r["lifts"]), r, found))
    rows.sort(key=lambda x: x[:3])
    lines = [f"{looked} maps looked at, {len(rows)} with {sum(len(x[4]) for x in rows)} chairs to look at."]
    for away, title in ((False, "USA and Canada"), (True, "Everywhere else")):
        lines += ["", f"## {title}", "", "| Mountain | Chair | Way | Seats | Length | Shown |", "| --- | --- | --- | --- | --- | --- |"]
        lines += [f"| {r['name']} (`{r['id']}`) | {l['name']} | {l.get('osm')} | {l.get('seats') or '?'} | {l['len']} m | "
                  f"{l['dur'] / 60:.1f} min, {l['len'] / l['dur']:.1f} m/s{', marked detachable' if l.get('detach') else ''} |" for a, _, _, r, found in rows if a == away for l in found]
    if "--write" in args:
        head = "# Chairlifts that are probably shown too slow (#841)\n\nMade by `python3 tools/slow_chairs.py --write`: do not edit by hand. " \
               "A chair leaves the list when its ride time, or the word detachable, stands in the mountain's config with its source.\n\n"
        with open(f"{ROOT}/tools/bulk/slow-chairs.md", "w") as f:
            f.write(head + "\n".join(lines) + "\n")
        print(lines[0])
    else:
        print("\n".join(lines))


if __name__ == "__main__":
    main(sys.argv[1:])
