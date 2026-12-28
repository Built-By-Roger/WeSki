#!/usr/bin/env python3
"""Find straight links in a built map that cross a river, a lake, a railway or a motorway (Austria only).

    python3 tools/dev/link_crossings.py <id> [<id> ...] [--min 25] [--cache DIR] [--out hits.jsonl]

build_data.py ties every place (hotel, shop, hut) to the nearest run or path within 160 m by a straight walk, and does
not look at what lies between. This reads each straight link (two points, kind w or x) in public/data/<id>/resort.json
and looks at the official Austrian base map (basemap.at, credited in public/legal/credits.html), where water,
railways and motorways have their own colours. It prints every link with at least 3 m of water, a railway or a motorway
under it. A motorway in a tunnel is drawn paler and does not count. Nothing is
changed. Look at each hit: a brook under a street and a link over a bridge are found as well.

Five lines side by side are read (0, 5 and 10 m either way), because the river's printed name covers the water; the side
lines count from 8 m of water. One picture at a time, and it stops at the first 401, 403 or 429. For another country use
its own open base map with its own colours, or the land cover the pipeline already reads.
"""
import argparse, json, math, os, subprocess, sys, time
import numpy as np
from PIL import Image

TILE = "https://mapsneu.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png"
Z = 16
SIDE = (0, -5, 5, -10, 10)


def is_water(p):
    r, g, b = (int(v) for v in p)
    return b > 235 and b - r > 50 and g > 190


def is_rail(p):
    r, g, b = (int(v) for v in p)
    return abs(r - 176) < 14 and abs(g - 149) < 14 and abs(b - 116) < 20


def is_motorway(p):
    r, g, b = (int(v) for v in p)
    return r > 245 and abs(g - 211) < 8 and abs(b - 128) < 15


def lonlat(proj, x, y):
    a, b = x - proj["xm"], y - proj["ym"]
    v = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
    return (proj["lon0"] + sum(c * w for c, w in zip(proj["clon"], v)),
            proj["lat0"] + sum(c * w for c, w in zip(proj["clat"], v)))


def beside(q, off):
    """The link q (x, y, x, y) moved sideways by off metres."""
    d = math.dist(q[:2], q[2:]) or 1
    ux, uy = -(q[3] - q[1]) / d * off, (q[2] - q[0]) / d * off
    return [q[0] + ux, q[1] + uy, q[2] + ux, q[3] + uy]


def crossing(q, colour):
    """Metres of water, of railway and of motorway under a straight link. colour(x, y) gives the map's colour there, or None."""
    water, rail, road = [], 0, 0
    for off in SIDE:
        a, n = beside(q, off), max(2, int(math.dist(q[:2], q[2:])))
        got = [colour(a[0] + (a[2] - a[0]) * (k + .5) / n, a[1] + (a[3] - a[1]) * (k + .5) / n) for k in range(n)]
        got = [p for p in got if p is not None]
        w = sum(map(is_water, got))
        water.append(w if off == 0 or w >= 8 else 0)
        if off == 0:
            rail = sum(map(is_rail, got))
            road = sum(map(is_motorway, got))
    return max(water), rail, road


class Tiles:
    def __init__(self, cache):
        self.cache, self.mem = cache, {}
        os.makedirs(cache, exist_ok=True)

    def get(self, i, j):
        if (i, j) not in self.mem:
            f = os.path.join(self.cache, f"{Z}_{i}_{j}.png")
            if not os.path.exists(f):
                for _ in range(3):
                    r = subprocess.run(["curl", "-s", "-m", "60", "-A", "weski-build", "-w", "%{stderr}%{http_code}",
                                        TILE.format(z=Z, x=i, y=j)], capture_output=True)
                    code = r.stderr.decode()[-3:]
                    if code in ("401", "403", "429"):
                        sys.exit(f"the map server refused ({code}) at {time.strftime('%H:%M UTC', time.gmtime())}: stop")
                    if code == "200":
                        with open(f, "wb") as o:
                            o.write(r.stdout)
                        break
                    time.sleep(4)
            self.mem[i, j] = np.asarray(Image.open(f).convert("RGB")) if os.path.exists(f) else None
        return self.mem[i, j]

    def colour(self, proj):
        n = 2 ** Z

        def at(x, y):
            lon, lat = lonlat(proj, x, y)
            u, v = (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
            t = self.get(int(u), int(v))
            return None if t is None else t[int(v % 1 * 256), int(u % 1 * 256)]
        return at


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--min", type=float, default=25, help="shortest link to look at, metres")
    ap.add_argument("--cache", default="/tmp/basemap-tiles")
    ap.add_argument("--out")
    a = ap.parse_args()
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "data")
    for rid in a.ids:
        with open(os.path.join(root, rid, "resort.json")) as f:
            r = json.load(f)
        names = {p["n"]: p["name"] for p in r["pois"] if (p.get("n") or 0) >= 0 and p["kind"] not in ("lift", "lifttop")}
        tiles, seen, hits = Tiles(a.cache), 0, 0
        colour = tiles.colour(r["proj"])
        for i, e in enumerate(r["graph"]["edges"]):
            if e["k"] not in "wx" or len(e["pts"]) != 4 or e["len"] < a.min:
                continue
            seen += 1
            water, rail, road = crossing(e["pts"], colour)
            if water >= 3 or rail >= 2 or road >= 5:
                hits += 1
                h = {"id": rid, "edge": i, "kind": e["k"], "len": e["len"], "water": water, "rail": rail, "motorway": road,
                     "place": names.get(e["a"]) or names.get(e["b"]), "pts": e["pts"]}
                print(json.dumps(h, ensure_ascii=False), flush=True)
                if a.out:
                    with open(a.out, "a") as o:
                        o.write(json.dumps(h, ensure_ascii=False) + "\n")
        print(f"# {rid}: {seen} straight links, {hits} over water, rail or motorway, "
              f"{sum(t is None for t in tiles.mem.values())} pictures missing", flush=True)


if __name__ == "__main__":
    main()
