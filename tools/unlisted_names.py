#!/usr/bin/env python3
"""Named runs we show that the resort's own file does not mention, the most dangerous first (#736).

usage: python3 tools/unlisted_names.py [--maps=<dir>] [--table=<n>] [--json=<file>] [<id> ...]
       python3 tools/unlisted_names.py [--maps=<dir>] --without=<way>[,<way>] <id>     what hiding these runs would cut off

Counts run names over every mountain with a complete ratings file (tools/official/<id>.json, "partial" files left out)
whose map is in the folder (<id>/resort.json, default public/data). What the ratings file and the config hide or rename
counts, even when the map was built before. A name is mentioned when the list covers it (by name or number), or when the
file names it or its way anywhere, in a note too.

A candidate is not a mistake: links and other spellings are normal. How to settle one: tools/bulk/unlisted-runs-2.md.

Order: 1 runs whose foot leads to no lift, 2 runs whose foot is over FAR metres from a lift, 3 the rest; in each the
hardest level first, then the longest. "Leads to a lift" is judged from the drawn lines alone: the routing graph of a live map
is for pass holders, so walks and roads are not seen. It says where to look; it is not the app's router.
"""
import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import official_ratings as o  # noqa: E402

JOIN, STATION, FAR, STEP = 30, 100, 800, 15      # metres: run to run, run to lift station, "far", between two points


def named_now(T, cfg):
    """The run's name after today's config, which may be newer than the map."""
    name = (cfg.get("way_names") or {}).get(str(T.get("osm")), T.get("name"))
    return (cfg.get("rename") or {}).get(name, name)


def hidden(T, name, off, cfg):
    way = str(T.get("osm"))
    if way in (cfg.get("studio_show_ways") or {}):
        return False
    hide = off.get("hide") or {}
    return bool(T.get("hide") or name in hide or f"way {way}" in hide
                or any(way in (cfg.get(k) or {}) for k in ("drop_ways", "studio_hide_ways")))


def mentioned(T, name, off, text):
    """Whether the resort's file says anything about the run."""
    if o.lookup(off)(name) or o.by_number(off, name, T.get("ref")) or re.search(rf"(?<!\d){T.get('osm')}(?!\d)", text):
        return True
    n = o.fold(name).strip()
    return len(re.sub(r"[\W_]", "", n)) >= 3 and bool(re.search(rf"(?<!\w){re.escape(n)}(?!\w)", text) if n.isascii() else n in text)


def dense(pts):
    P = list(zip(pts[::2], pts[1::2]))
    out = P[:1]
    for a, b in zip(P, P[1:]):
        k = max(1, math.ceil(math.dist(a, b) / STEP))
        out += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
    return out


def stations(L):
    """[(foot, top)] of a lift, both ways when it carries skiers down too."""
    a, b = tuple(L["pts"][:2]), tuple(L["pts"][-2:])
    return [(a, b), (b, a)] if L.get("both") else [(a, b)]


class Ways:
    """Where a skier gets on the drawn lines: down a run, across to one within JOIN metres, up a lift within STATION."""

    def __init__(self, runs, lifts):
        self.at, self.span, self.go, cells = [], {}, [], {}
        for T in runs:
            P = dense(T["pts"])
            n = len(self.at)
            self.span[T["id"]] = (n, n + len(P) - 1)
            self.at += [(p, T["id"], T["d"]) for p in P]
            self.go += [[i + 1] if i < n + len(P) - 1 else [] for i in range(n, n + len(P))]
        for i, (p, _, _) in enumerate(self.at):
            cells.setdefault((int(p[0] // STATION), int(p[1] // STATION)), []).append(i)

        def near(p, r):
            """The nearest point of every run within r metres."""
            best, cx, cy = {}, int(p[0] // STATION), int(p[1] // STATION)
            for x in (cx - 1, cx, cx + 1):
                for y in (cy - 1, cy, cy + 1):
                    for j in cells.get((x, y), ()):
                        q, run, _ = self.at[j]
                        d = math.dist(p, q)
                        if d <= r and d < best.get(run, (r + 1,))[0]:
                            best[run] = (d, j)
            return {run: j for run, (_, j) in best.items()}
        for i, (p, run, _) in enumerate(self.at):
            self.go[i] += [j for other, j in near(p, JOIN).items() if other != run]
        self.feet, self.tops = [], []
        for L in lifts:
            for foot, top in stations(L):
                f, t = len(self.go), len(self.go) + 1
                self.go += [[t], list(near(top, STATION).values())]
                self.at += [(foot, None, 0), (top, None, 0)]
                for j in near(foot, STATION).values():
                    self.go[j].append(f)
                self.feet.append(f)
                self.tops.append(t)
        for t in self.tops:     # straight on to the next lift at the same station
            self.go[t] += [f for f in self.feet if math.dist(self.at[t][0], self.at[f][0]) <= STATION]

    def reach(self, start, level=3, back=False):
        """Every point a skier of this level gets to from the start, or, back, from which one gets to it."""
        go = self.go
        if back:
            go = [[] for _ in self.go]
            for a, out in enumerate(self.go):
                for b in out:
                    go[b].append(a)
        seen = {s for s in start if self.at[s][2] <= level}
        todo = list(seen)
        while todo:
            for b in go[todo.pop()]:
                if b not in seen and self.at[b][2] <= level:
                    seen.add(b)
                    todo.append(b)
        return seen


def look(R, off, cfg):
    """The candidates of one mountain, one row per name: the worst piece decides the place in the order."""
    text = o.fold(json.dumps({k: v for k, v in off.items() if k != "runs"}, ensure_ascii=False))
    shown = [(T, n) for T in R["trails"] for n in [named_now(T, cfg)] if not hidden(T, n, off, cfg)]
    cand = [(T, n) for T, n in shown if n and not mentioned(T, n, off, text)]
    if not cand:
        return []
    lifts = [L for L in R["lifts"] if not L.get("hide") and L["name"] not in (off.get("hide") or {})]
    W = Ways([T for T, _ in shown], lifts)
    home, ends = W.reach(W.feet, back=True), [p for L in lifts for p in (L["pts"][:2], L["pts"][-2:])]
    out = {}
    for T, n in cand:
        far = min((math.dist(T["pts"][-2:], p) for p in ends), default=math.inf)
        group = 1 if W.span[T["id"]][1] not in home else 2 if far > FAR else 3
        colour = o.COLOURS[T["c"]] if T.get("c") is not None else o.NAMES[T["d"]]
        row = {"id": R["id"], "name": n, "ways": [T.get("osm")], "group": group, "d": T["d"], "level": colour, "len": T["len"],
               "far": None if math.isinf(far) else round(far), "faded": bool(T.get("unof")), "freeride": T.get("z") == "free"}
        old = out.get(n)
        if old:
            worst = min(old, row, key=rank)
            row = {**worst, "ways": old["ways"] + row["ways"], "len": old["len"] + row["len"]}
        out[n] = row
    return list(out.values())


def rank(r):
    return r["group"], -r["d"], -r["len"]


def cut_off(R, off, cfg, ways):
    """What stops working when these ways are hidden: [(level, text)], at every level a skier can set. A run counts from its top."""
    runs = [T for T in R["trails"] if not hidden(T, named_now(T, cfg), off, cfg)]
    lifts = [L for L in R["lifts"] if not L.get("hide")]
    keep = [T for T in runs if str(T.get("osm")) not in ways]
    a, b, out = Ways(runs, lifts), Ways(keep, lifts), []
    names = [L["name"] or f"lift {L['id']}" for L in lifts for _ in stations(L)]
    for level in range(4):
        for i, (ta, tb) in enumerate(zip(a.tops, b.tops)):
            was, now = a.reach([ta], level), b.reach([tb], level)
            out += [(level, f"no way from the top of {names[i]} to {names[j]}")
                    for j, (fa, fb) in enumerate(zip(a.feet, b.feet)) if fa in was and fb not in now]
        for word, end, s, t, back in (("to the top of", 0, a.tops, b.tops, False), ("from the foot of", 1, a.feet, b.feet, True)):
            was, now = a.reach(s, level, back), b.reach(t, level, back)
            out += [(level, f"no way {word} {T['name'] or 'unnamed'} ({T.get('osm')})") for T in keep
                    if a.span[T["id"]][end] in was and b.span[T["id"]][end] not in now]
    return out


def read(path):
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def main(argv):
    opt = dict(a[2:].split("=", 1) for a in argv if a.startswith("--") and "=" in a)
    ids = [a for a in argv if not a.startswith("--")]
    if set(opt) - {"maps", "table", "json", "without"} or len(opt) + len(ids) != len(argv) or ("without" in opt and len(ids) != 1):
        sys.exit(__doc__)
    root = opt.get("maps", f"{HERE}/../public/data")
    rows, seen = [], 0
    for rid in ids or [m["id"] for m in read(f"{HERE}/../public/data/index.json")]:
        off, cfg, path = o.load(rid), read(f"{HERE}/resorts/{rid}.json"), f"{root}/{rid}/resort.json"
        if not off or off.get("partial") or not off.get("runs") and not off.get("numbers") or not os.path.exists(path):
            if ids:
                print(f"{rid}: no complete ratings file, or no map in {root}")
            continue
        R = read(path)
        if "without" in opt:
            ways = set(opt["without"].split(","))
            gone = ways - {str(T.get("osm")) for T in R["trails"]}
            if gone:
                sys.exit(f"{rid}: not on the map: {', '.join(sorted(gone))}")
            for level, what in cut_off(R, off, cfg, ways) or [(None, "nothing is cut off")]:
                print(what if level is None else f"{o.NAMES[level]}: {what}")
            return
        seen += 1
        rows += look(R, off, cfg)
    rows.sort(key=lambda r: (rank(r), r["id"], r["name"]))
    if "json" in opt:
        with open(opt["json"], "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=0)
    n = [sum(r["group"] == g for r in rows) for g in (1, 2, 3)]
    print(f"{len(rows)} names on {len({r['id'] for r in rows})} of {seen} mountains: {n[0]} with no way back to a lift on the drawn "
          f"lines, {n[1]} ending over {FAR} m from a lift, {n[2]} others")
    for i, r in enumerate(rows[:int(opt.get("table", 0))], 1):
        print(f"| {i} | {r['id']} | {r['name']} | {', '.join(map(str, r['ways']))} | {r['level']}{', faded' if r['faded'] else ''} | "
              f"{r['len']} | {r['group']} | {r['far']} |")


if __name__ == "__main__":
    main(sys.argv[1:])
