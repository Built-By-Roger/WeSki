#!/usr/bin/env python3
"""Find runs shown easier than they should be: on the live maps, and on a rebuilt map before it goes live.

usage: python3 tools/check_easier.py live [<id> ...]        every live map against its ratings file
       python3 tools/check_easier.py push <id> [<id> ...]   the preview's copy of a map against the live one
       python3 tools/check_easier.py names [<id> ...]       the names "live" lists, only where the run looks too easy
             --disk                                         public/data/<id> instead of the preview's copy
             --ok <way id>                                  a run looked at by hand and found right (repeat as needed)

Reads the published maps only and changes nothing. Leaves with exit code 1 when a run is easier than its ratings file
("live") or would get easier ("push"), or when a map could not be compared.

"live" also lists the named runs the ratings file does not have, without counting them: it matches by name, so a run the
resort calls something else is compared only once somebody has looked.

"names" goes through those names and lists the runs shown easier than the most similar name in the same file, or than its
run of the same number. Nothing is counted: look at both runs first, position included. The same run goes under
"map_names" in the ratings file, another run with a like name under "not_same".

"push" also stops a map where a run's piste colour and its level do not belong together (a run drawn black that
directions treat as red). It follows every run by its OpenStreetMap way and by position, because a rebuild renumbers the runs and OpenStreetMap
splits ways. An easier rating is allowed only when "changes" in tools/official/<id>.json has an entry for that run ("way",
or "run" when it names no way) whose "to" is the new rating; it is then printed with its source. A piece cut off a run has
a way number of its own ("now way ..."): the entry, or --ok, must name that number. Named runs that disappear are listed but do not stop the push.
"""
import concurrent.futures
import copy
import json
import math
import os
import re
import sys
import unicodedata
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


FILLER = set("the a an le la les l de du des d di del della dello degli il lo gli i el los las die der das den zum zur of to "
             "and und et y e piste pista pist run trail slope upper lower middle top bottom ober unter obere untere "
             "superieur superieure inferieur inferieure haut bas skiroute abfahrt nedre ovre".split())


def bare_names(name):
    """What is left of a name to compare: no accents, brackets, numbers, articles, Upper or Lower. Text in brackets
    counts as a name of its own: 'Racecourse (Snake Creek Access)' gives 'racecourse' and 'snakecreekaccess'."""
    s = unicodedata.normalize("NFKD", unicodedata.normalize("NFKC", name).casefold())
    s = unicodedata.normalize("NFC", "".join(ch for ch in s if not unicodedata.combining(ch)))
    parts = [re.sub(r"[(\[].*?[)\]]", " ", s)] + re.findall(r"[(\[](.*?)[)\]]", s)
    out = {"".join(w for w in re.split(r"[\W\d_]+", part) if w and w not in FILLER) for part in parts}
    return out - {""}


def letters_apart(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


def apart(a, b):
    """Letters between two names, None when they are not alike: one letter from four on, two from seven on."""
    best = min((letters_apart(x, y) + (0 if min(len(x), len(y)) >= 7 else 1) * (x != y), x, y)
               for x in bare_names(a) or {""} for y in bare_names(b) or {""})
    n = min(len(best[1]), len(best[2]))
    return best[0] if n and (best[0] == 0 or n >= 4 and best[0] <= 2) else None


def piste_number(name, ref=None):
    """The piste number of a run: its ref, or the number its name starts with, as in '(12) Comasnè' and 'Piste 12'."""
    m = re.match(r"\W*(?:(?:piste|pista|skiroute|route|slope|run|trail|no|nr)\W+)?0*(\d+[a-z]?)\b", (ref or name or "").lower())
    return m and m.group(1)


def easier_than_alike(R, off):
    """The names of not_in_list that are shown easier than the most similar name of the ratings file, or than its run of
    the same number: [{name, osm, old, listed, value}]. Only a list to look at: names alike may be two runs."""
    colour = off.get("scheme") == "colour"
    listed = {**{n: v for n, v in (off.get("numbers") or {}).items()}, **off["runs"]}
    skip, runs = {o.key(n) for n in off.get("not_same", [])}, {}
    for T in R["trails"]:
        if T.get("name") and not T.get("hide") and str(T.get("osm")) not in (off.get("unconfirmed") or {}):
            runs.setdefault(T["name"], []).append(T)

    def harder(T, v):
        return (o.COLOUR_LEVEL[v], v) > (T["d"], T.get("c", v)) if colour else v > T["d"]
    out = []
    for name in not_in_list(R, off):
        if o.key(name) in skip:
            continue
        digits, refs = re.findall(r"\d+", name), {piste_number(name, T.get("ref")) for T in runs[name]} - {None}
        close = [(apart(name, n), re.findall(r"\d+", n) != digits, -v, n) for n, v in listed.items()]
        close = [m for m in close if m[0] is not None]
        same = [(-v, n) for n, v in listed.items() if piste_number(n) in refs]
        for v, n in [min(close)[2:]] if close else sorted(same)[:1]:
            low = [T for T in runs[name] if harder(T, -v)]
            if low:
                out.append({"name": name, "osm": [T["osm"] for T in low], "old": rank(min(low, key=rank)), "listed": n, "value": -v})
    return out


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
    [{name, osm, old, new, now, why}], now being the way drawn there on the new map and why the reason that allows it, or None."""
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
            seen = [Q for Q in near if Q.get("osm") == T.get("osm")][:1]
            if not seen:                                      # is a line now here that was not before? A piece cut off
                before = {Q.get("osm") for Q in here(*p)}     # the run has a number of its own
                seen = [Q for Q in near if Q.get("osm") not in before][:1]
                if T.get("osm") in ways:                      # or its line was moved
                    seen.append(min(ways[T["osm"]], key=rank))
            seen = [Q for Q in seen if rank(Q) < rank(T)]
            if seen:
                low.append(min(seen, key=rank))

        def why(Q):
            mine = {str(Q.get("osm"))} | (set() if T.get("osm") in ways else {str(T.get("osm"))})
            return "looked at by hand" if mine & set(ok) else reason(T, Q, off)
        for part in ([Q for Q in low if not why(Q)], low):    # a reason for one part of a run does not cover the others
            if len(part) * STEP > 50 or len(part) > len(P) / 4:
                Q = min(part, key=rank)
                out.append({"name": T.get("name"), "osm": T.get("osm"), "len": T["len"], "old": rank(T), "new": rank(Q),
                            "now": Q.get("osm"), "why": why(Q)})
                break
    return out


def signs_apart(R):
    """The shown runs whose piste colour and level do not belong together: [(name, osm, d, c)]. The screen draws the
    colour and directions use the level, so such a run looks harder or easier than it is treated. A black run may keep the
    expert level (docs/TRAIL_RATINGS.md, #650 and #651). Maps with North American signs have no colour of their own."""
    if R.get("scheme", "us") == "us":
        return []
    return [(T.get("name"), T.get("osm"), T["d"], T["c"]) for T in R["trails"] if not T.get("hide") and T.get("c") is not None
            and T["d"] != o.COLOUR_LEVEL[T["c"]] and (T["d"], T["c"]) != (3, 3)]


def gone(live, new):
    """Names of the runs shown on the live map and no longer on the new one."""
    a, b = ({T["name"] for T in R["trails"] if T.get("name") and not T.get("hide")} for R in (live, new))
    return sorted(a - b)


def reason(T, Q, off):
    for c in (off or {}).get("changes") or []:
        if not isinstance(c, dict):         # a plain sentence allows nothing
            continue
        mine = str(Q.get("osm")) in str(c["way"]).replace(",", " ").split() if c.get("way") else \
            c.get("run") and c["run"] in (T.get("name"), Q.get("name")) and Q.get("osm") == T.get("osm")
        if mine and c.get("to") == (Q.get("c") if off.get("scheme") == "colour" else Q["d"]):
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
    note, apart_ = [], []
    try:
        R = fetch(LIVE, rid)
        if mode == "names":
            off, hits = o.load(rid), []
            words = o.COLOURS if off.get("scheme") == "colour" else o.NAMES
            note = [f"{rid}: {h['name']} ({', '.join(map(str, h['osm']))}): {sign(h['old'])}, but the list has "
                    f"{h['listed']}: {words[h['value']]}" for h in easier_than_alike(R, off)]
        elif mode == "live":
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
            apart_ = [f"{rid}: {name or 'unnamed'} ({osm}): drawn {o.COLOURS[c]}, but directions treat it as level {d} of 0 to 3"
                      for name, osm, d, c in signs_apart(N)]
            lost = gone(R, N)
            note = [f"{rid}: no longer on the map (not counted): {', '.join(lost)}"] if lost else []
            hits = [(h, h["why"]) for h in gets_easier(R, N, o.load(rid), ok)]
    except (Exception, SystemExit) as e:                # one map that cannot be read must not hide the others
        return [f"{rid}: NOT COMPARED: {e}"], 1
    out = []
    for h, why in hits:
        out.append(f"{rid}: {h['name'] or 'unnamed'} ({h['osm']}): {sign(h['old'])} -> {sign(h['new'])}"
                   + ("" if mode == "live" else f", {h['len']} m")
                   + (f", now way {h['now']}" if h.get("now", h["osm"]) != h["osm"] else "") + (f"  allowed: {why[:140]}" if why else ""))
    return out + apart_ + note, sum(not why for _, why in hits) + len(apart_)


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
    if mode not in ("live", "names", "push") or any(a.startswith("-") for a in ids) or mode == "push" and not ids:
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
    what = "not compared" if mode == "names" else "easier than the ratings file, or not compared" if mode == "live" else "would get easier without a reason, sign and level apart, or not compared"
    print(f"{len(ids)} maps read: {bad} {what}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
