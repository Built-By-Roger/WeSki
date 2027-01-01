#!/usr/bin/env python3
"""Independent evidence that each run on a map physically exists.

  evidence.py <id> [--photo <align json>]                 writes tools/evidence/<id>.json
  evidence.py <id> --heat-only                            only refreshes the app's ski counts in that file

The resort's own trail list says what is official, but resorts leave real runs off their maps (tree runs, short
links, new runs). This gathers evidence that does not come from the resort or from OpenStreetMap's run lines:

  gps    public GPS traces people uploaded to OpenStreetMap (ODbL): for each run, how many separate traces follow it
         for at least 40% of its length within 20 m. SWITCHED OFF (#661): only OpenStreetMap's editing server has them,
         and its rules do not allow tools that only read. The counts stored before are kept; none are added.
  photo  the aerial-photo check (tools/align_trails.py --json): share of the run where a cut strip of open
         ground was found in the forest (only meaningful below the treeline; 0 in open bowls and glades).
  ski    the app's own anonymous ski counts (GET /api/heat/<id> on the live server, from skiers who switched on
         "Help improve the maps"): ski days on each run, and 20 m squares skied off every mapped run. The server
         publishes a run or square only once 5 different ski days reached it, so this is empty at first.
         Groups of three or more touching squares are printed as possible missing runs, with the nearest shown
         run and an OpenStreetMap link.

tools/evidence/<id>.json: "runs" maps osm way id -> {"gps": traces, "cover": best share followed, "photo": share or
null, "ski": ski days from the app (0 when none published)}; "ski" holds {"days", "k", "off": [groups off the runs]}.
tools/verify_exists.py reads it: a run the resort does not list is marked "seen" when two or more traces follow it
or the photo shows its strip, so the app can say how it was confirmed.
"""
import json, os, sys, argparse
from reports import fetch_json, SERVER
from skiheat import clean_heat, clusters, describe_clusters, empty_heat, run_counts

ap = argparse.ArgumentParser()
ap.add_argument("rid")
ap.add_argument("--photo", default=None, help="results of align_trails.py --json for this resort")
ap.add_argument("--heat-only", action="store_true", help="keep the GPS and photo results, refresh only the ski counts")
ap.add_argument("--server", default=SERVER, help="where to read /api/heat/<id> (default: the live app)")
A = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = json.load(open(f"{ROOT}/public/data/{A.rid}/resort.json"))


def heat_for(rid):
    """The app's published ski counts, or empty ones when the server has none or cannot be reached."""
    try:
        server = A.server.rstrip('/')
        raw = fetch_json(f"{server}/api/heat/{rid}")
        stamped = isinstance(raw, dict) and raw.get("builds")
        return clean_heat(raw, fetch_json(f"{server}/data/{rid}/resort.json").get("build") if stamped else None)
    except RuntimeError as e:
        print(f"  ski counts: {e}; carrying on without them", file=sys.stderr)
        return empty_heat()


OUT_FILE = f"{ROOT}/tools/evidence/{A.rid}.json"
try:
    old = json.load(open(OUT_FILE))
except FileNotFoundError:
    if A.heat_only:
        sys.exit(f"{OUT_FILE} not found: run evidence.py {A.rid} once without --heat-only")
    old = {}
except ValueError:
    sys.exit(f"{OUT_FILE} cannot be read: restore it from git first (its GPS results cannot be downloaded again)")
ntr, out = old.get("traces", 0), old.get("runs", {})
if not A.heat_only:
    print("GPS traces are switched off (they exist only on OpenStreetMap's editing server, which is not for read-only "
          "tools): the stored counts are kept, a run without one shows 0", file=sys.stderr)
    photo = {}
    if A.photo and os.path.exists(A.photo):
        for row in json.load(open(A.photo)):
            if row.get("osm"):
                photo[str(row["osm"])] = round(row.get("evidence") or 0, 2) if row.get("good") or row.get("evidence") else 0.0
    for k in (str(t["osm"]) for t in R["trails"] if t.get("osm") is not None):
        out.setdefault(k, {"gps": 0, "cover": 0, "photo": None})
        out[k]["photo"] = photo.get(k, out[k].get("photo"))

heat = heat_for(A.rid)
ski = run_counts(heat, R)
for k, v in out.items():
    v["ski"] = ski.get(k, 0)
off = describe_clusters(clusters(heat["cells"], heat["cell"]), R)
os.makedirs(f"{ROOT}/tools/evidence", exist_ok=True)
json.dump({"traces": ntr, "runs": out, "ski": {"days": heat["days"], "k": heat["k"], "off": off}}, open(OUT_FILE, "w"),
          separators=(",", ":"))
seen = sum(1 for v in out.values() if v["gps"] >= 2)
print(f"{A.rid}: {ntr} public traces; {seen} of {len(out)} runs followed by two or more")
print(f"  app ski counts: {heat['days']} ski days received; {sum(1 for v in out.values() if v['ski'])} runs and "
      f"{len(heat['cells'])} squares off the runs published (at least {heat['k']} ski days each)")
names = {str(t["osm"]): t.get("name") or "(no name)" for t in R["trails"] if t.get("osm") is not None}
rows = sorted(((k, v) for k, v in out.items() if v["ski"] or v["gps"]), key=lambda kv: (-kv[1]["ski"], -kv[1]["gps"]))
if rows:
    print(f"  {'run':34} {'osm way':>11} {'GPS traces':>10} {'ski days':>8}")
    for k, v in rows[:40]:
        print(f"  {names.get(k, '?')[:34]:34} {k:>11} {v['gps']:>10} {v['ski']:>8}")
    if len(rows) > 40:
        print(f"  ... {len(rows) - 40} more in {OUT_FILE}")
if off:
    print("  skied off the shown runs (possible missing runs):")
    for g in off:
        print(f"    {g['cells']:>4} squares, up to {g['days']} ski days, {g['near_m']} m from {g['near']}: {g['link']}")
