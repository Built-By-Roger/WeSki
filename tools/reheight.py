#!/usr/bin/env python3
"""Put better heights under a built map, without OpenStreetMap (issue #1069, docs/TERRAIN_SOURCES.md).

  python3 tools/reheight.py <map folder> <new folder> --source "<credit>" --res <metres> <dem.tif> [<dem.tif> ...]

Runs, lifts, names, colours, joins and ids stay as they are. What the build measures from heights is measured again: the
height grid, the ends of runs and lifts, the points of the directions network and the summary. It also writes shape.z8,
the ground's finer shape for the screen. Each GeoTIFF (tools/fetch_dem.py) fills only what the ones before it leave
open; where none has data the old heights stay, blended in over BLEND cells so no step shows.

A rating never gets easier here. A run the resort rates (ok), the owner rated (own) or OpenStreetMap rates keeps its
level, unless the steepness check (tools/steepness.py) raises it. A guessed level (u) follows the new slope only when that is
harder; both kinds are listed, and so is every run or ski join that now climbs and lift that now goes down, for a person to
look at. The new folder is never the old one, and holds the directions inside resort.json.
"""
import argparse
import gzip
import json
import math
import os
import shutil
import struct
import subprocess
import sys
import tempfile

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

import ski_joins
import steepness
from build_data import repair_edges, summary_of

NODATA = -999999.0
BLEND = 8              # grid cells over which new heights give way to the old ones at the edge of their cover
WHOLE = 0.99           # share of the grid new heights must cover before the map stops counting as 30 m
SHAPE_CELL = 8.0       # metres a pixel of shape.z8
SHAPE_STEP = 1 / 32    # slope (metres up per metre along) in one step of a shape.z8 byte
HERE = os.path.dirname(os.path.abspath(__file__))


def read(dems, transform, crs, shape):
    """Mean height in each cell (row 0 = south), nan where no file has data."""
    out = np.full(shape, np.nan)
    for path in dems:
        part = np.full(shape, NODATA, dtype="float32")
        with rasterio.open(path) as src:
            reproject(rasterio.band(src, 1), part, dst_transform=transform, dst_crs=crs, dst_nodata=NODATA,
                      src_nodata=NODATA if src.nodata is None else src.nodata, resampling=Resampling.average)
        m = np.isnan(out) & (part > -1000) & (part < 9000)
        out[m] = part[m]
    return out[::-1]


def cover_weight(have, width=BLEND):
    """1 where the new heights hold, falling to 0 over `width` cells towards ground they do not cover."""
    w, cur = np.zeros(have.shape), have
    for _ in range(width):
        w += cur
        p = np.pad(cur, 1, constant_values=True)
        cur = cur & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    return w / width


def upsample(a, at_y, at_x):
    """Bilinear values of a grid at fractional rows and columns."""
    ny, nx = a.shape
    y, x = np.clip(at_y, 0, ny - 1.001), np.clip(at_x, 0, nx - 1.001)
    j, i = y.astype(int), x.astype(int)
    v, u = (y - j)[:, None], (x - i)[None, :]
    rows = lambda k: a[k][:, i] * (1 - u) + a[k][:, i + 1] * u
    return rows(j) * (1 - v) + rows(j + 1) * v


def shape_of(fine, H, cell, px):
    """What the drawn grid leaves out of the ground's slope, east and north, as bytes (128 = nothing left out).
    fine: heights every px metres, the first one half a px inside the grid's south-west corner; nan where unknown."""
    ny, nx = fine.shape
    ys, xs = (np.arange(ny) + 0.5) * px / cell, (np.arange(nx) + 0.5) * px / cell
    out = []
    for axis in (1, 0):
        left = np.gradient(fine, px, axis=axis) - upsample(np.gradient(H, cell, axis=axis), ys, xs)
        out.append(np.clip(128 + np.round(np.nan_to_num(left) / SHAPE_STEP), 0, 255).astype(np.uint8))
    return out


def write_shape(path, east, north, px):
    """shape.z8 = gzip("SWF1", width, height, metres a pixel, east bytes, north bytes), rows from south to north."""
    ny, nx = east.shape
    with open(path, "wb") as f:
        f.write(gzip.compress(b"SWF1" + struct.pack("<IIf", nx, ny, px) + east.tobytes() + north.tobytes(), 9, mtime=0))


def relevel(T, old, scheme, H, cell):
    """Apply the level rules above to one run whose top and bot are new; old: (top, bot) before. Returns what to list."""
    if T.get("ok") or T.get("own"):
        return None
    d, base, why = T["d"], T["d"] - ("raised" in T), "raised by steepness"
    was, now = steepness.slope_level(*old, T["len"]), steepness.slope_level(T["top"], T["bot"], T["len"])
    if T.get("u") and now > was and now > base:
        base, why = now, "guessed level harder now"
    a = steepness.too_steep({**T, "d": base}, H, cell) if scheme == "us" else None
    level = base + bool(a)
    eased = T.get("u") and base == was and now < was
    if level < d or (level == d and eased):
        return f"level would be easier, kept: {d}, the new heights say {now if eased else level}"
    T["d"] = level
    T.pop("raised", None)
    if a:
        T["raised"] = round(a)
    if level == d:
        return None
    if scheme != "us":
        T["c"] = max(T.get("c", 0), level + 1)
    return f"{why}: {d} -> {level}" + (f" ({a:.0f} degrees)" if a else "")


def climbing_joins(R, was, H, old):
    """Ski joins that go up on the new heights H and did not on the old ones, or were marked before and still do. was: the nodes'
    old heights. Each names its two ends in the words of the config's "drop_links", and by place."""
    N, out, cell = R["graph"]["nodes"], [], R["grid"]["cell"]
    marked = {(j["a"], j["b"]) for j in R.get("climbing", [])}
    at, _ = ski_joins.places(R["graph"]["edges"], R["trails"], R.get("pois", []))
    words = lambda n: sorted(at.get(n, ())) + ["{},{}".format(*lonlat(R["proj"], *N[n][:2]))]
    for e in R["graph"]["edges"]:
        if e["k"] != "x":
            continue
        a, b = e["a"], e["b"]
        before, after = (ski_joins.climb(p, e["bi"]) if p else 0 for p in (
            ski_joins.profile(e["pts"], lambda x, y: float(steepness.height_at(h, cell, x, y))) for h in (old, H)))
        ends = not e["bi"] and N[b][2] - N[a][2] > 3
        if (ends and was[b] - was[a] <= 3 or any(after > m >= before for m in (ski_joins.JOIN_WALK_UP, ski_joins.JOIN_MAX_UP))
                or (a, b) in marked and (ends or after > ski_joins.JOIN_WALK_UP)):
            out.append({"a": a, "b": b, "up": round(after), "len": round(e["len"]), "from": words(a), "to": words(b)})
    return out


def join_line(j):
    use = "never use it" if j["up"] > ski_joins.JOIN_MAX_UP else "walk it" if j["up"] > ski_joins.JOIN_WALK_UP else "still ski it"
    return f"join climbs now: {' = '.join(j['from'])} -> {' = '.join(j['to'])}, {j['up']} m up over {j['len']} m, directions {use}"


def reheight(R, H, old):
    """Measure a map again on the heights H (metres, row 0 = south; old: the ones it had), in place. Returns the lines to look at."""
    G, look, scheme = R["grid"], [], R.get("scheme", "us")
    elev = lambda x, y: float(steepness.height_at(H, G["cell"], x, y))
    label = lambda T: f"{T.get('name') or 'no name'} (osm {T.get('osm')})"
    for T in R["trails"]:
        ends, p = (T["top"], T["bot"]), T["pts"]
        T["top"], T["bot"] = round(elev(p[0], p[1])), round(elev(p[-2], p[-1]))
        if T["bot"] > T["top"] + 3 and ends[1] <= ends[0] + 3:
            look.append(f"run climbs now: {label(T)}, {T['top']} m to {T['bot']} m")
        said = relevel(T, ends, scheme, H, G["cell"])
        if said:
            look.append(f"{said}: {label(T)}")
    for L in R["lifts"]:
        ends, p = (L["top"], L["bot"]), L["pts"]
        L["bot"], L["top"] = round(elev(p[0], p[1])), round(elev(p[-2], p[-1]))
        if L["top"] < L["bot"] and ends[0] >= ends[1]:
            look.append(f"lift goes down now: {label(L)}, {L['bot']} m to {L['top']} m")
    N = R["graph"]["nodes"]
    was = [n[2] for n in N]
    for n in N:
        n[2] = round(elev(n[0], n[1]), 1)
    joins = climbing_joins(R, was, H, old)
    look += map(join_line, joins)
    R.pop("climbing", None)
    if joins:
        R["climbing"] = joins         # tools/maps_r2.mjs does not push the map before each has a decision
    R["shape"] = 1           # tells the app that shape.z8 is there to fetch
    R["summary"].update(summary_of(R["trails"], R["lifts"], lambda x, y: lonlat(R["proj"], x, y)))
    return look


def with_directions(path):
    """The map in a folder with its directions inside, as the build writes it and push and preview expect it. A map
    copied from the live site has them beside it, in graph.json."""
    with open(f"{path}/resort.json") as f:
        R = json.load(f)
    if "graph" not in R and os.path.exists(f"{path}/graph.json"):
        with open(f"{path}/graph.json") as f:
            R["graph"] = json.load(f)
        R["graph"].pop("build", None), R.pop("build", None)      # the stamp of the old pair (tools/graph_split.mjs)
    if not (R.get("graph") or {}).get("nodes"):
        raise SystemExit(f"reheight.py: {path} has no directions, and a push would send it without any. Get the whole map: "
                         "node tools/maps_r2.mjs pull <id>")
    return R


def lonlat(P, x, y):
    """[latitude, longitude] of a place on the map (the same polynomial as the app's)."""
    a, b = x - P["xm"], y - P["ym"]
    v = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
    return [round(P[k + "0"] + sum(c * q for c, q in zip(P["c" + k], v)), 5) for k in ("lat", "lon")]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("map"), ap.add_argument("out"), ap.add_argument("dem", nargs="+")
    ap.add_argument("--source", required=True), ap.add_argument("--res", type=float, required=True)
    a = ap.parse_args()
    if os.path.exists(a.out) and os.path.samefile(a.map, a.out):
        raise SystemExit("reheight.py: write to a new folder, so the map can be compared with the old one")
    R = with_directions(a.map)
    G = R["grid"]
    nx, ny, cell = G["nx"], G["ny"], G["cell"]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([sys.executable, f"{HERE}/dem_from_built.py", a.map, f"{tmp}/old.tif"], check=True)
        with rasterio.open(f"{tmp}/old.tif") as src:
            old, tr, crs = src.read(1).astype(np.float64)[::-1], src.transform, src.crs
    new = read(a.dem, tr, crs, (ny, nx))
    have = ~np.isnan(new)
    share = float(have.mean())
    if share < 0.05:
        raise SystemExit(f"reheight.py: the new heights cover {share * 100:.1f}% of this map")
    w = cover_weight(have)
    H = np.where(have, np.nan_to_num(new) * w + old * (1 - w), old)
    for side, lines in repair_edges(H).items():
        print(f"edge of the terrain grid mended ({side} side, {lines} lines)")
    diff = np.abs(new - old)[have]
    print(f"new heights on {share * 100:.1f}% of the map; they differ from the old by {np.median(diff):.1f} m (middle), "
          f"{np.percentile(diff, 95):.1f} m (95%), {diff.max():.0f} m (most)")

    zmin = math.floor(H.min())
    q = np.round((H - zmin) * 10).astype("<u2")
    H = q / 10.0 + zmin
    G.update(zmin=zmin, zmax=round(float(H.max()), 1))
    before = R["summary"].copy()
    look = reheight(R, H, old)
    S, res = R["sources"], a.res
    for path in a.dem:
        with rasterio.open(path) as src:
            res = max(res, float(src.tags().get("res", 0)))
    if res > a.res:
        print(f"these heights are {res:g} m ground in places (a border tile of the terrain tiles): the map keeps that note")
    if share >= WHOLE:
        S["terrain"], S["terrainRes"] = f"{a.source} ({res:g} m)", res
    else:
        S["terrain"] = f"{a.source} ({res:g} m, {share * 100:.0f}% of the map); {S['terrain']}"

    os.makedirs(a.out, exist_ok=True)
    for f in ("surround.bin", "canopy.z8", "landcover.z8"):     # tied to the grid's size and place, which do not change
        if os.path.exists(f"{a.map}/{f}"):
            shutil.copy(f"{a.map}/{f}", f"{a.out}/{f}")
    q.tofile(f"{a.out}/terrain.bin")
    with open(f"{a.out}/resort.json", "w") as f:
        json.dump(R, f, separators=(",", ":"))
    W, D = (nx - 1) * cell, (ny - 1) * cell
    px = max(SHAPE_CELL, a.res)
    sw, sh = int(W // px), int(D // px)
    x0, y0 = tr.c + cell / 2, tr.f - (ny - 0.5) * cell            # the south-west grid point
    fine = read(a.dem, from_origin(x0, y0 + sh * px, px, px), crs, (sh, sw))
    write_shape(f"{a.out}/shape.z8", *shape_of(fine, H, cell, px), px)
    print(f"shape.z8: {sw} x {sh} at {px:g} m, {os.path.getsize(f'{a.out}/shape.z8') / 1e6:.2f} MB")
    print("summary:", ", ".join(f"{k} {before[k]} -> {R['summary'][k]}" for k in ("top", "base")))
    print(f"{len(look)} to look at")
    for line in look:
        print("  LOOK:", line)
    if any("join climbs" in line for line in look):
        print("maps_r2.mjs push refuses this map until every climbing join has a decision (docs/ADDING_MOUNTAINS.md, better heights, step 4)")


if __name__ == "__main__":
    main()
