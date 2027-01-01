"""Easy runs whose top is only reached from the lifts over a short piece of a harder run.

On many resort maps the easy run begins at the lift and it is our line that gives its first metres to the harder run beside it.
Directions then never send an easy skier down the whole run. This only lists the places: whether the piece is really the easier
run has to be read from the resort's own map ("An easy run that begins on a harder one" in docs/TRAIL_RATINGS.md).

  python3 tools/harder_way_in.py <id> ...      maps in public/data, pulled before with tools/maps_r2.mjs
"""
import heapq
import json
import os
import sys

MOST_HARDER = 300      # metres of harder ground before the easy run: longer is a run of its own
LEAST_RUN = 300        # metres: shorter easy runs are left out
LEAST_SHUT_OFF = 80    # metres at the top of the easy run that no easy way reaches
LEVELS = (0, 1)        # the two easiest levels (resort.json "d")


def find(resort):
    """[{osm, name, level, len, harder, shut_off, pieces: [{osm, name, level, len}]}] for one resort.json."""
    trails = {t["id"]: t for t in resort["trails"]}
    shown = lambda e: e["k"] != "p" or not trails[e["r"]].get("hide")
    edges = [e for e in resort["graph"]["edges"] if shown(e)]
    ways = {}
    for e in edges:
        if e["k"] == "l":
            continue
        ways.setdefault(e["a"], []).append((e["b"], e))
        if e.get("bi") or e["k"] == "w":
            ways.setdefault(e["b"], []).append((e["a"], e))
    lift_tops = {e["b"] for e in edges if e["k"] == "l"}
    found = []
    for level in LEVELS:
        harder = lambda e: e["k"] == "p" and trails[e["r"]]["d"] > level
        # fewest metres of harder run from any lift top to every place
        far, came = {n: 0 for n in lift_tops}, {}
        queue = [(0, n) for n in lift_tops]
        heapq.heapify(queue)
        while queue:
            d, n = heapq.heappop(queue)
            if d > far[n]:
                continue
            for m, e in ways.get(n, []):
                nd = d + (e["len"] if harder(e) else 0)
                if nd < far.get(m, float("inf")):
                    far[m], came[m] = nd, (n, e)
                    heapq.heappush(queue, (nd, m))
        for t in resort["trails"]:
            if t.get("hide") or t["d"] != level or t["len"] < LEAST_RUN:
                continue
            own = [e for e in edges if e["k"] == "p" and e["r"] == t["id"]]
            if not own or not 0 < far.get(own[0]["a"], 0) <= MOST_HARDER:
                continue
            shut = 0
            for e in own:
                if far.get(e["a"]) == 0:
                    break
                shut += e["len"]
            if shut < LEAST_SHUT_OFF:
                continue
            pieces, n = [], own[0]["a"]
            while n in came:
                n, e = came[n]
                if harder(e):
                    r = trails[e["r"]]
                    pieces.insert(0, {"osm": r["osm"], "name": r.get("name"), "level": r["d"], "len": round(e["len"])})
            found.append({"osm": t["osm"], "name": t.get("name"), "level": level, "len": t["len"],
                          "harder": round(far[own[0]["a"]]), "shut_off": round(shut), "pieces": pieces})
    return found


def main(ids):
    total = 0
    for i in ids:
        path = f"public/data/{i}/resort.json"
        if not os.path.exists(path):
            print(f"{i}: map not here (node tools/maps_r2.mjs pull {i})")
            continue
        with open(path, encoding="utf-8") as f:
            found = find(json.load(f))
        total += len(found)
        for r in found:
            over = ", ".join(f"{p['name'] or 'no name'} {p['osm']} (level {p['level']}, {p['len']} m)" for p in r["pieces"])
            print(f"{i}: {r['name'] or 'no name'} {r['osm']} (level {r['level']}, {r['len']} m): "
                  f"first {r['shut_off']} m only over {r['harder']} m of {over}")
    print(f"{total} places")


if __name__ == "__main__":
    main(sys.argv[1:])
