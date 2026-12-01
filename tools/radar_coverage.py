#!/usr/bin/env python3
"""Which weather radar sees each US mountain, allowing for ridges that block the beam (issue #268).

The app's radar card (src/radar.js coverage()) used to work out the beam's height over a mountain from distance and
the earth's curve alone, so a mountain behind a high ridge (Mammoth, behind the Sierra crest from its nearest radar)
came out "sees well". This tool samples the ground along the path from every radar within reach to every US mountain
in the index and finds the lowest radar beam that clears the ridges on the way.

How:
- Ground: Mapzen/AWS Terrain Tiles (elevation-tiles-prod, "terrarium" PNG, zoom 9: about 230 m squares at 40° N;
  public data, see https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Each sample takes the highest of
  the four squares around it, so a narrow ridge is not lost between squares.
- Beam: the NEXRAD radars scan at 0.5°, 0.9°, 1.3°, 1.8°, 2.4°, 3.1° and 4° above level, each beam 1° wide; the beam's
  centre height uses the usual 4/3 earth radius for bending in the air. A beam counts as usable while the ground stays
  below its centre (the radar mosaic still uses beams up to half blocked) and as "partly blocked" when the ground
  comes within a quarter of the beam's width of its centre (about a quarter of the beam lost). Only the lowest beam's
  bottom edge grazes some hill on almost every path, so that alone is not counted. The ground within 4 km of the radar (its own hill and tower) and around the mountain
  itself (its own slopes, at least 4 km) is not counted.
- Over the mountain: the height of the lowest usable beam above the mountain's base, as before. The radar with the
  lowest such beam wins.

Writes src/radar_coverage.json: { mountain id: [radar, km, beam above the base (m), lowest usable tilt, partly 0/1] }.
Run it after adding US mountains (the app falls back to distance only for a mountain not in the file):
    python3 tools/radar_coverage.py [ids...]      (no ids: every US mountain in public/data/index.json)
Tiles are kept in $RADAR_TILES (default /tmp/radar-tiles) between runs.
"""
import io
import json
import math
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILES = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"
Z = 9
CACHE = os.environ.get("RADAR_TILES", "/tmp/radar-tiles")
TILTS = [0.5, 0.9, 1.3, 1.8, 2.4, 3.1, 4.0]
QUARTER_BEAM = 0.25      # degrees: a quarter of the 1° beam
TOWER_M = 30             # the antenna above the radar site's ground (as src/radar.js)
KE_R = 4 / 3 * 6371000   # effective earth radius
REACH_M = 300000         # radars further than this are never the best
STEP_M = 250
NEAR_RADAR_M = 4000
D2R = math.pi / 180


def km(a_lat, a_lon, b_lat, b_lon):
    x = math.sin((b_lat - a_lat) * D2R / 2) ** 2 + math.cos(a_lat * D2R) * math.cos(b_lat * D2R) * math.sin((b_lon - a_lon) * D2R / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))


def in_mosaic(lat, lon):
    return 24.5 < lat < 49.5 and -125 < lon < -66.5


def beam(h0, s, tilt):
    """Height above sea level of the beam's centre at ground distance s (m) for a tilt in degrees."""
    return h0 + s * math.sin(tilt * D2R) + s * s / (2 * KE_R)


_tiles = {}


def tile(x, y):
    key = (x, y)
    if key in _tiles:
        return _tiles[key]
    path = os.path.join(CACHE, f"{Z}-{x}-{y}.png")
    if not os.path.exists(path):
        req = urllib.request.Request(TILES.format(z=Z, x=x, y=y), headers={"User-Agent": "weski-build"})
        data = urllib.request.urlopen(req, timeout=60).read()
        os.makedirs(CACHE, exist_ok=True)
        with open(path + ".part", "wb") as f:
            f.write(data)
        os.replace(path + ".part", path)
    a = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)
    _tiles[key] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return _tiles[key]


def pixel(lat, lon):
    n = 2 ** Z * 256
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.pi / 4 + lat * D2R / 2)) / math.pi) / 2 * n
    return x, y


def ground(lat, lon):
    """Highest of the four squares around the point."""
    x, y = pixel(lat, lon)
    best = -1e9
    for px in (math.floor(x - 0.5), math.floor(x + 0.5)):
        for py in (math.floor(y - 0.5), math.floor(y + 0.5)):
            t = tile(px // 256, py // 256)
            best = max(best, t[py % 256, px % 256])
    return best


def tiles_on(a_lat, a_lon, b_lat, b_lon):
    d = km(a_lat, a_lon, b_lat, b_lon) * 1000
    n = max(2, int(d / STEP_M))
    out = set()
    for i in range(n + 1):
        f = i / n
        x, y = pixel(a_lat + (b_lat - a_lat) * f, a_lon + (b_lon - a_lon) * f)
        for px in (x - 1, x + 1):
            for py in (y - 1, y + 1):
                out.add((int(px) // 256, int(py) // 256))
    return out


def path_view(site, place):
    """The lowest usable beam from one radar over one mountain: (tilt, beam above base, partly blocked) or None."""
    _, s_lat, s_lon, s_elev = site
    d = km(s_lat, s_lon, place["lat"], place["lon"]) * 1000
    ew, ns = place.get("ext") or [4000, 4000]
    own = max(4000, math.hypot(ew, ns) / 2)
    h0 = s_elev + TOWER_M
    n = max(2, int(d / STEP_M))
    pts = []
    for i in range(1, n):
        s = d * i / n
        if s < NEAR_RADAR_M or s > d - own:
            continue
        f = i / n
        pts.append((s, ground(s_lat + (place["lat"] - s_lat) * f, s_lon + (place["lon"] - s_lon) * f)))
    for tilt in TILTS:
        if all(g < beam(h0, s, tilt) for s, g in pts):
            partly = any(g >= beam(h0, s, tilt - QUARTER_BEAM) for s, g in pts)
            return tilt, round(beam(h0, d, tilt) - (place.get("base") or 0)), int(partly), round(d / 1000)
    return None


def main(ids):
    index = json.load(open(os.path.join(ROOT, "public/data/index.json")))
    sites = json.load(open(os.path.join(ROOT, "src/nexrad.json")))
    us = [r for r in index if (not r.get("region") or r["region"].endswith("USA")) and in_mosaic(r["lat"], r["lon"])]
    if ids:
        us = [r for r in us if r["id"] in ids]
    pairs = [(r, s) for r in us for s in sites if km(s[1], s[2], r["lat"], r["lon"]) * 1000 < REACH_M]
    need = set()
    for r, s in pairs:
        need |= tiles_on(s[1], s[2], r["lat"], r["lon"])
    missing = [t for t in need if not os.path.exists(os.path.join(CACHE, f"{Z}-{t[0]}-{t[1]}.png"))]
    print(f"{len(us)} mountains, {len(pairs)} radar paths, {len(need)} terrain tiles ({len(missing)} to download)", flush=True)
    with ThreadPoolExecutor(12) as pool:
        list(pool.map(lambda t: tile(*t) is not None, missing))
    out_path = os.path.join(ROOT, "src/radar_coverage.json")
    table = json.load(open(out_path)) if ids and os.path.exists(out_path) else {}
    for r in us:
        best = None
        for s in sites:
            if km(s[1], s[2], r["lat"], r["lon"]) * 1000 >= REACH_M:
                continue
            v = path_view(s, r)
            if v and (best is None or (v[1], v[2]) < (best[2], best[4])):
                best = [s[0], v[3], v[1], v[0], v[2]]
        if best:
            table[r["id"]] = best
        else:
            table.pop(r["id"], None)
    text = "{\n" + ",\n".join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in sorted(table.items())) + "\n}\n"
    open(out_path, "w").write(text)
    print(f"wrote {out_path}: {len(table)} mountains")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
