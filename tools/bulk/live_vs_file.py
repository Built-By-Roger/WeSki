"""Runs whose level on the map is not the level in their own ratings file.

    python3 tools/bulk/live_vs_file.py                  every map on disk (public/data)
    python3 tools/bulk/live_vs_file.py --maps DIR       maps in another folder (<id>/resort.json, or <id>.json)
    python3 tools/bulk/live_vs_file.py <id> ...         these mountains

A ratings file is often newer than the map: what was read after the last build waits in the file until a corrected copy
or a rebuild. Three lists, the dangerous one first:

  EASIER   the map shows a run easier than the file: correct the live map at once
  harder   the map shows a run harder than the file. Often on purpose; the words after it say what the file has:
             change   a "changes" entry gives this level for this run: ready for a corrected copy
             held     keep_live, way_levels or unconfirmed hold it
             noted    the file names the run somewhere else, read it
             -        nothing written
  unlisted the map says "not on the resort's list" of a run the file finds by name or number, at the same level

The level comes the way a build takes it: way_ratings, else the name, else the number. The exit code is 1 when a run is
EASIER. Only the maps on disk are read, so pull today's live maps first.
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from official_ratings import by_number, load, lookup

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def reason(off, way, level):
    for c in off.get("changes") or []:
        if isinstance(c, dict) and str(c.get("way")) == way and c.get("to") == level:
            return "change"
    if any(way in (off.get(k) or {}) for k in ("keep_live", "way_levels", "unconfirmed")):
        return "held"
    rest = {k: v for k, v in off.items() if k not in ("runs", "numbers", "way_ratings")}
    return "noted" if re.search(rf"(?<!\d){way}(?!\d)", json.dumps(rest, ensure_ascii=False)) else "-"


def compare(trails, off):
    """[(list, way, name, number, on the map, in the file, metres, reason)] of one mountain."""
    find, colour = lookup(off), off.get("scheme") == "colour"
    own, unsure, out = off.get("way_ratings") or {}, off.get("unconfirmed") or {}, []
    for t in trails:
        if t.get("hide"):
            continue
        way, name = str(t.get("osm")), t.get("name") or ""
        hit = (own[way],) if isinstance(own.get(way), int) else (find(name) if name else None) or by_number(off, name, t.get("ref"))
        shown = t.get("c") if colour else t.get("d")
        if not hit or not isinstance(hit[0], int) or shown is None:
            continue
        row = (way, name, str(t.get("ref") or ""), shown, hit[0], t.get("len") or 0)
        if shown < hit[0]:
            out.append(("EASIER", *row, reason(off, way, hit[0])))
        elif shown > hit[0]:
            out.append(("harder", *row, reason(off, way, hit[0])))
        elif t.get("unl") and not t.get("u") and way not in unsure:
            out.append(("unlisted", *row, "-"))
    return out


def main(args):
    folder = os.path.join(ROOT, "public", "data")
    if args[:1] == ["--maps"]:
        folder, args = args[1], args[2:]
    rows, n = [], 0
    for p in sorted(glob.glob(os.path.join(ROOT, "tools", "official", "*.json"))):
        rid = os.path.basename(p)[:-5]
        if "." in rid or (args and rid not in args):
            continue
        m = next((q for q in (os.path.join(folder, rid, "resort.json"), os.path.join(folder, rid + ".json")) if os.path.exists(q)), None)
        if not m:
            continue
        n += 1
        with open(m) as f:
            rows += [(r[0], rid, *r[1:]) for r in compare(json.load(f)["trails"], load(rid))]
    for kind in ("EASIER", "harder", "unlisted"):
        part = [r for r in rows if r[0] == kind]
        print(f"\n{kind}: {len(part)} runs on {len({r[1] for r in part})} mountains")
        for _, rid, way, name, ref, shown, want, length, why in part:
            print(f"  {rid} {way} {ref} {name or '(no name)'}: {shown}" + (f" -> {want}, {why}" if shown != want else "") + f", {length} m")
    print(f"\n{n} maps read")
    return any(r[0] == "EASIER" for r in rows)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
