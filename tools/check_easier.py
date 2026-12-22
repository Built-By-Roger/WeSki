#!/usr/bin/env python3
"""Find runs shown easier than they should be: on the live maps, and on a rebuilt map before it goes live.

usage: python3 tools/check_easier.py live [<id> ...]        every live map against its ratings file
       python3 tools/check_easier.py push <id> [<id> ...]   the preview's copy of a map against the live one
             --disk                                         public/data/<id> instead of the preview's copy
             --ok <way id>                                  a run looked at by hand and found right (repeat as needed)

Reads the published maps only and changes nothing. Leaves with exit code 1 when a run is easier than its ratings file
("live") or would get easier ("push"), or when a map could not be compared.

"live" also lists the named runs the ratings file does not have, without counting them: it matches by name, so a run the
resort calls something else is compared only once somebody has looked.

"push" follows every run by its OpenStreetMap way and by position, because a rebuild renumbers the runs and OpenStreetMap
splits ways. An easier rating is allowed only when "changes" in tools/official/<id>.json has an entry for that run ("way",
or "run" when it names no way) whose "to" is the new rating; it is then printed with its source. Named runs that disappear are listed but do not stop the push.
"""
import concurrent.futures
import copy
import json
import math
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import correct_live  # noqa: E402
import official_ratings as o  # noqa: E402

LIVE, PREVIEW = "https://skiwithme.builtbyroger.app", "https://skiwithme-preview.cjmcg10.workers.dev"
STEP, NEAR = 5, 15          # metres: between two points looked at on a run, and to the line it is compared with


def below_list(R, off, cfg):
    """The shown runs of R that the ratings file rates harder, as correct_live.py lists them. R is not changed."""
    if R.get("scheme", "us") != "us":
        cfg = {**cfg, "scheme": R["scheme"]}        # a change of signs waits for the rebuild; the ratings do not
    changes, _ = correct_live.correct(copy.deepcopy(R), off, cfg)
    hidden = {T.get("osm") for T in R["trails"] if T.get("hide")}

    def harder(r):
        (d, c, bb), (d2, c2, bb2) = r["old"], r["new"]
        return d2 > d or c is not None and c2 > c or bb2 and not bb and d2 == d
    return [r for r in changes if r["resort"] is not None and r["osm"] not in hidden and harder(r)]


def not_in_list(R, off):
    """Names of the shown runs of R that the ratings file neither rates nor marks as a guess: below_list matches by name
    and cannot see a run the resort calls something else."""
    find, guess = o.lookup(off), off.get("unconfirmed") or {}
    return sorted({T["name"] for T in R["trails"] if T.get("name") and not T.get("hide") and not T.get("own")
                   and str(T.get("osm")) not in guess and not correct_live.rating_for(T, off, find)})


def points(T):
    p = list(zip(T["pts"][::2], T["pts"][1::2]))
    out = []
    for (x, y), (u, v) in zip(p, p[1:]):
        n = max(1, int(math.hypot(u - x, v - y) // STEP))
        out += [(x + (u - x) * k / n, y + (v - y) * k / n) for k in range(n)]
    return out + p[-1:]


def poly(c, a, b):
    v = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
    return sum(k * w for k, w in zip(c, v))


def same_ground(new, live):
    """A function from the new map's metres to the live map's: a rebuild with a larger box has another origin."""
    P, Q = new.get("proj"), live.get("proj")
    if P == Q:
        return lambda x, y: (x, y)

    def move(x, y):
        a, b = x - P["xm"], y - P["ym"]
        a, b = P["lon0"] + poly(P["clon"], a, b) - Q["lon0"], P["lat0"] + poly(P["clat"], a, b) - Q["lat0"]
        return poly(Q["cx"], a, b), poly(Q["cy"], a, b)
    return move


def rank(T):
    return T["d"], T.get("c") or 0, bool(T.get("bb"))


def on_grid(R, move):
    """A function that gives the shown runs of R within NEAR of a point, the closest first (to the metre), then the harder."""
    cells = {}
    for T in R["trails"]:
        if not T.get("hide"):
            for x, y in (move(*p) for p in points(T)):
                cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, T))

    def near(x, y):
        got = [(round(math.hypot(x - u, y - v)), [-n for n in rank(T)], T) for i in (-1, 0, 1) for j in (-1, 0, 1)
               for u, v, T in cells.get((x // NEAR + i, y // NEAR + j), ())]
        return [T for m, _, T in sorted((g for g in got if g[0] <= NEAR), key=lambda g: g[:2])]
    return near


def gets_easier(live, new, off, ok=()):
    """The shown runs of the live map that the new one draws easier, over a quarter of the run or more than 50 m:
    [{name, osm, old, new, why}], why being the reason that allows it, or None."""
    ways, there, here = {}, on_grid(new, same_ground(new, live)), on_grid(live, lambda x, y: (x, y))
    for T in new["trails"]:
        if not T.get("hide"):
            ways.setdefault(T.get("osm"), []).append(T)
    out = []
    for T in live["trails"]:
        if T.get("hide"):
            continue
        P, low = points(T), []
        for p in P:
            near = there(*p)
            same = [Q for Q in near if Q.get("osm") == T.get("osm")]
            if not same and T.get("osm") in ways:             # its line was moved
                same = [min(ways[T["osm"]], key=rank)]
            if not same:                                      # it is gone: is a line now here that was not before?
                before = {Q.get("osm") for Q in here(*p)}
                same = [Q for Q in near if Q.get("osm") not in before]
            if same and rank(same[0]) < rank(T):
                low.append(same[0])
        if len(low) * STEP > 50 or len(low) > len(P) / 4:
            Q = min(low, key=rank)
            out.append({"name": T.get("name"), "osm": T.get("osm"), "len": T["len"], "old": rank(T), "new": rank(Q),
                        "why": "looked at by hand" if str(T.get("osm")) in ok else reason(T, Q, off)})
    return out


def gone(live, new):
    """Names of the runs shown on the live map and no longer on the new one."""
    a, b = ({T["name"] for T in R["trails"] if T.get("name") and not T.get("hide")} for R in (live, new))
    return sorted(a - b)


def reason(T, Q, off):
    for c in (off or {}).get("changes") or []:
        mine = str(T.get("osm")) in str(c["way"]).replace(",", " ").split() if c.get("way") else \
            c.get("run") and c["run"] in (T.get("name"), Q.get("name"))
        if mine and c.get("to") == (Q.get("c") if off.get("scheme") == "colour" else Q["d"]) and Q.get("osm") == T.get("osm"):
            return c.get("source") or "in the ratings file"
    return None


def fetch(site, rid):
    q = urllib.request.Request(f"{site}/data/{rid}/resort.json", headers={"User-Agent": "weski-build"})
    with urllib.request.urlopen(q, timeout=60) as r:
        return json.load(r)


def config(rid):
    with open(f"{HERE}/resorts/{rid}.json") as f:
        return json.load(f)


def sign(r):
    d, c, bb = r
    return correct_live.sign((d, c or None, bb))


def one(mode, rid, disk, ok):
    """(lines to print, number of runs that stop the push)"""
    note = []
    try:
        R = fetch(LIVE, rid)
        if mode == "live":
            off = o.load(rid)
            hits = [(h, "looked at by hand" if str(h["osm"]) in ok else None) for h in below_list(R, off, config(rid))]
            if hits and not (R["sources"].get("ratings") or "").startswith(off["source"]):
                note = [f"{rid}: the live map was checked against another list than this copy of its ratings file: "
                        "merge main first, or look for a newer file on another branch"]
            names = not_in_list(R, off)
            if names:
                note.append(f"{rid}: not in the ratings file (not counted), look for another name: {', '.join(names)}")
        else:
            if disk:
                with open(f"{HERE}/../public/data/{rid}/resort.json") as f:
                    N = json.load(f)
            else:
                N = fetch(PREVIEW, rid)
            lost = gone(R, N)
            note = [f"{rid}: no longer on the map (not counted): {', '.join(lost)}"] if lost else []
            hits = [(h, h["why"]) for h in gets_easier(R, N, o.load(rid), ok)]
    except (Exception, SystemExit) as e:                # one map that cannot be read must not hide the others
        return [f"{rid}: NOT COMPARED: {e}"], 1
    out = []
    for h, why in hits:
        out.append(f"{rid}: {h['name'] or 'unnamed'} ({h['osm']}): {sign(h['old'])} -> {sign(h['new'])}"
                   + ("" if mode == "live" else f", {h['len']} m") + (f"  allowed: {why[:140]}" if why else ""))
    return out + note, sum(not why for _, why in hits)


def main(argv):
    ok, ids, disk = [], [], False
    mode, rest = (argv or [""])[0], iter(argv[1:])
    for a in rest:
        if a == "--ok":
            ok.append(next(rest, ""))
        elif a == "--disk":
            disk = True
        else:
            ids.append(a)
    if mode not in ("live", "push") or any(a.startswith("-") for a in ids) or mode == "push" and not ids:
        sys.exit(__doc__)
    if not ids:
        with open(f"{HERE}/../public/data/index.json") as f:
            ids = [e["id"] for e in json.load(f) if os.path.exists(f"{HERE}/official/{e['id']}.json")]
    bad = 0
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        for lines, n in pool.map(lambda rid: one(mode, rid, disk, ok), ids):
            bad += n
            for line in lines:
                print(line)
    what = "easier than the ratings file, or not compared" if mode == "live" else "would get easier without a reason, or not compared"
    print(f"{len(ids)} maps read: {bad} {what}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
