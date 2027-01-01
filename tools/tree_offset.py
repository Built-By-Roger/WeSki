#!/usr/bin/env python3
"""Does a whole map lie beside its cut runs? Asks the map's own tree cover, needs no download and no photo.

canopy.z8 (tools/build_canopy.py) is read by longitude and latitude, so it does not move with a config's "shift_m".
The mean tree cover along the runs (not glades, not hidden) and along the lifts is taken for every move of the
lines up to 30 m; only points with forest near them count. Lines that lie on their lanes have the lowest cover at
or near no move at all.

A pointer, not the proof: the tree data itself can sit about 12 m off in one region (four Austrian maps do). Before a
"shift_m" is set or taken out, a second source must agree (docs/LINE_ACCURACY.md, "Whole-map offset").

usage: tree_offset.py <id> [<id> ...]        reads public/data/<id>/
"""
import gzip
import json
import os
import struct
import sys

import numpy as np

REACH, STEP, NEAR, FOREST = 30, 3, 30, 0.25
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_canopy(path):
    """(cover 0-1 as rows south to north, cell in metres) from a canopy.z8 file."""
    b = gzip.open(path).read()
    if b[:4] != b"SWC1":
        raise ValueError(f"{path} is not a canopy grid")
    w, h, cell = struct.unpack("<IIf", b[4:16])
    return np.frombuffer(b, "u1", w * h, 16).reshape(h, w) / 255, cell


def sample(cover, cell, x, y):
    """Cover at the points, bilinear; cell i has its middle at (i + 0.5) * cell metres."""
    u, v = np.asarray(x) / cell - 0.5, np.asarray(y) / cell - 0.5
    h, w = cover.shape
    u, v = np.clip(u, 0, w - 1.001), np.clip(v, 0, h - 1.001)
    i, j = u.astype(int), v.astype(int)
    a, b = u - i, v - j
    return ((1 - a) * (1 - b) * cover[j, i] + a * (1 - b) * cover[j, i + 1]
            + (1 - a) * b * cover[j + 1, i] + a * b * cover[j + 1, i + 1])


def points(lines, step=10.0):
    """Points every `step` metres along lines given as flat [x, y, x, y, ...] lists."""
    out = []
    for flat in lines:
        p = np.asarray(flat, float).reshape(-1, 2)
        for a, b in zip(p, p[1:]):
            n = max(1, int(round(np.hypot(*(b - a)) / step)))
            out.append(a + (b - a) * ((np.arange(n) + 0.5) / n)[:, None])
    return np.concatenate(out) if out else np.zeros((0, 2))


def best_move(cover, cell, pts):
    """{"n", "live", "best", "move": (east, north), "at": {(east, north): cover}} or None without forest near."""
    near = np.mean([sample(cover, cell, pts[:, 0] + dx, pts[:, 1] + dy)
                    for dx in (-NEAR, 0, NEAR) for dy in (-NEAR, 0, NEAR)], axis=0) if len(pts) else np.zeros(0)
    pts = pts[near > FOREST]
    if not len(pts):
        return None
    r = range(-REACH, REACH + 1, STEP)
    at = {(dx, dy): float(sample(cover, cell, pts[:, 0] + dx, pts[:, 1] + dy).mean()) for dx in r for dy in r}
    move = min(at, key=lambda m: (round(at[m], 4), abs(m[0]) + abs(m[1])))
    return {"n": len(pts), "live": at[0, 0], "best": at[move], "move": move, "at": at}


def check(resort, cover, cell):
    runs = [t["pts"] for t in resort["trails"] if not t.get("hide") and not t.get("glade")]
    lifts = [t["pts"] for t in resort["lifts"] if not t.get("hide")]
    return {"runs": best_move(cover, cell, points(runs)), "lifts": best_move(cover, cell, points(lifts))}


def main(ids):
    for rid in ids:
        d = f"{ROOT}/public/data/{rid}"
        got = check(json.load(open(f"{d}/resort.json")), *read_canopy(f"{d}/canopy.z8"))
        cfg = f"{ROOT}/tools/resorts/{rid}.json"
        shift = json.load(open(cfg)).get("shift_m") if os.path.exists(cfg) else None
        print(rid + (f"  (shift_m {shift})" if shift else ""))
        for what, g in got.items():
            if not g:
                print(f"  {what:5s} no forest near")
                continue
            undone = g["at"].get((-shift[0], -shift[1])) if shift else None
            print(f"  {what:5s} tree cover {g['live']:.2f} as it is" + (f", {undone:.2f} without the shift" if undone is not None else "")
                  + f", lowest {g['best']:.2f} at {g['move'][0]:+d} m east, {g['move'][1]:+d} m north ({g['n']} points)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
