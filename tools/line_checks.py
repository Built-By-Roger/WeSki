#!/usr/bin/env python3
"""Automatic checks that make hand-check map fixes safer (owner's decision, 2026-12-15). Docs: docs/LINE_ACCURACY.md.

usage: python3 tools/line_checks.py <check> <id> [--before resort.json] [--cut review.json] [--json out] [--limit 25]

  heights  summit and base of the rebuilt map against the previous live map of the same mountain (both from the same
           LiDAR). More than 25 m apart fails. The resort's advertised heights are never used.
  hides    a named run hidden "not on the resort's list" needs a second source (official json "hide"); lists what
           is hidden with its sources and what stays drawn because only one source says so.
  moves    every run whose line a fix moved: kept only if the photo-cut score rises, it stays within 70 m, adds no
           uphill, keeps the same joins and follows the fall line at least as well. Tree runs are never moved on
           photo evidence. --cut is the file `align_trails.py <id> <src> --review <before> --json` writes.
  order    neighbour order of tree runs against the hand-written `run_order` lists in the config.
  ratings  changed ratings need a source and a date in the official json "changes"; a rating read by eye needs a
           second independent read; colour totals against the resort's own `totals` when known.
  all      the five above; exit 1 when one fails.

Data folders: --data (default public/data), --official (tools/official), --config (tools/resorts).
"""
import argparse
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

HEIGHT_LIMIT = 25.0     # metres a summit or base may move between builds
MOVE_LIMIT = 70.0       # metres a line may move
MOVED_MIN = 3.0         # a line closer than this to the old one did not move
CUT_RISE = 0.05         # the photo-cut score must rise by at least this much
UPHILL_TOL = 2.0        # metres of extra climb allowed when a line moves (noise of the terrain)
FALL_TOL = 0.10         # the fall-line score may not drop by more than this
JOIN_R = 12.0           # an end touches another run or lift within this many metres
TREE_WORDS = ("glade", "woods", "trees", "forest", "wald", "bois", "gully", "chute")
# "chute" and "gully" name a run's shape, not its trees: in the east many are ordinary cut trails (Holiday Valley's
# Chute). A run named so, with nothing else marking it a tree run, counts as one only when the photo shows no clear cut
# under its new line (photo-cut score below NAME_CUT); with one, it gets the ordinary checks (owner, 2026-12-22)
SHAPE_WORDS = ("gully", "chute")
NAME_CUT = 0.6


# ------------------------------------------------------------------ files
def load(path):
    with open(path) as f:
        return json.load(f)


class Paths:
    def __init__(self, a):
        self.data = a.data or os.path.join(ROOT, "public", "data")
        self.official = a.official or os.path.join(HERE, "official")
        self.config = a.config or os.path.join(HERE, "resorts")

    def resort(self, rid):
        return load(os.path.join(self.data, rid, "resort.json"))

    def opt(self, folder, rid):
        p = os.path.join(folder, f"{rid}.json")
        return load(p) if os.path.exists(p) else {}

    def elev(self, rid, R):
        return Terrain(R, os.path.join(self.data, rid, "terrain.bin"))


class Terrain:
    """Height in metres at a map point (x east, y north), as src/geo.js reads terrain.bin."""

    def __init__(self, R, path):
        g = R["grid"]
        self.nx, self.ny, self.cell, self.zmin = g["nx"], g["ny"], g["cell"], g["zmin"]
        self.h = np.fromfile(path, dtype="<u2").reshape(self.ny, self.nx).astype(float) if os.path.exists(path) else None

    def __call__(self, x, y):
        fx = min(max(x / self.cell, 0), self.nx - 1.001)
        fy = min(max(y / self.cell, 0), self.ny - 1.001)
        i, j = int(fx), int(fy)
        u, v = fx - i, fy - j
        h = self.h
        return self.zmin + (h[j, i] * (1 - u) * (1 - v) + h[j, i + 1] * u * (1 - v) + h[j + 1, i] * (1 - u) * v + h[j + 1, i + 1] * u * v) / 10


# ------------------------------------------------------------------ geometry (map metres, flat [x, y, x, y ...] lines)
def xy(pts):
    return np.array(pts, dtype=float).reshape(-1, 2)


def resample(pts, step=10.0):
    a = xy(pts)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(a, axis=0).T))]
    if d[-1] < step:
        return a[[0, -1]]
    s = np.arange(0, d[-1] + 1e-6, step)
    return np.c_[np.interp(s, d, a[:, 0]), np.interp(s, d, a[:, 1])]


def dist_to_line(p, a):
    v = a[1:] - a[:-1]
    w = p - a[:-1]
    t = np.clip((w * v).sum(1) / np.maximum((v * v).sum(1), 1e-9), 0, 1)
    return float(np.hypot(*(a[:-1] + v * t[:, None] - p).T).min())


def deviation(p, q):
    """(mean, max) metres between two lines, looked at from both sides."""
    a, b = resample(p), resample(q)
    da = [dist_to_line(s, xy(q)) for s in a]
    db = [dist_to_line(s, xy(p)) for s in b]
    return (float(np.mean(da + db)), float(max(max(da), max(db))))


def high_to_low(pts, elev):
    a = resample(pts)
    z = [elev(*s) for s in a]
    return (a, z) if z[0] >= z[-1] else (a[::-1], z[::-1])


def climb(pts, elev):
    """Largest rise above the lowest point so far walking from the higher end (as tools/check_downhill.mjs does)."""
    a, z = high_to_low(pts, elev)
    sm = [(z[max(0, i - 1)] + z[i] + z[min(len(z) - 1, i + 1)]) / 3 for i in range(len(z))]
    low, best = sm[0], 0.0
    for v in sm[1:]:
        best = max(best, v - low)
        low = min(low, v)
    return best


def fall_score(pts, elev):
    """How well the line follows the fall line: mean cosine between the direction of travel and the downslope
    direction, weighted by steepness, on stretches steeper than 3 degrees. 1 straight down, 0 across, <0 climbing."""
    a, _ = high_to_low(pts, elev)
    num = den = 0.0
    for i in range(len(a) - 1):
        t = a[i + 1] - a[i]
        n = math.hypot(*t)
        if n < 1e-6:
            continue
        m = (a[i] + a[i + 1]) / 2
        gx = (elev(m[0] + 5, m[1]) - elev(m[0] - 5, m[1])) / 10
        gy = (elev(m[0], m[1] + 5) - elev(m[0], m[1] - 5)) / 10
        s = math.hypot(gx, gy)
        if s < 0.05:
            continue
        num += s * ((-gx * t[0] - gy * t[1]) / (s * n))
        den += s
    return num / den if den else 0.0


def ends_touch(R, t, p):
    """Names of the other shown runs and lifts whose line lies within JOIN_R of point p."""
    out = set()
    for kind, group in (("run", R["trails"]), ("lift", R["lifts"])):
        for u in group:
            if u is t or u.get("hide") or len(u["pts"]) < 4:
                continue
            if dist_to_line(p, xy(u["pts"])) <= JOIN_R:
                out.add(f"{kind}:{u.get('name') or u.get('osm')}")
    return out


def joins(R, t):
    a = xy(t["pts"])
    return ends_touch(R, t, a[0]), ends_touch(R, t, a[-1])


def is_tree_run(t, cfg, cut_after=None):
    """cut_after: the new line's photo-cut score, when known. A run marked only by "chute" or "gully" in its name is
    not a tree run when that score shows a clear cut (NAME_CUT)."""
    name = (t.get("name") or "").lower()
    listed = {r for o in cfg.get("run_order", []) for r in o.get("runs", [])}
    if t.get("glade") or t.get("name") in listed:
        return True
    words = [w for w in TREE_WORDS if w in name]
    if words and all(w in SHAPE_WORDS for w in words) and cut_after is not None and cut_after >= NAME_CUT:
        return False
    return bool(words)


def key(t):
    return (t.get("osm"), t.get("name")) if (t.get("osm") or 0) < 9e9 else (None, t.get("name"), bool(t.get("traced")))


# ------------------------------------------------------------------ 1. height gate
def heights(before, after, limit=HEIGHT_LIMIT):
    """Summit and base of the rebuilt map against the previous live map. Both numbers are measured on the map's own
    LiDAR, so the resort's advertised heights have no part in this."""
    rows, problems = [], []
    for k, label in (("top", "summit"), ("base", "base")):
        b, a = before["summary"].get(k), after["summary"].get(k)
        if b is None or a is None:
            problems.append(f"{label}: no height on one of the maps")
            continue
        rows.append({"what": label, "live": b, "rebuilt": a, "moved": round(a - b, 1)})
        if abs(a - b) > limit:
            problems.append(f"{label} moved {abs(a - b):.0f} m ({b} m on the live map, {a} m rebuilt; limit {limit:.0f} m)")
    src = (before.get("sources", {}).get("terrain"), after.get("sources", {}).get("terrain"))
    note = ""
    if problems:
        note = ("Find out why before anything goes live: a different terrain survey, a box that now reaches a higher or "
                "lower point, or a lift or run that moved. Do not fix it with the resort's advertised height.")
        if src[0] != src[1]:
            note += f" The terrain source changed ({src[0]} -> {src[1]}), so the two maps are not from the same LiDAR."
    return {"ok": not problems, "rows": rows, "problems": problems, "note": note}


# ------------------------------------------------------------------ 2. two-source removal
def hide_entry(v):
    """official json "hide" value -> (reason, sources, kind, legacy). A plain string is the old form: one source
    written into the reason."""
    if isinstance(v, str):
        return v, [], "not_on_list", True
    srcs = [s if isinstance(s, str) else s.get("source", "") for s in v.get("sources", [])]
    return v.get("reason", ""), sorted({s.strip() for s in srcs if s and s.strip()}), v.get("kind", "not_on_list"), False


def second_source_ok(entry, strict=False):
    """May this hide stand? Only a named run hidden for "not on the resort's list" needs two agreeing sources."""
    reason, srcs, kind, legacy = entry
    if kind != "not_on_list":
        return True
    if legacy:
        return not strict
    return len(srcs) >= 2


def hides(R, off, strict=False):
    rows = []
    for name, v in (off.get("hide") or {}).items():
        e = hide_entry(v)
        if name.startswith("way "):     # "way <id>" hides one OpenStreetMap piece of a doubled line, not a named run
            continue
        ts = [t for t in R["trails"] if t.get("name") == name]
        rows.append({"run": name, "kind": e[2], "sources": e[1], "legacy": e[3],
                     "state": "stays drawn" if not second_source_ok(e, strict) else "hidden",
                     "on_map": [("hidden" if t.get("hide") else "drawn") for t in ts]})
    kept = [r for r in rows if r["state"] == "stays drawn"]
    legacy = [r for r in rows if r["legacy"] and r["kind"] == "not_on_list"]
    return {"ok": True, "rows": rows, "kept_drawn": kept, "legacy_one_source": legacy,
            "problems": [], "notes": [f"{len(legacy)} named runs hidden on a single source written as plain text; give each a "
                                      f"second source or they will be drawn when strict" ] if legacy else []}


# ------------------------------------------------------------------ 3 and 4. moved lines
def _lonlat(P):
    def f(x, y):
        a, b = x - P["xm"], y - P["ym"]
        v = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
        return P["lon0"] + sum(c * w for c, w in zip(P["clon"], v)), P["lat0"] + sum(c * w for c, w in zip(P["clat"], v))
    return f


def reframe(B, A):
    """B with its run and lift lines re-expressed in A's map metres. Each map's metres are counted from its own grid
    corner, so after a whole-map shift (shift_m) or a grown extent the same ground has other numbers in the two maps;
    comparing them raw makes every line look moved by the change of corner (Cranmore and Wildcat, 2026-12-20)."""
    if B.get("_reframed") or "proj" not in B or "proj" not in A or B["proj"] == A["proj"]:
        return B
    fb, fa = _lonlat(B["proj"]), _lonlat(A["proj"])

    def one(x, y):
        lon, lat = fb(x, y)
        u, v = x, y
        for _ in range(6):   # Newton on A's polynomial, from B's numbers (a few metres off)
            l0, b0 = fa(u, v)
            l1, b1 = fa(u + 1, v)
            l2, b2 = fa(u, v + 1)
            j = np.array([[l1 - l0, l2 - l0], [b1 - b0, b2 - b0]])
            d = np.linalg.solve(j, [lon - l0, lat - b0])
            u, v = u + d[0], v + d[1]
            if abs(d[0]) + abs(d[1]) < 1e-3:
                break
        return round(float(u), 2), round(float(v), 2)

    def line(t):
        q = dict(t)
        p = t["pts"]
        q["pts"] = [c for i in range(0, len(p) - 1, 2) for c in one(p[i], p[i + 1])]
        return q
    out = dict(B)
    out["trails"] = [line(t) for t in B["trails"]]
    out["lifts"] = [line(t) for t in B.get("lifts", [])]
    out["_reframed"] = True
    return out


def common_shift(B, A):
    """(dx, dy) metres when the whole map moved by one amount against B (a new or changed shift_m), else None:
    at least 70% of the runs found in both maps moved by within 2 m of the same amount, of 3 m or more."""
    bk, ak = {}, {}
    for t in B["trails"]:
        bk.setdefault(key(t), []).append(t)
    for t in A["trails"]:
        ak.setdefault(key(t), []).append(t)
    v = []
    for k, ts in ak.items():
        if len(ts) == 1 and len(bk.get(k, [])) == 1 and len(ts[0]["pts"]) >= 4 and len(bk[k][0]["pts"]) >= 4:
            a, b = xy(ts[0]["pts"]), xy(bk[k][0]["pts"])
            v.append(((a[0] - b[0]) + (a[-1] - b[-1])) / 2)
    if len(v) < 5:
        return None
    v = np.array(v)
    m = np.median(v, axis=0)
    if math.hypot(*m) < 3 or (np.hypot(*(v - m).T) <= 2).mean() < 0.7:
        return None
    return float(m[0]), float(m[1])


def translate(B, d):
    out = dict(B)
    for k in ("trails", "lifts"):
        out[k] = [dict(t, pts=[c + d[i % 2] for i, c in enumerate(t["pts"])]) for t in B.get(k, [])]
    return out


def moved_runs(B, A):
    B = reframe(B, A)
    bk = {}
    for t in B["trails"]:
        bk.setdefault(key(t), []).append(t)
    ak = {}
    for t in A["trails"]:
        ak.setdefault(key(t), []).append(t)
    out = []
    for k, ts in ak.items():
        if len(ts) != 1 or len(bk.get(k, [])) != 1 or len(ts[0]["pts"]) < 4 or len(bk[k][0]["pts"]) < 4:
            continue
        if ts[0].get("hide"):   # no longer drawn: where its line lies does not matter to a skier
            continue
        mean, mx = deviation(bk[k][0]["pts"], ts[0]["pts"])
        if mx >= MOVED_MIN:
            out.append((bk[k][0], ts[0], mean, mx))
    return out


def order_findings(R, cfg, elev):
    """Neighbour order of the runs in each config `run_order` list (left to right as a skier looks downhill, from the
    resort's trail map, which is not to scale), and where each starts and ends. Returns {run: finding}."""
    res = {}
    byname = {}
    for t in R["trails"]:
        if t.get("name") and not t.get("hide"):
            byname.setdefault(t["name"], t)
    lifts = {l["name"]: l for l in R["lifts"] if l.get("name") and not l.get("hide")}
    for lst in cfg.get("run_order", []):
        names = lst["runs"]
        have = [n for n in names if n in byname]
        for n in names:
            if n not in byname:
                res[n] = {"status": "missing", "area": lst.get("area"), "why": "no shown run of this name on the map"}
        if len(have) < 1:
            continue
        lines = {n: high_to_low(byname[n]["pts"], elev) for n in have}
        d = sum(((l[0][-1] - l[0][0]) / max(math.hypot(*(l[0][-1] - l[0][0])), 1e-9) for l in lines.values()), np.zeros(2))
        d = d / max(math.hypot(*d), 1e-9)
        left = np.array([-d[1], d[0]])      # facing downhill, left is a quarter turn anticlockwise
        lo = max(l[1][-1] for l in lines.values())
        hi = min(l[1][0] for l in lines.values())
        levels = list(np.linspace(lo, hi, 5)) if hi > lo + 10 else []

        def lateral(n, z):
            a, zs = lines[n]
            for i in range(len(zs) - 1):
                if zs[i] >= z >= zs[i + 1]:
                    return float(a[i] @ left)
            return None

        lat = {n: [lateral(n, z) for z in levels] for n in have}
        for i, n in enumerate(have):
            why, gap = [], {}
            for j, m in enumerate(have):
                if m == n:
                    continue
                pairs = [(a, b) for a, b in zip(lat[n], lat[m]) if a is not None and b is not None]
                if not pairs:
                    continue
                a_left = sum(1 for a, b in pairs if a > b) > len(pairs) / 2    # n lies to the left of m on most levels
                if (j > i) != a_left:                                          # the list says m is on the right of n
                    why.append(f"wrong order against {m}")
            for side, j in (("left", i - 1), ("right", i + 1)):
                if 0 <= j < len(have):
                    v = [x for x in lat[have[j]] if x is not None]
                    if v:
                        gap[side] = [have[j], round(float(np.mean(v)), 1)]
            st = lst.get("starts", {}).get(n)
            en = lst.get("ends", {}).get(n)
            a = xy(byname[n]["pts"])
            top, bot = (a[0], a[-1]) if elev(*a[0]) >= elev(*a[-1]) else (a[-1], a[0])
            if st and not _meets(st, top, lifts, byname):
                why.append(f"does not start at {st}")
            if en and not _meets(en, bot, lifts, byname):
                why.append(f"does not end at {en}")
            res[n] = {"status": "ok" if not why else "wrong", "area": lst.get("area"), "why": "; ".join(why), "gap": gap,
                      "anchors": [x for x in lst.get("anchors", [])]}
    return res


def _meets(name, p, lifts, byname):
    if name in lifts:
        a = xy(lifts[name]["pts"])
        return min(math.hypot(*(e - p)) for e in (a[0], a[-1])) <= 60 or dist_to_line(p, a) <= 40
    if name in byname:
        return dist_to_line(p, xy(byname[name]["pts"])) <= 40
    return False


LEVEL = {0: "green", 1: "blue", 2: "black", 3: "double black"}


def split_rest(tb, ta, A):
    """When the new line of a run is only part of its old line and the rest of the old line is still drawn by other
    shown runs (a split where a run changes name): [(name, level)] of those runs. Else None."""
    old, new = xy(tb["pts"]), xy(ta["pts"])
    if max(dist_to_line(s, old) for s in resample(ta["pts"])) >= MOVED_MIN:
        return None
    others = [t for t in A["trails"] if t is not ta and not t.get("hide") and len(t["pts"]) >= 4]
    rest = {}
    for s in resample(tb["pts"]):
        if dist_to_line(s, new) < MOVED_MIN:
            continue
        o = min(others, key=lambda t: dist_to_line(s, xy(t["pts"])), default=None)
        if o is None or dist_to_line(s, xy(o["pts"])) >= MOVED_MIN:
            return None
        rest[o.get("name") or f"#{o.get('osm')}"] = o.get("d")
    return sorted(rest.items()) or None


def moves(B, A, cfg, elev, cut=None):
    """Review every run whose line moved. cut: {osm or name: {cut_before, cut_after, photo}} from align_trails --review."""
    cut = cut or {}
    B = reframe(B, A)
    shift = None
    d = common_shift(B, A)
    if d:
        # a whole-map shift (shift_m) is judged as one move: the photo-cut score over every run, weighted by length,
        # must rise by CUT_RISE; then only what moved beyond it is looked at run by run
        sc = [(c.get("cut_before"), c.get("cut_after"), c.get("len") or 0) for c in
              (cut.get(str(t.get("osm"))) or cut.get(t.get("name") or "") or {} for t in A["trails"])]
        sc = [x for x in sc if x[0] is not None and x[1] is not None and x[2]]
        L = sum(x[2] for x in sc)
        wb = sum(x[0] * x[2] for x in sc) / L if L else None
        wa = sum(x[1] * x[2] for x in sc) / L if L else None
        ok = wb is not None and wa >= wb + CUT_RISE
        shift = {"dx": round(d[0], 1), "dy": round(d[1], 1), "cut_before": None if wb is None else round(wb, 3),
                 "cut_after": None if wa is None else round(wa, 3), "runs_scored": len(sc), "ok": ok}
        B = translate(B, d)
    ob = order_findings(B, cfg, elev) if cfg.get("run_order") else {}
    oa = order_findings(A, cfg, elev) if cfg.get("run_order") else {}
    rows = []
    for tb, ta, mean, mx in moved_runs(B, A):
        c = cut.get(str(ta.get("osm"))) or cut.get(ta.get("name") or "") or {}
        r = {"run": ta.get("name") or f"#{ta.get('osm')}", "osm": ta.get("osm"), "moved_mean": round(mean, 1), "moved_max": round(mx, 1),
             "reasons": [], "keep": True}
        why = r["reasons"]
        rest = split_rest(tb, ta, A)
        if rest is not None:
            # not moved: the run now ends (or starts) part way along its old line, and the rest of that line is still
            # drawn, under another name (config split_ways). Nothing moved and every join is still there.
            r["split"] = rest
            why.append("split, not moved: the line is where it was; its other part is now drawn as "
                       + ", ".join(f"{n} ({LEVEL.get(d, d)})" for n, d in rest)
                       + (f" (was {LEVEL.get(tb.get('d'), tb.get('d'))}: the resort's trail map must show it)"
                          if any(d is not None and tb.get("d") is not None and d < tb["d"] for _, d in rest) else ""))
            rows.append(r)
            continue
        if is_tree_run(ta, cfg, c.get("cut_after")):
            name = ta.get("name")
            if name in oa and ob.get(name, {}).get("status") == "wrong" and oa[name]["status"] == "ok":
                why.append("tree run: was in the wrong order or at the wrong start or end, now in order: kept")
                r["tree"] = "order"
            else:
                r["tree"] = "no visible cut"
                r["keep"] = False
                why.append("tree run (no visible cut): not moved on photo evidence; "
                           + ("it was already in order" if ob.get(name, {}).get("status") == "ok" else "no order list says it is wrong")
                           + ": keep the old line")
        else:
            cb, ca = c.get("cut_before"), c.get("cut_after")
            r.update({"cut_before": cb, "cut_after": ca})
            if cb is None or ca is None:
                r["keep"] = False
                why.append("no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence")
            elif ca < cb + CUT_RISE:
                r["keep"] = False
                why.append(f"photo-cut score {cb:.2f} -> {ca:.2f} does not rise by {CUT_RISE}")
            fb, fa = fall_score(tb["pts"], elev), fall_score(ta["pts"], elev)
            r.update({"fall_before": round(fb, 2), "fall_after": round(fa, 2)})
            if fa < fb - FALL_TOL:
                r["keep"] = False
                why.append(f"fall-line score {fb:.2f} -> {fa:.2f}: the new line follows the slope worse (the two signals disagree)")
        if mx > MOVE_LIMIT:
            r["keep"] = False
            why.append(f"moved {mx:.0f} m at most, more than {MOVE_LIMIT:.0f} m (it may be the next run)")
        cb_, ca_ = climb(tb["pts"], elev), climb(ta["pts"], elev)
        r.update({"climb_before": round(cb_, 1), "climb_after": round(ca_, 1)})
        if ca_ > cb_ + UPHILL_TOL:
            r["keep"] = False
            why.append(f"adds uphill: climbs {cb_:.0f} m -> {ca_:.0f} m")
        jb, ja = joins(B, tb), joins(A, ta)
        a0, b0 = xy(ta["pts"])[0], xy(tb["pts"])[0]
        if math.hypot(*(a0 - b0)) > math.hypot(*(xy(ta["pts"])[-1] - b0)):
            ja = (ja[1], ja[0])
        if ja != jb:
            r["keep"] = False
            gone = sorted((jb[0] ^ ja[0]) | (jb[1] ^ ja[1]))
            why.append("joins changed: " + ", ".join(gone[:6]))
        if r["keep"] and not why:
            why.append("kept: score rises, within 70 m, no added uphill, same joins, fall line agrees")
        rows.append(r)
    bad = [r for r in rows if not r["keep"]]
    return {"ok": not bad and (shift is None or shift["ok"]), "rows": rows, "shift": shift,
            "problems": [f"{r['run']}: {'; '.join(r['reasons'])}" for r in bad]}


# ------------------------------------------------------------------ 4. order
def order(R, cfg, elev):
    f = order_findings(R, cfg, elev)
    wrong = {n: v for n, v in f.items() if v["status"] != "ok"}
    return {"ok": not wrong, "findings": f, "problems": [f"{n}: {v['why']}" for n, v in wrong.items()],
            "notes": [] if cfg.get("run_order") else ["no run_order list in the config: nothing to check (document how to write one in docs/LINE_ACCURACY.md)"]}


# ------------------------------------------------------------------ 5. ratings
COLOURS = {"na": ["green", "blue", "black", "double black"], "colour": ["green", "blue", "red", "black"]}


def totals(R, scheme="na"):
    best = {}
    for t in R["trails"]:
        if t.get("hide") or not t.get("name") or not isinstance(t.get("d"), (int, float)):
            continue
        best[t["name"]] = max(best.get(t["name"], 0), t["d"])
    names = COLOURS[scheme]
    out = {n: 0 for n in names}
    for d in best.values():
        out[names[min(int(d), len(names) - 1)]] += 1
    return out


def named_max(R):
    out = {}
    for t in R["trails"]:
        if t.get("hide") or not t.get("name") or not isinstance(t.get("d"), (int, float)):
            continue
        out[t["name"]] = max(out.get(t["name"], 0), t["d"])
    return out


def ratings(B, A, off):
    probs, notes, rows = [], [], []
    log = {}
    for c in off.get("changes", []):
        log.setdefault(c.get("run"), []).append(c)
    bd, ad = named_max(B), named_max(A)     # a name drawn in pieces counts at its hardest piece, as the build does
    for n, d in ad.items():
        if n not in bd or d == bd[n]:
            continue
        if not isinstance(d, (int, float)) or not isinstance(bd[n], (int, float)):
            continue
        t = {"d": d}
        # a colour-scheme file logs the colour (0 green .. 3 black); the build's level puts green and blue both at 0
        lvl = (lambda v: [0, 0, 1, 2, 3][v] if isinstance(v, int) and 0 <= v <= 4 else v) if off.get("scheme") == "colour" else (lambda v: v)
        ent = next((c for c in log.get(n, []) if c.get("to") == t["d"] or lvl(c.get("to")) == t["d"]), None)
        r = {"run": n, "from": bd[n], "to": t["d"], "recorded": bool(ent and ent.get("source") and ent.get("date"))}
        if not r["recorded"]:
            probs.append(f"{n}: rating {bd[n]} -> {t['d']} with no source and date in the official json \"changes\"")
        elif ent.get("method") == "eye" and not _second_read_ok(ent):
            r["counted"] = False
            probs.append(f"{n}: rating {bd[n]} -> {t['d']} was read by eye and has no second independent read that agrees: it does not count")
        rows.append(r)
    for c in off.get("changes", []):
        if c.get("method") == "eye" and not _second_read_ok(c):
            notes.append(f"{c.get('run')}: eye read to {c.get('to')} still needs a second independent read")
    out = {"ok": not probs, "rows": rows, "problems": probs, "notes": notes}
    tot = off.get("totals")
    if tot:
        mine = totals(A, off.get("scheme", "na") if off.get("scheme") in COLOURS else "na")
        diff = {k: [tot[k], mine.get(k, 0)] for k in tot if k in mine and abs(tot[k] - mine.get(k, 0)) > max(2, 0.1 * tot[k])}
        out["totals"] = {"resort": tot, "map": mine, "mismatch": diff}
        for k, (a, b) in diff.items():
            out["problems"].append(f"{k} runs: the resort says {a}, the map has {b}")
        out["ok"] = not out["problems"]
    else:
        out["notes"].append("no resort colour totals in the official json (\"totals\"): not compared")
    return out


def _second_read_ok(c):
    s = c.get("second_read") or {}
    return bool(s.get("by")) and s.get("to") == c.get("to") and s.get("by") != c.get("first_read_by")


# ------------------------------------------------------------------ for tools/pipeline.py's score card
def card_items(rid, before_path=None, cut_path=None):
    """[(ok, title, detail)] for the score card (ok True pass, False look, None info) and whether the height gate failed.
    Without the previous live map only the checks that need no comparison run."""
    P = Paths(argparse.Namespace(data=None, official=None, config=None))
    A = P.resort(rid)
    off, cfg = P.opt(P.official, rid), P.opt(P.config, rid)
    elev = P.elev(rid, A)
    B = load(before_path) if before_path and os.path.exists(before_path) else None
    items, gate = [], False
    if B:
        h = heights(B, A)
        gate = not h["ok"]
        items.append((h["ok"], "height gate: summit and base against the live map (limit 25 m)",
                      "; ".join(h["problems"]) + (" " + h["note"] if h["note"] else "")))
        cut = None
        if cut_path and os.path.exists(cut_path):
            cut = {}
            for r in load(cut_path):
                cut[str(r.get("osm"))] = r
                cut[r.get("name") or ""] = r
        m = moves(B, A, cfg, elev, cut)
        sh = m.get("shift")
        if sh:
            items.append((sh["ok"], f"whole map moved {abs(sh['dx']):.0f} m {'east' if sh['dx'] >= 0 else 'west'}, {abs(sh['dy']):.0f} m {'north' if sh['dy'] >= 0 else 'south'} against the live map (shift_m)",
                          (f"photo-cut score over {sh['runs_scored']} runs, weighted by length: {sh['cut_before']} -> {sh['cut_after']}"
                           + ("" if sh["ok"] else f" (must rise by {CUT_RISE})")) if sh["cut_before"] is not None
                          else "no photo-cut scores: run align_trails.py <id> <src> --review"))
        if m["rows"]:
            items.append((m["ok"], f"{len(m['rows'])} runs have a moved line against the live map; {len(m['problems'])} must go back",
                          "; ".join(m["problems"])[:700] + ("" if cut else " (no photo-cut scores: run align_trails.py <id> <src> --review)")))
        r = ratings(B, A, off)
        if r["rows"] or not r["ok"]:
            items.append((r["ok"], f"{len(r['rows'])} ratings changed against the live map", "; ".join(r["problems"])[:700]))
    else:
        items.append((None, "no live map to compare with (new mountain): height gate and moved-line review not run"))
    t = totals_item(A, off)
    if t:
        items.append(t)
    h = hides(A, off)
    if h["kept_drawn"]:
        items.append((False, f"{len(h['kept_drawn'])} named runs stay drawn: only one source says they are not on the resort's list",
                      ", ".join(r["run"] for r in h["kept_drawn"])[:500] + " (add a second source under hide in the official json)"))
    if h["legacy_one_source"]:
        items.append((None, f"{len(h['legacy_one_source'])} named runs are hidden on one plain-text source", ", ".join(r["run"] for r in h["legacy_one_source"])[:300]))
    o = order(A, cfg, elev)
    if cfg.get("run_order") and not o["ok"]:
        items.append((False, "tree runs out of order or at the wrong start or end", "; ".join(o["problems"])[:500]))
    return items, gate


def totals_item(A, off):
    if not off.get("totals"):
        return None
    r = ratings({"trails": []}, A, {"totals": off["totals"], "scheme": off.get("scheme")})
    bad = [p for p in r["problems"]]
    return (not bad, "colour totals against the resort's own: " + ("match" if not bad else f"{len(bad)} differ"), "; ".join(bad))


# ------------------------------------------------------------------ command line
def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("check", choices=["heights", "hides", "moves", "order", "ratings", "all"])
    ap.add_argument("rid")
    ap.add_argument("--before", help="the previous live map's resort.json")
    ap.add_argument("--cut", help="photo-cut scores from align_trails.py --review --json")
    ap.add_argument("--json")
    ap.add_argument("--limit", type=float, default=HEIGHT_LIMIT)
    ap.add_argument("--strict", action="store_true", help="plain-text hides count as one source")
    ap.add_argument("--data"), ap.add_argument("--official"), ap.add_argument("--config")
    a = ap.parse_args(argv)
    P = Paths(a)
    A = P.resort(a.rid)
    off, cfg = P.opt(P.official, a.rid), P.opt(P.config, a.rid)
    B = load(a.before) if a.before else None
    elev = P.elev(a.rid, A)
    cut = None
    if a.cut:
        cut = {}
        for r in load(a.cut):
            cut[str(r.get("osm"))] = r
            cut[r.get("name") or ""] = r
    want = ["heights", "hides", "moves", "order", "ratings"] if a.check == "all" else [a.check]
    out = {}
    for w in want:
        if w == "hides":
            out[w] = hides(A, off, a.strict)
        elif w == "order":
            out[w] = order(A, cfg, elev)
        elif B is None:
            out[w] = {"ok": None, "problems": [], "notes": [f"{w}: needs --before (the previous live map's resort.json)"]}
        elif w == "heights":
            out[w] = heights(B, A, a.limit)
        elif w == "moves":
            out[w] = moves(B, A, cfg, elev, cut)
        elif w == "ratings":
            out[w] = ratings(B, A, off)
    for w, v in out.items():
        print(f"{a.rid} {w}: {'ok' if v['ok'] else 'not run' if v['ok'] is None else 'FAIL'}")
        for p in ([] if w == "moves" else v.get("problems", [])):     # moves lists every run below
            print(f"  - {p}")
        for n in v.get("notes", []):
            print(f"  . {n}")
        if v.get("note"):
            print(f"  . {v['note']}")
        if w == "heights":
            for r in v.get("rows", []):
                print(f"  {r['what']}: live {r['live']} m, rebuilt {r['rebuilt']} m ({r['moved']:+} m)")
        if w == "moves":
            for r in v.get("rows", []):
                print(f"  {'kept' if r['keep'] else 'REVERT'} {r['run']}: moved {r['moved_mean']} m on average, {r['moved_max']} m at most; "
                      + "; ".join(r["reasons"]))
        if w == "hides":
            for r in v.get("rows", []):
                print(f"  {r['state']}: {r['run']} ({len(r['sources'])} sources{', plain text' if r['legacy'] else ''})")
    if a.json:
        json.dump(out, open(a.json, "w"), indent=1, ensure_ascii=False, default=str)
    return 0 if all(v["ok"] is not False for v in out.values()) else 1


if __name__ == "__main__":
    sys.exit(main())
