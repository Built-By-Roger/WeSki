#!/usr/bin/env python3
"""Compare every run on a built map with what the resort itself publishes, and say how sure we are of each run.
Docs: docs/LINE_ACCURACY.md ("Checking a map against the resort's own data").

usage: python3 tools/line_compare.py run <id> [--snapshot FILE] [--json OUT] [--strict]
       python3 tools/line_compare.py table [<id> ...]      the summary table of the saved results (markdown)

`run` reads public/data/<id>/resort.json (+ terrain.bin), tools/official/<id>.snapshot.json (tools/resort_snapshot.py),
tools/official/<id>.json and tools/resorts/<id>.json, and writes tools/bulk/results/confidence/<id>.json:
for each named run a confidence (high, medium or low) with the reasons, and the list of things a person must look at.
It never changes a map: it only reports.

What is compared, and with what:
  exists    the resort shows the run (closed counts: closed is not gone) -> it must be drawn, never hidden.
  rating    ours against the resort's. Ours easier than the resort's is always a problem.
  position  1. surveyed coordinates from the resort (a snapshot source with coords "surveyed"): distances in metres.
            2. coordinates read off a trail-map picture, or surveyed ones no better than 30 m: NOT to scale. Only the
               order of neighbouring runs (which lies left, which right) is compared, never a distance.
            3. the hand-written neighbour lists in the config (`run_order`, read from the trail map) for tree runs.
            4. what the map itself knows: the run was found on its cut strip in the aerial photo (`w`), it is an
               OpenStreetMap line or drawn by hand (`traced`), it runs downhill on the LiDAR, it is a tree run.

Nothing here is a reason to merge, move or hide a run. Two runs the resort shows stay two runs however close.
"""
import argparse
import datetime
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import line_checks as LC            # noqa: E402  (geometry, terrain, tree runs, order lists)
import official_ratings as OR       # noqa: E402  (how run names are matched between sources)

TOL_MIN = 15.0          # metres: the least a surveyed line may differ before it counts (our own lines are no better)
PICTURE_ABOVE = 30.0    # a source no more accurate than this is treated as a picture: order only
NEIGHBOUR = 300.0       # metres: runs closer than this are neighbours whose order is compared
CLIMB_LIMIT = 12.0      # metres a run may climb (tools/check_downhill.mjs)
PHOTO_SHARE = 0.6       # share of a run's length that must be found on its cut strip
RESULTS = os.path.join(HERE, "bulk", "results", "confidence")
NA = ["green", "blue", "black", "double black"]
COLOUR = ["green", "blue", "red", "black", "ski route"]


# ------------------------------------------------------------------ geometry
def to_local(proj, lon, lat):
    """lon/lat -> map metres, as src/geo.js toLocal."""
    a, b = lon - proj["lon0"], lat - proj["lat0"]
    v = [1, a, b, a * a, a * b, b * b, a * a * a, a * a * b, a * b * b, b * b * b]
    return [sum(c * x for c, x in zip(proj["cx"], v)), sum(c * x for c, x in zip(proj["cy"], v))]


def length(a):
    return float(np.hypot(*np.diff(a, axis=0).T).sum()) if len(a) > 1 else 0.0


def nearest(p, lines):
    """(distance, displacement vector) from point p to the nearest point of any line in `lines` (list of Nx2)."""
    best = (1e18, np.zeros(2))
    for a in lines:
        if len(a) < 2:
            continue
        v = a[1:] - a[:-1]
        w = p - a[:-1]
        t = np.clip((w * v).sum(1) / np.maximum((v * v).sum(1), 1e-9), 0, 1)
        q = a[:-1] + v * t[:, None] - p
        d = np.hypot(q[:, 0], q[:, 1])
        i = int(d.argmin())
        if d[i] < best[0]:
            best = (float(d[i]), q[i])
    return best


def samples(lines, step=10.0):
    return np.vstack([LC.resample(a.ravel(), step) for a in lines if len(a) > 1]) if lines else np.zeros((0, 2))


def metres(ours, theirs, tol, shift=(0.0, 0.0)):
    """How far apart two sets of lines are, looked at from both sides. `shift` is taken off theirs first."""
    theirs = [a - np.array(shift) for a in theirs]
    da = [nearest(p, theirs)[0] for p in samples(ours)]
    db = [nearest(p, ours)[0] for p in samples(theirs)]
    if not da or not db:
        return None
    both = np.array(da + db)
    return {"median": round(float(np.median(both)), 1), "p90": round(float(np.percentile(both, 90)), 1),
            "ours_on_theirs": round(float(np.mean(np.array(da) <= tol)), 2),
            "theirs_on_ours": round(float(np.mean(np.array(db) <= tol)), 2)}


def feed_shift(pairs):
    """A feed can sit a few metres to one side as a whole (another datum, a careless export). The median displacement
    from our lines to theirs over every matched run; used only when removing it clearly brings the lines together."""
    vec = []
    for ours, theirs in pairs:
        for p in samples(ours, 25.0):
            d, q = nearest(p, theirs)
            if d < 150:
                vec.append(q)
    if len(vec) < 40:
        return (0.0, 0.0), None
    vec = np.array(vec)
    s = np.median(vec, axis=0)
    before = float(np.median(np.hypot(vec[:, 0], vec[:, 1])))
    after = float(np.median(np.hypot(vec[:, 0] - s[0], vec[:, 1] - s[1])))
    if math.hypot(*s) >= 8 and after <= 0.7 * before:
        return (float(s[0]), float(s[1])), {"east": round(float(s[0]), 1), "north": round(float(s[1]), 1),
                                            "median_before": round(before, 1), "median_after": round(after, 1)}
    return (0.0, 0.0), None


def side(a, b):
    """+1 when line b lies on the left of line a (walking a from its first point), -1 on the right, 0 when it is
    not clearly on one side (they cross, or b is not beside a). Unchanged by any smooth stretching of the picture,
    which is why it may be read off a map that is not to scale."""
    if len(a) < 2 or len(b) < 2:
        return 0
    v = a[1:] - a[:-1]
    n2 = np.maximum((v * v).sum(1), 1e-9)
    signs = []
    for p in LC.resample(b.ravel(), max(length(b) / 40, 1e-6)):
        w = p - a[:-1]
        t = (w * v).sum(1) / n2
        tc = np.clip(t, 0, 1)
        q = a[:-1] + v * tc[:, None] - p
        i = int(np.hypot(q[:, 0], q[:, 1]).argmin())
        if (i == 0 and t[i] < 0) or (i == len(v) - 1 and t[i] > 1):
            continue                                    # beyond a's ends: not beside it
        c = v[i, 0] * w[i, 1] - v[i, 1] * w[i, 0]
        if abs(c) > 1e-9:
            signs.append(1 if c > 0 else -1)
    if len(signs) < 5:
        return 0
    m = float(np.mean(signs))
    return 1 if m > 0.6 else -1 if m < -0.6 else 0


def longest(lines):
    return max(lines, key=length)


def order_pairs(ours, theirs, mirrored=None):
    """ours, theirs: {name: line (Nx2) from top to bottom}. Compares, for every two neighbouring runs, which lies
    left of which. Returns ({name: {"agree": [...], "differ": [...]}}, mirrored, pairs compared). A picture drawn
    looking at the mountain shows the skier's left on the right, so the whole picture may be mirrored: that is worked
    out from the majority (None = find it), and only the runs that go against it are reported."""
    names = sorted(set(ours) & set(theirs))
    rows = []
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if min(nearest(p, [ours[a]])[0] for p in LC.resample(ours[b].ravel(), 25.0)) > NEIGHBOUR:
                continue
            so, st = side(ours[a], ours[b]), side(theirs[a], theirs[b])
            if so and st:
                rows.append((a, b, so * st))
    if mirrored is None:
        if len(rows) < 3:
            return {}, None, len(rows)
        mirrored = sum(r[2] for r in rows) < 0
    want = -1 if mirrored else 1
    out = {}
    for a, b, s in rows:
        for x, y in ((a, b), (b, a)):
            out.setdefault(x, {"agree": [], "differ": []})["agree" if s == want else "differ"].append(y)
    return out, mirrored, len(rows)


# ------------------------------------------------------------------ the map and the snapshot, by run name
def map_scheme(R):
    return "colour" if R.get("scheme") == "eu" else "na"


def our_rating(ts, scheme):
    v = [t.get("c") if scheme == "colour" else t.get("d") for t in ts]
    v = [x for x in v if isinstance(x, (int, float))]
    return max(v) if v else None


def top_to_bottom(pts, elev):
    a = LC.xy(pts)
    if elev.h is None:
        return a
    return a if elev(*a[0]) >= elev(*a[-1]) else a[::-1]


def run_lines(ts, elev):
    return [top_to_bottom(t["pts"], elev) for t in ts if len(t["pts"]) >= 4]


def fold(name):
    """A last, looser form of a run name: no accents, and no part number ("Mauduit - 2" is a part of Mauduit)."""
    import re
    import unicodedata
    s = re.sub(r"\s+-\s+\d+$", "", name or "")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", s)


def snapshot_lookup(snap):
    """f(map run name) -> the resort's rating for it (None when the resort does not list it), using the same name
    matching as the rating check (tools/official_ratings.py): Upper/Lower, &/and, accents, piste numbers."""
    runs, bb = {}, []
    for r in snap.get("runs", []):
        if r.get("rating") is None:
            continue
        if r["name"] not in runs or r["rating"] > runs[r["name"]]:
            runs[r["name"]] = r["rating"]
        if r.get("bb"):
            bb.append(r["name"])
    find = OR.lookup({"runs": runs, "blue_black": bb})
    nums = {r["number"]: r["rating"] for r in snap.get("runs", []) if r.get("number") and r.get("rating") is not None}

    several = {}                       # one name, several ratings: two runs in different areas of the resort
    for r in snap.get("runs", []):
        if r.get("rating") is not None:
            several.setdefault(OR.loose(r["name"]), set()).add(r["rating"])
    folded = {}
    for n, d in runs.items():
        folded[fold(n)] = max(d, folded.get(fold(n), -1))

    def f(name, ref=None):
        hit = find(name)
        if hit is None and nums:
            hit = OR.by_number({"numbers": nums}, name, ref)
        if hit is None and fold(name) in folded:
            hit = (folded[fold(name)], False)
        return hit
    f.several = lambda name: sorted(several.get(OR.loose(name), ())) if len(several.get(OR.loose(name), ())) > 1 else []
    return f


def compare(R, snap, off, cfg, elev, today=None):
    """The whole comparison for one mountain. Returns the result written to tools/bulk/results/confidence/<id>.json."""
    scheme = map_scheme(R)
    labels = COLOUR if scheme == "colour" else NA
    same_scheme = (snap.get("scheme") or scheme) == scheme
    find = snapshot_lookup(snap if same_scheme else {"runs": []})
    shown, hidden, also_only = {}, {}, {}
    for t in R["trails"]:
        if not t.get("name"):
            continue
        (hidden if t.get("hide") else shown).setdefault(t["name"], []).append(t)
    for t in R["trails"]:
        for n in t.get("also") or []:
            if n not in shown and not t.get("hide"):
                also_only.setdefault(n, []).append(t["name"])

    # the resort's runs, by the map name they match
    status, areas, their_lines, matched = {}, {}, {}, set()
    names_on_map = set(shown) | set(hidden) | set(also_only)
    by_key = {}
    for n in names_on_map:
        by_key.setdefault(OR.key(n), n)
        by_key.setdefault("~" + OR.loose(n), n)
        by_key.setdefault("^" + fold(n), n)
    same_as = off.get("same_as", {})
    explained = set(same_as) | set(off.get("not_runs", {})) | set(off.get("elsewhere", {}))
    missing = []
    for r in snap.get("runs", []):
        n = r["name"]
        m = same_as.get(n) or by_key.get(OR.key(n)) or by_key.get("~" + OR.loose(n)) or by_key.get("^" + fold(n))
        if m is None and r.get("number"):
            m = next((x for x in names_on_map if OR.number_of(x) == r["number"].lower()), None)
        if m is None:
            if n not in explained and r.get("rating") is not None:
                missing.append({"run": n, "rating": labels[r["rating"]] if same_scheme and r["rating"] < len(labels) else r["rating"],
                                "status": r.get("status", "unknown"), "area": r.get("area")})
            continue
        matched.add(m)
        if r.get("status", "unknown") != "unknown" or m not in status:
            status[m] = r.get("status", "unknown")
        if r.get("area"):
            areas[m] = r["area"]
        if r.get("coords") and len(r["coords"]) >= 2:
            kind = snap["sources"][r.get("src", 0)]
            their_lines.setdefault(m, {"kind": kind, "lines": []})["lines"].append(r["coords"])

    # coordinates: surveyed (metres) or picture (order only)
    proj = R.get("proj")
    surveyed, picture = {}, {}
    for n, v in their_lines.items():
        k = v["kind"]
        acc = k.get("accuracy_m")
        if k.get("coords") == "surveyed" and proj:
            g = [np.array([to_local(proj, c[0], c[1]) for c in ln]) for ln in v["lines"]]
            g = [top_to_bottom(a.ravel(), elev) for a in g]
            (surveyed if (acc or 15) <= PICTURE_ABOVE else picture)[n] = {"lines": g, "acc": acc or 15, "ground": True}
        elif k.get("coords") == "picture":
            g = [np.array(ln, dtype=float) for ln in v["lines"]]
            g = [a if a[0, 1] <= a[-1, 1] else a[::-1] for a in g]      # a picture's top is the top of the mountain
            picture[n] = {"lines": g, "ground": False}
    ours = {n: run_lines(ts, elev) for n, ts in shown.items()}
    ours = {n: v for n, v in ours.items() if v}
    shift, shift_note = feed_shift([(ours[n], surveyed[n]["lines"]) for n in surveyed if n in ours])
    geo = {}
    for n, v in surveyed.items():
        if n not in ours:
            continue
        tol = max(TOL_MIN, 1.5 * v["acc"])
        m = metres(ours[n], v["lines"], tol, shift)
        if not m:
            continue
        m["tol"] = tol
        m["verdict"] = ("on" if m["p90"] <= tol and min(m["ours_on_theirs"], m["theirs_on_ours"]) >= 0.8
                        else "near" if m["median"] <= tol else "off")
        if m["verdict"] != "on":                  # is it lying on the resort's line for another run?
            for o, w in surveyed.items():
                if o == n:
                    continue
                d = [nearest(p, [a - np.array(shift) for a in w["lines"]])[0] for p in samples(ours[n], 20.0)]
                if d and float(np.median(d)) <= tol and float(np.median(d)) < 0.5 * m["median"]:
                    m["on_other"] = o
                    m["verdict"] = "off"
                    break
        geo[n] = m
    pic_order, mirrored, npairs = {}, None, 0
    for ground in (True, False):                  # ground coordinates cannot be mirrored; a picture can
        grp = {n: longest(v["lines"]) for n, v in picture.items() if v["ground"] == ground and n in ours}
        if len(grp) >= 2:
            o, mir, k = order_pairs({n: longest(ours[n]) for n in grp}, grp, False if ground else None)
            pic_order.update(o)
            npairs += k
            mirrored = mir if not ground else mirrored
    hand_order = LC.order_findings(R, cfg, elev) if cfg.get("run_order") and elev.h is not None else {}

    rows, problems = [], []
    exact_keys = {OR.key(r["name"]) for r in snap.get("runs", [])}
    for n in sorted(shown, key=str.lower):
        ts = shown[n]
        mine = our_rating(ts, scheme)
        hit = find(n, next((t.get("ref") for t in ts if t.get("ref")), None))
        for a in {a for t in ts for a in (t.get("also") or [])}:      # a stretch with two names takes the harder one
            h2 = find(a)
            if h2 and (hit is None or h2[0] > hit[0]) and mine is not None and h2[0] <= mine:
                hit = h2
        listed = n in matched or hit is not None or any(t.get("ok") for t in ts)
        reasons, rating_grade, pos_grade, exist_ok, unof = [], 2, 2, True, False

        # --- does the resort show it?
        if n in matched or hit is not None:
            st = status.get(n, "unknown")
            reasons.append("the resort shows it" + (f" ({st} today)" if st != "unknown" else ""))
        elif any(t.get("ok") for t in ts):
            reasons.append("on the resort's stored list (not in today's snapshot)")
        elif all(t.get("unl") for t in ts):
            reasons.append("connecting piece: not named on the resort's list")
        elif all(t.get("unof") or t.get("unl") for t in ts):
            unof = True
            reasons.append("drawn faded as 'not on the resort's trail map' (one source says so; a second is needed to hide it)")
        elif n in (off.get("confirm") or {}):
            reasons.append("kept by hand (official json `confirm`): " + str(off["confirm"][n])[:80])
        else:
            exist_ok = False
            reasons.append("shown, but the resort does not list it")
            problems.append({"run": n, "what": "shown, but not on the resort's list and not a connecting piece"})

        # --- rating
        theirs = hit[0] if hit else None
        sev = find.several(n) if same_scheme else []
        pieces = {(t.get("c") if scheme == "colour" else t.get("d")) for t in ts}
        if mine is None:
            rating_grade = 1
            reasons.append("no rating on the map")
        elif any(t.get("u") for t in ts):
            rating_grade = 1
            reasons.append("rating is a guess (no rating in any source)")
        elif theirs is not None and theirs > mine and mine in sev and (OR.key(n) not in exact_keys or len(pieces) >= len(sev)):
            rating_grade = 2
            reasons.append(f"the resort has {len(sev)} runs of this name ({', '.join(labels[int(x)] for x in sev)}); this one is rated "
                           f"{labels[int(mine)]}: check on the resort's map that it is the easier one")
        elif theirs is not None and theirs > mine:
            rating_grade = 0
            reasons.append(f"rating EASIER than the resort's: map {labels[int(mine)]}, resort {labels[int(theirs)]}")
            problems.append({"run": n, "what": f"rated easier than the resort: map {labels[int(mine)]}, resort {labels[int(theirs)]}"})
        elif theirs is not None and theirs < mine:
            rating_grade = 2
            reasons.append(f"rating harder than the resort's ({labels[int(mine)]} against {labels[int(theirs)]}): safe, but look why")
        elif theirs is not None:
            rating_grade = 3
            reasons.append(f"rating {labels[int(mine)]} as the resort's")
        elif any(t.get("ok") for t in ts):
            rating_grade = 3
            reasons.append(f"rating {labels[int(mine)]} from the resort's stored list")
        else:
            reasons.append(f"rating {labels[int(mine)]} from OpenStreetMap (the resort does not rate it)")

        # --- position
        lines = ours.get(n, [])
        total = sum(length(a) for a in lines) or 1.0
        photo = sum(length(top_to_bottom(t["pts"], elev)) for t in ts if t.get("w") and len(t["pts"]) >= 4) / total
        traced = sum(length(top_to_bottom(t["pts"], elev)) for t in ts if t.get("traced") and len(t["pts"]) >= 4) / total
        tree = any(LC.is_tree_run(t, cfg) for t in ts)
        climb = max((LC.climb(t["pts"], elev) for t in ts if len(t["pts"]) >= 4), default=0.0) if elev.h is not None else None
        pos = {"photo_share": round(photo, 2), "hand_drawn_share": round(traced, 2), "tree_run": tree,
               "climb_m": None if climb is None else round(climb, 1)}
        if n in geo:
            g = geo[n]
            pos["resort_line"] = g
            if g["verdict"] == "on":
                pos_grade = 3
                reasons.append(f"line within {g['p90']:.0f} m of the resort's own line (90% of points; limit {g['tol']:.0f} m)")
            elif g["verdict"] == "near":
                pos_grade = 2
                reasons.append(f"line near the resort's own (median {g['median']:.0f} m) but {g['p90']:.0f} m off in places, or "
                               f"not the same length ({int(g['theirs_on_ours'] * 100)}% of the resort's line is covered)")
            else:
                pos_grade = 0
                reasons.append((f"line lies on the resort's line for {g['on_other']}" if g.get("on_other") else
                                f"line {g['median']:.0f} m from the resort's own (median; limit {g['tol']:.0f} m)"))
                problems.append({"run": n, "what": reasons[-1]})
        else:
            o = pic_order.get(n)
            h = hand_order.get(n)
            order_ok = None
            if o and (o["agree"] or o["differ"]):
                order_ok = not o["differ"]          # one neighbour on the wrong side is enough for a person to look
                pos["order"] = o
                reasons.append(("order among its neighbours as on the resort's map (" + ", ".join(o["agree"][:4]) + ")") if order_ok
                               else "order differs from the resort's map against " + ", ".join(o["differ"][:4]))
            if h:
                pos["order_list"] = {"status": h["status"], "why": h.get("why", "")}
                order_ok = (h["status"] == "ok") if order_ok is None else (order_ok and h["status"] == "ok")
                reasons.append("in order in the trail-map list (run_order)" if h["status"] == "ok" else f"trail-map list (run_order): {h['why']}")
            if order_ok is False:
                pos_grade = 0
                problems.append({"run": n, "what": "order among neighbouring runs differs from the resort's map"})
            elif climb is not None and climb > CLIMB_LIMIT:
                pos_grade = 1
                reasons.append(f"climbs {climb:.0f} m on the LiDAR: part of the line is not where the run is")
            elif tree:
                if order_ok:
                    pos_grade = 2
                    reasons.append("tree run: no visible cut, placed by its neighbours' order")
                else:
                    pos_grade = 1 if traced > 0.5 else 2
                    reasons.append("tree run: no visible cut" + (", drawn by hand" if traced > 0.5 else ", OpenStreetMap line")
                                   + "; its order among neighbours is not yet read from the resort's map")
            elif photo >= PHOTO_SHARE:
                pos_grade = 3
                reasons.append(f"found on its cut strip in the aerial photo ({int(photo * 100)}% of its length)")
            elif traced > 0.5:
                pos_grade = 1
                reasons.append("drawn by hand from the trail map; not confirmed on the aerial photo")
            else:
                pos_grade = 2
                reasons.append("OpenStreetMap line that runs downhill; no independent check of its position"
                               + (f" (photo found {int(photo * 100)}% of it)" if photo > 0 else ""))

        conf = "high" if rating_grade == 3 and pos_grade == 3 and exist_ok else \
            "low" if rating_grade <= 1 or pos_grade <= 1 or not exist_ok or unof else "medium"
        rows.append({"run": n, "confidence": conf, "rating": None if mine is None else labels[int(mine)],
                     "resort_rating": None if theirs is None else labels[int(theirs)],
                     "status": status.get(n, "unknown"), "listed": bool(listed), "position": pos, "reasons": reasons})

    for n, ts in sorted(hidden.items()):
        if n in shown:
            continue
        if n in matched:
            st = status.get(n, "unknown")
            problems.append({"run": n, "what": f"the resort shows it ({st}); the map hides it: {str(ts[0].get('hide'))[:140]}"})
    for n, hosts in sorted(also_only.items()):
        if n in matched:
            problems.append({"run": n, "what": f"the resort lists it as a run; the map draws it only as a second name on {', '.join(sorted(set(hosts)))}: "
                                               f"check the resort's map shows one line there, not two"})
    for m in missing:
        problems.append({"run": m["run"], "what": f"the resort shows it ({m['rating']}, {m['status']}); it is not on the map"})

    count = {k: sum(1 for r in rows if r["confidence"] == k) for k in ("high", "medium", "low")}
    srcs = [{k: s.get(k) for k in ("kind", "arg", "state", "coords", "accuracy_m", "robots", "why", "read_on") if s.get(k) is not None}
            for s in snap.get("sources", [])]
    return {"id": R.get("id"), "name": R.get("name"), "checked": today or datetime.date.today().isoformat(),
            "snapshot_taken": snap.get("taken"), "sources": srcs, "scheme": scheme,
            "position_evidence": {"surveyed_runs": len(geo), "feed_shift": shift_note, "picture_pairs": npairs, "picture_mirrored": mirrored,
                                  "order_lists": len(cfg.get("run_order", [])), "terrain": elev.h is not None},
            "runs": len(rows), "confidence": count, "problems": problems, "missing": missing, "rows": rows}


# ------------------------------------------------------------------ command line
def load_opt(path):
    return json.load(open(path)) if os.path.exists(path) else {}


def run(a):
    data = a.data or os.path.join(ROOT, "public", "data")
    official = a.official or os.path.join(HERE, "official")
    config = a.config or os.path.join(HERE, "resorts")
    R = json.load(open(os.path.join(data, a.rid, "resort.json")))
    snap_path = a.snapshot or os.path.join(official, f"{a.rid}.snapshot.json")
    if not os.path.exists(snap_path):
        sys.exit(f"no snapshot {snap_path}: run python3 tools/resort_snapshot.py take {a.rid}")
    out = compare(R, json.load(open(snap_path)), load_opt(os.path.join(official, f"{a.rid}.json")),
                  load_opt(os.path.join(config, f"{a.rid}.json")), LC.Terrain(R, os.path.join(data, a.rid, "terrain.bin")))
    dest = a.json or os.path.join(RESULTS, f"{a.rid}.json")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
        f.write("\n")
    c = out["confidence"]
    print(f"{a.rid}: {out['runs']} named runs: {c['high']} high, {c['medium']} medium, {c['low']} low; {len(out['problems'])} to look at "
          f"-> {os.path.relpath(dest)}")
    for p in out["problems"][:a.show]:
        print(f"  - {p['run']}: {p['what']}")
    if len(out["problems"]) > a.show:
        print(f"  ... and {len(out['problems']) - a.show} more in the file")
    return 1 if a.strict and out["problems"] else 0


def table(ids):
    files = sorted(f for f in os.listdir(RESULTS) if f.endswith(".json")) if os.path.isdir(RESULTS) else []
    print("| Mountain | Checked | Resort data used | Named runs | High | Medium | Low | To look at |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for f in files:
        r = json.load(open(os.path.join(RESULTS, f)))
        if ids and r["id"] not in ids:
            continue
        src = "; ".join(f"{s['kind']}{' (' + s['state'] + ')' if s.get('state') != 'read' else ''}" for s in r["sources"])
        c = r["confidence"]
        print(f"| {r.get('name') or r['id']} (`{r['id']}`) | {r['checked']} | {src} | {r['runs']} | {c['high']} | {c['medium']} | {c['low']} | {len(r['problems'])} |")
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["run", "table"])
    ap.add_argument("rid", nargs="*")
    ap.add_argument("--snapshot"), ap.add_argument("--json"), ap.add_argument("--data"), ap.add_argument("--official"), ap.add_argument("--config")
    ap.add_argument("--strict", action="store_true", help="exit 1 when anything needs a look")
    ap.add_argument("--show", type=int, default=12)
    a = ap.parse_args(argv)
    if a.cmd == "table":
        return table(a.rid)
    if len(a.rid) != 1:
        ap.error("run needs one mountain id")
    a.rid = a.rid[0]
    return run(a)


if __name__ == "__main__":
    sys.exit(main())
