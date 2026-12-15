#!/usr/bin/env python3
"""Match map runs to a resort's numbered pistes by position, for Intermaps resorts whose OpenStreetMap runs carry no
piste number (docs/TRAIL_RATINGS.md, "Numbered runs").

  position_match.py <id> <intermaps map> [--write] [--show]

The resort's interactive map (winter.intermaps.com/<map>/) draws each piste and lift on its panorama
(image/<map>_srm/svg/R.svg and L.svg, ids R_<slope id> and L_<lift id>). The panorama is a drawing, not a map, so it
is tied to the ground with the lifts, which are named on both: each drawn lift's two end stations are paired with the
ends of our lift of that name, and a thin-plate spline through those pairs carries every drawn piste onto our map.
The leave-one-out error of the anchors is printed: it says how far a drawn point can be off.

A map run is matched only when it is sure:
  - most of its points (80%) lie within NEAR metres of drawn pistes, and every drawn piste it lies on has one colour
    (a run along 2a black and 2b blue matches neither, unless --harder: then it takes the harder piece and is
    listed as such);
  - its name, when it has one, agrees with the piste's name ("Schaidberg" for "2a Schaidberg"); a different name is
    never matched;
  - no other drawn piste of another colour runs within NEAR metres of its middle half.
--write stores the sure matches in tools/official/<id>.json as "ways": {osm way id: [numbers]}; build_zones.py treats
them like an OpenStreetMap ref, so they also never make a run easier than OpenStreetMap rates it.
"""
import json
import math
import os
import re
import sys
import urllib.request

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import official_ratings as orat  # noqa: E402

NEAR = 60.0     # metres
UA = {"User-Agent": "weski-build"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8")


def path_points(d):
    """Points along an SVG path (M/L/H/V/C/S/Q/Z, absolute or relative); curves sampled at 8 steps."""
    toks = re.findall(r"[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?", d)
    out, i, cmd, x, y, sx, sy = [], 0, None, 0.0, 0.0, 0.0, 0.0
    num = lambda: float(toks[i])
    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                x, y = sx, sy; out.append((x, y)); continue
        rel = cmd.islower()
        c = cmd.upper()
        n = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2}[c]
        v = [float(t) for t in toks[i:i + n]]; i += n
        if c == "H":
            x = v[0] + (x if rel else 0); out.append((x, y)); continue
        if c == "V":
            y = v[0] + (y if rel else 0); out.append((x, y)); continue
        if rel:
            v = [v[k] + (x if k % 2 == 0 else y) for k in range(n)]
        if c in "ML T":
            x, y = v[0], v[1]
            if c == "M":
                sx, sy = x, y
                cmd = "l" if rel else "L"
            out.append((x, y))
        else:
            p0 = (x, y)
            ctrl = [(v[k], v[k + 1]) for k in range(0, n, 2)]
            pts = [p0] + ctrl
            for s in range(1, 9):
                t = s / 8
                if len(pts) == 4:
                    px = (1 - t) ** 3 * pts[0][0] + 3 * (1 - t) ** 2 * t * pts[1][0] + 3 * (1 - t) * t * t * pts[2][0] + t ** 3 * pts[3][0]
                    py = (1 - t) ** 3 * pts[0][1] + 3 * (1 - t) ** 2 * t * pts[1][1] + 3 * (1 - t) * t * t * pts[2][1] + t ** 3 * pts[3][1]
                else:
                    px = (1 - t) ** 2 * pts[0][0] + 2 * (1 - t) * t * pts[1][0] + t * t * pts[2][0]
                    py = (1 - t) ** 2 * pts[0][1] + 2 * (1 - t) * t * pts[1][1] + t * t * pts[2][1]
                out.append((px, py))
            x, y = ctrl[-1]
    return out


def groups(svg, prefix):
    """{id: (path points, end circles)} for each drawn piste or lift."""
    res = {}
    for m in re.finditer(rf'<g id="({prefix}_\d+)_path">(.*?)</g>', svg, re.S):
        pts = []
        for d in re.findall(r'\sd="([^"]+)"', m.group(2)):
            pts += path_points(d)
        res.setdefault(m.group(1), [[], []])[0] += pts
    for m in re.finditer(rf'<g id="({prefix}_\d+)_icon">(.*?)</g>', svg, re.S):
        ends = [(float(a), float(b)) for a, b, r in re.findall(r'cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"', m.group(2)) if float(r) < 4]
        if m.group(1) in res:
            res[m.group(1)][1] = ends
    return res


class TPS:
    def __init__(self, src, dst, reg=1e-3):
        self.src = np.asarray(src, float)
        n = len(src)
        K = self.k(self.src, self.src) + reg * np.eye(n)
        P = np.hstack([np.ones((n, 1)), self.src])
        A = np.zeros((n + 3, n + 3)); A[:n, :n] = K; A[:n, n:] = P; A[n:, :n] = P.T
        b = np.zeros((n + 3, 2)); b[:n] = dst
        self.w = np.linalg.solve(A, b)

    @staticmethod
    def k(a, b):
        r = np.sqrt(((a[:, None, :] - b[None, :, :]) ** 2).sum(-1))
        with np.errstate(divide="ignore", invalid="ignore"):
            return np.nan_to_num(r * r * np.log(r))

    def __call__(self, p):
        p = np.asarray(p, float)
        n = len(self.src)
        return self.k(p, self.src) @ self.w[:n] + np.hstack([np.ones((len(p), 1)), p]) @ self.w[n:]


def lift_name(s):
    s = re.sub(r"^\d+[a-z]?\s+", "", s.lower()).replace("ß", "ss")
    s = re.sub(r"(bahn|lift|-bahn|sessellift|express)\b", "", s)
    return re.sub(r"[^a-z0-9äöü]", "", s.replace(" i", "1").replace(" ii", "2"))


def seg_dist(p, line):
    a, b = line[:-1], line[1:]
    v = b - a
    L = (v ** 2).sum(1)
    t = np.clip(((p[None, :] - a) * v).sum(1) / np.where(L == 0, 1, L), 0, 1)
    q = a + v * t[:, None]
    return float(np.sqrt(((q - p) ** 2).sum(1)).min())


def main(a):
    rid, imap = a[0], a[1]
    harder = "--harder" in a
    base = f"https://winter.intermaps.com/{imap}"
    data = json.loads(get(f"{base}/data?lang=de"))
    root = f"https://winter.intermaps.com/image/{imap}_srm/svg"
    try:
        lifts_svg, runs_svg = groups(get(f"{root}/L.svg"), "L"), groups(get(f"{root}/R.svg"), "R")
    except OSError as e:
        sys.exit(f"{rid}: no drawn overlay at {root} ({e}); find its path in the page at {base}/")
    R = json.load(open(f"{HERE}/../public/data/{rid}/resort.json"))
    P = lambda f: np.array(f["pts"], float).reshape(-1, 2)

    # anchors: drawn lift ends <-> our lift ends (top = the end drawn higher up)
    ours = {}
    for L in R["lifts"]:
        ours.setdefault(lift_name(L["name"]), []).append(L)
    src, dst, used = [], [], []
    for l in data["lifts"]:
        g = lifts_svg.get(l["id"])
        cand = ours.get(lift_name(l["popup"].get("title") or ""))
        if not g or len(g[1]) != 2 or not cand or len(cand) != 1:
            continue
        lo, hi = sorted(g[1], key=lambda e: -e[1])          # bigger y = lower on the picture
        q = P(cand[0])
        src += [lo, hi]; dst += [q[0], q[-1]]
        used.append(cand[0]["name"])
    if len(src) < 8:
        sys.exit(f"{rid}: only {len(src) // 2} lifts paired, too few to place the drawing")
    tps = TPS(src, dst)
    err = []
    for i in range(len(src)):
        t = TPS(src[:i] + src[i + 1:], dst[:i] + dst[i + 1:])
        err.append(float(np.hypot(*(t([src[i]])[0] - dst[i]))))
    print(f"{rid}: {len(used)} lifts paired; anchor error (leave one out) median {np.median(err):.0f} m, "
          f"90% {np.percentile(err, 90):.0f} m")

    if np.median(err) > NEAR:
        sys.exit(f"{rid}: the drawing cannot be placed closely enough (median anchor error over {NEAR:.0f} m): "
                 "no matches by position; read the trail map instead")

    slopes = {}
    for s in data["slopes"]:
        g = runs_svg.get(s["id"])
        p = s["popup"]
        c = orat.intermaps_colour(p)
        num = (p.get("number") or "").strip().lower()
        title = (p.get("title") or "").strip()
        m = re.match(r"^(\d+[a-z]?)(?:\s|$)", title.lower())
        if not re.fullmatch(r"\d+[a-z]?", num):
            num = m.group(1) if m else ""
        if g and g[0] and c is not None and num:
            slopes[s["id"]] = (num, orat.unnumbered(title), c, tps(g[0]))

    found, unsure = {}, []
    for T in R["trails"]:
        if T.get("hide") or not T.get("osm") or T.get("len", 0) < 40:
            continue
        q = P(T)
        q = q[np.linspace(0, len(q) - 1, min(len(q), 30)).astype(int)]
        near = {}
        for sid, (num, nm, c, line) in slopes.items():
            ds = [seg_dist(p, line) for p in q]
            near[sid] = ds
        hits = {sid for sid, ds in near.items() if sum(d < NEAR for d in ds) >= 0.3 * len(ds)}
        covered = sum(1 for k in range(len(q)) if any(near[s][k] < NEAR for s in hits)) / len(q)
        mid = range(len(q) // 4, max(len(q) // 4 + 1, 3 * len(q) // 4))
        rivals = {sid for sid, ds in near.items() if sid not in hits and any(ds[k] < NEAR for k in mid)}
        cols = {slopes[s][2] for s in hits}
        why = None
        if not hits or covered < 0.8:
            why = f"only {covered:.0%} of it on drawn pistes"
        elif len(cols) > 1 and not harder:
            why = "lies on pistes of different colours: " + ", ".join(sorted(slopes[s][0] for s in hits))
        elif {slopes[s][2] for s in rivals} - cols:
            why = "a piste of another colour runs close by: " + ", ".join(sorted(slopes[s][0] for s in rivals))
        elif T["name"] and not any(orat.key(T["name"]) == orat.key(slopes[s][1]) or orat.loose(T["name"]) in orat.loose(slopes[s][1])
                                   or orat.loose(slopes[s][1]) in orat.loose(T["name"]) for s in hits):
            why = "its name differs from " + ", ".join(sorted(f"{slopes[s][0]} {slopes[s][1]}" for s in hits))
        if why:
            unsure.append((T["name"], T["osm"], why))
            continue
        found[str(T["osm"])] = sorted({slopes[s][0] for s in hits}, key=lambda n: (int(re.match(r"\d+", n).group()), n))
    for o, nums in found.items():
        T = next(t for t in R["trails"] if str(t.get("osm")) == o)
        print(f"  sure: {T['name'] or '(no name)'} osm {o} -> {', '.join(nums)}")
    if "--show" in a:
        for n, o, why in unsure:
            print(f"  not matched: {n or '(no name)'} osm {o}: {why}")
    print(f"  {len(found)} runs matched by position, {len(unsure)} left unmatched")
    if "--write" in a:
        p = f"{HERE}/official/{rid}.json"
        off = json.load(open(p))
        off["ways"] = found
        off["ways_note"] = (f"Map runs with no piste number in OpenStreetMap, matched to the resort's numbered pistes by "
                            f"position (tools/position_match.py {rid} {imap}: the resort's drawn pistes placed on the "
                            f"ground through {len(used)} lifts, anchor error median {np.median(err):.0f} m); only sure "
                            f"matches are kept, and they never make a run easier than OpenStreetMap rates it")
        json.dump(off, open(p, "w"), indent=1, ensure_ascii=False)
        open(p, "a").write("\n")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1:])
