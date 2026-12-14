#!/usr/bin/env python3
"""Cut a big map's terrain into detail squares, for the app's "map in squares" loading (docs/MAP_SQUARES.md).

A very large resort (Courchevel - Meribel, Portes du Soleil) is built on a coarse grid (25 m or more) so the whole map
fits a phone. This writes the same ground again at a fine spacing (default 10 m), cut into squares of 2 km; the app
loads only the 3 x 3 squares around the skier and draws them over the coarse ground.

  public/data/<id>/sq/<i>_<j>.z16   heights in decimetres above the map's zmin (src/heights.js format), row 0 = south
  public/data/<id>/squares.json         {"sq": 2000, "cell": 10, "tiles": {"i_j": [x0, y0, nx, ny]}}  (local metres)

Squares are aligned on the map's own grid corner (local 0, 0); the last row and column stop at the map's edge.

usage: build_tiles.py <public/data/<id>> (--dem <tif> [...] | --fetch <ign|swiss>) [--cell 10] [--sq 2000]
       The terrain must cover the whole map; --fetch downloads it at the detail spacing (fetch_dem.py's sources).
"""
import argparse
import gzip
import json
import math
import os
import subprocess
import sys

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.merge import merge
from pyproj import Transformer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

ap = argparse.ArgumentParser()
ap.add_argument("dir")
ap.add_argument("--dem", nargs="*", default=[])
ap.add_argument("--fetch", choices=["ign", "swiss"])
ap.add_argument("--cell", type=float, default=10.0)
ap.add_argument("--sq", type=float, default=2000.0)
ap.add_argument("--epsg", type=int)
ap.add_argument("--work", default="/tmp")
a = ap.parse_args()

R = json.load(open(f"{a.dir}/resort.json"))
P, G = R["proj"], R["grid"]
nx, ny, cell, zmin = G["nx"], G["ny"], G["cell"], G["zmin"]
W, H = (nx - 1) * cell, (ny - 1) * cell
if a.sq % a.cell:
    raise SystemExit("the square size must be a whole number of detail cells")


def lonlat(x, y):
    p, q = x - P["xm"], y - P["ym"]
    v = [1, p, q, p * p, p * q, q * q, p ** 3, p * p * q, p * q * q, q ** 3]
    return P["lon0"] + sum(c * t for c, t in zip(P["clon"], v)), P["lat0"] + sum(c * t for c, t in zip(P["clat"], v))


def residual(code):
    try:
        e, n = Transformer.from_crs("EPSG:4326", code, always_xy=True).transform(*lonlat(0, 0))
    except Exception:
        return 1e9, 0, 0
    if not (abs(e) < 1e8 and abs(n) < 1e8):
        return 1e9, 0, 0
    return max(abs(e - round(e / cell) * cell), abs(n - round(n / cell) * cell)), e, n


# the map's projection and corner, found as tools/dem_from_built.py does
zone = int((P["lon0"] + 180) // 6) + 1
cands = [a.epsg] if a.epsg else ([26900 + z for z in (zone, zone - 1, zone + 1) if z <= 23] + [32600 + z for z in (zone, zone - 1, zone + 1)]
                                 + [25800 + z for z in (zone, zone - 1, zone + 1)] + [2154, 2056, 3035, 31287])
best = min((residual(f"EPSG:{c}") + (c,) for c in cands), key=lambda r: r[0])
if best[0] > 0.5:
    raise SystemExit(f"cannot tell the map's projection (best EPSG:{best[3]}, {best[0]:.2f} m off): pass --epsg")
EPSG = best[3]
X0, Y0 = round(best[1] / cell) * cell, round(best[2] / cell) * cell
print(f"map {W:.0f} x {H:.0f} m, corner {X0:.0f},{Y0:.0f} EPSG:{EPSG}")

dems = list(a.dem)
if a.fetch:
    corners = [lonlat(x, y) for x in (-300, W + 300) for y in (-300, H + 300)]
    w, e = min(c[0] for c in corners), max(c[0] for c in corners)
    s, n = min(c[1] for c in corners), max(c[1] for c in corners)
    out = f"{a.work}/{R.get('id', 'map')}_tiles_dem.tif"
    if not os.path.exists(out):
        if a.fetch == "ign":
            import fetch_dem
            fetch_dem.ign(out, w, s, e, n, res=min(a.cell, 5.0), chunk=1000)
        else:
            subprocess.run([sys.executable, f"{HERE}/fetch_dem.py", a.fetch, out, str(w), str(s), str(e), str(n)], check=True)
    dems.append(out)
if not dems:
    raise SystemExit("give --dem or --fetch")

srcs = [rasterio.open(p) for p in dems]
c = a.cell
# detail grid nodes at whole multiples of the detail cell from the map's corner, covering the map exactly
fnx, fny = int(round(W / c)) + 1, int(round(H / c)) + 1
b = (X0 - c / 2, Y0 - c / 2, X0 + (fnx - 0.5) * c, Y0 + (fny - 0.5) * c)
if all(str(s.crs).upper().endswith(str(EPSG)) for s in srcs):
    arr, _ = merge(srcs, bounds=b, res=c, resampling=Resampling.average, nodata=-999999.0)
else:
    raise SystemExit(f"the terrain must be in EPSG:{EPSG}, the map's projection")
h = arr[0][::-1, :].astype(np.float64)[:fny, :fnx]
bad = h <= -1000
if bad.mean() > 0.02:
    raise SystemExit(f"terrain has holes: {bad.mean() * 100:.1f}% of the map")
if bad.any():
    # fill small holes from the map's own coarse grid
    coarse = np.fromfile(f"{a.dir}/terrain.bin", dtype="<u2").reshape(ny, nx) / 10.0 + zmin
    jj, ii = np.nonzero(bad)
    h[jj, ii] = coarse[np.minimum(ny - 1, (jj * c / cell).round().astype(int)), np.minimum(nx - 1, (ii * c / cell).round().astype(int))]
    print(f"filled {len(jj)} detail points from the coarse grid")
# check against the coarse grid: same ground, so the average difference must be small
coarse = np.fromfile(f"{a.dir}/terrain.bin", dtype="<u2").reshape(ny, nx) / 10.0 + zmin
k = int(round(cell / c)) if abs(cell / c - round(cell / c)) < 1e-6 else 0
if k:
    d = h[::k, ::k][:ny, :nx] - coarse
    print(f"detail vs coarse at shared points: median {np.median(d):+.2f} m, 95% within {np.percentile(np.abs(d), 95):.1f} m")
    if abs(np.median(d)) > 2:
        raise SystemExit("detail terrain does not line up with the map (median offset over 2 m)")
else:
    # the coarse spacing is not a whole number of detail cells: sample the detail grid between its nodes
    jj, ii = np.mgrid[0:ny, 0:nx]
    fy, fx = np.minimum(jj * cell / c, fny - 1.001), np.minimum(ii * cell / c, fnx - 1.001)
    j0, i0 = fy.astype(int), fx.astype(int)
    wy, wx = fy - j0, fx - i0
    s = (h[j0, i0] * (1 - wy) * (1 - wx) + h[j0, i0 + 1] * (1 - wy) * wx + h[j0 + 1, i0] * wy * (1 - wx) + h[j0 + 1, i0 + 1] * wy * wx)
    d = s - coarse
    print(f"detail vs coarse at the map's nodes: median {np.median(d):+.2f} m, 95% within {np.percentile(np.abs(d), 95):.1f} m")
    if abs(np.median(d)) > 2:
        raise SystemExit("detail terrain does not line up with the map (median offset over 2 m)")
q = np.clip(np.round((h - zmin) * 10), 0, 65535).astype("<u2")

from_js = None
out_dir = f"{a.dir}/sq"
os.makedirs(out_dir, exist_ok=True)
for f in os.listdir(out_dir):
    os.remove(f"{out_dir}/{f}")
step = int(round(a.sq / c))
index = {}
total = 0
for j in range(math.ceil((fny - 1) / step)):
    for i in range(math.ceil((fnx - 1) / step)):
        i0, j0 = i * step, j * step
        i1, j1 = min(fnx - 1, i0 + step), min(fny - 1, j0 + step)
        t = q[j0:j1 + 1, i0:i1 + 1]
        tnx = t.shape[1]
        flat = t.ravel().astype(np.int64)
        # src/heights.js encodeHeights: predict from west + north - north-west, keep the wrapped difference
        g = flat.reshape(t.shape)
        pred = np.zeros_like(g)
        pred[0, 1:] = g[0, :-1]
        pred[1:, 0] = g[:-1, 0]
        pred[1:, 1:] = g[1:, :-1] + g[:-1, 1:] - g[:-1, :-1]
        r = ((g - pred) & 0xFFFF).ravel().astype(np.uint16)
        body = b"SWH1" + np.uint32(tnx).tobytes() + np.uint32(r.size).tobytes() + (r & 0xFF).astype(np.uint8).tobytes() + (r >> 8).astype(np.uint8).tobytes()
        data = gzip.compress(body, 9, mtime=0)
        open(f"{out_dir}/{i}_{j}.z16", "wb").write(data)
        total += len(data)
        index[f"{i}_{j}"] = [i0 * c, j0 * c, tnx, t.shape[0]]
json.dump({"sq": a.sq, "cell": c, "tiles": index}, open(f"{a.dir}/squares.json", "w"), separators=(",", ":"))
print(f"{len(index)} squares of {a.sq:.0f} m at {c:g} m, {total / 1e6:.1f} MB in all ({total / len(index) / 1e3:.0f} kB each)")
