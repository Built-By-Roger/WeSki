#!/usr/bin/env python3
"""Enlarged photo, laser and map pictures with our lines and a metre grid, for reading positions off by eye.

    python3 tools/dev/map_picture.py <id> out.jpg x0 x1 y0 y1 [--layers photo,ground,surface,map] [--grid 20]
                                     [--mark osm,osm] [--data DIR] [--cache DIR]

x and y are metres on our map (as in resort.json). The layers are drawn side by side, the first one also without lines:
  Austria (basemap.at)   photo, ground (laser ground), surface (laser surface with trees), map (official map)
  France (IGN)           ign (photo)
  Japan (GSI)            gsi (photo)
  Switzerland (swisstopo) swiss (photo)
  USA (USGS NAIP Plus)   naip (photo)
--data is the folder with <id>/resort.json (default public/data), --mark draws these runs in red.

Our maps are turned against north, by up to about 2 degrees. So every pixel is looked up on its own through the map's
projection (proj in resort.json). Never stretch one photo between two corners of a box: a point read from such a picture
is 7 to 34 m off. tools/test_map_picture.py checks this with a white dot at a known lift station.

One picture at a time, and it stops at the first 401, 403 or 429. Tiles are kept in the cache folder. The US and Swiss
photos come in larger squares and with 2 seconds before each one (docs/LINE_ACCURACY.md).
"""
import argparse, io, json, math, os, subprocess, sys, time
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from link_crossings import lonlat

AT = "https://mapsneu.wien.gv.at/basemap/{}/google3857/{{z}}/{{y}}/{{x}}.{}"
# layer: (address, zoom, pixels of a square). The photo of France comes from the map service, asked for the same squares
LAYERS = {
    "photo": (AT.format("bmaporthofoto30cm/normal", "jpeg"), 18, 256),
    "ground": (AT.format("bmapgelaende/grau", "jpeg"), 17, 256),
    "surface": (AT.format("bmapoberflaeche/grau", "jpeg"), 17, 256),
    "map": (AT.format("geolandbasemap/normal", "png"), 17, 256),
    "ign": ("https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES="
            "&CRS=EPSG:3857&BBOX={box}&WIDTH=256&HEIGHT=256&FORMAT=image/jpeg", 18, 256),
    "swiss": ("https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ch.swisstopo.swissimage&STYLES="
              "&CRS=EPSG:3857&BBOX={box}&WIDTH=1024&HEIGHT=1024&FORMAT=image/jpeg", 16, 1024),
    "naip": ("https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox={box}"
             "&bboxSR=3857&imageSR=3857&size=1024,1024&format=jpg&f=image", 16, 1024),
    "gsi": ("https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg", 18, 256),
}
SLOW = {"swiss": 2, "naip": 2}   # seconds before every picture
HALF = 20037508.342789244


def address(layer, x, y):
    url, z, _ = LAYERS[layer]
    s = 2 * HALF / 2 ** z
    box = f"{x * s - HALF:.3f},{HALF - (y + 1) * s:.3f},{(x + 1) * s - HALF:.3f},{HALF - y * s:.3f}"
    return url.format(x=x, y=y, z=z, box=box)


def fetch(url):
    """One tile as an array, or None. A refusal ends the program."""
    for _ in range(3):
        r = subprocess.run(["curl", "-s", "-m", "170", "-A", "weski-build", "-w", "%{stderr}%{http_code}", url], capture_output=True)
        code = r.stderr.decode(errors="replace")[-3:]
        if code in ("401", "403", "429"):
            sys.exit(f"{url.split('/')[2]} refused ({code}) at {time.strftime('%H:%M UTC', time.gmtime())}: stop")
        if code == "200" and r.returncode == 0:
            try:
                return np.asarray(Image.open(io.BytesIO(r.stdout)).convert("RGB"))
            except OSError:
                return None
        if code == "404":
            return None
        time.sleep(4)
    return None


def tile(layer, x, y, cache):
    f = os.path.join(cache, f"{layer}_{LAYERS[layer][1]}_{x}_{y}.png")
    if os.path.exists(f):
        return np.asarray(Image.open(f).convert("RGB"))
    time.sleep(SLOW.get(layer, 0))
    a = fetch(address(layer, x, y))
    if a is not None:
        os.makedirs(cache, exist_ok=True)
        Image.fromarray(a).save(f)
    return a


def render(proj, box, layer, scale, get):
    """The layer over box (x0, x1, y0, y1) at scale pixels a metre, and how many tiles are missing.
    get(layer, x, y) gives one square tile, or None."""
    x0, x1, y0, y1 = box
    w, h = round((x1 - x0) * scale), round((y1 - y0) * scale)
    X, Y = np.meshgrid(x0 + (np.arange(w) + .5) / w * (x1 - x0), y1 - (np.arange(h) + .5) / h * (y1 - y0))
    lon, lat = lonlat(proj, X, Y)
    n, size = 2 ** LAYERS[layer][1], LAYERS[layer][2]
    u, v = (lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
    i, j = u.astype(int), v.astype(int)
    out, missing = np.zeros((h, w, 3), np.uint8), 0
    for a, b in sorted(set(zip(i.ravel().tolist(), j.ravel().tolist()))):
        t = get(layer, a, b)
        if t is None:
            missing += 1
            continue
        m = (i == a) & (j == b)
        out[m] = t[((v[m] - b) * size).astype(int), ((u[m] - a) * size).astype(int)]
    return Image.fromarray(out), missing


def draw(im, box, trails=(), lifts=(), mark=(), grid=20):
    """Our lines and a labelled metre grid on a picture of box."""
    x0, x1, y0, y1 = box
    im = im.copy()
    d, (w, h) = ImageDraw.Draw(im), im.size
    px = lambda x: (x - x0) / (x1 - x0) * w
    py = lambda y: (y1 - y) / (y1 - y0) * h
    for v in range(math.ceil(x0 / grid) * grid, math.floor(x1) + 1, grid):
        d.line([(px(v), 0), (px(v), h)], fill=(255, 90, 0) if v % (5 * grid) == 0 else (255, 190, 120))
        d.text((px(v) + 2, 2), str(v), fill=(255, 0, 0))
    for v in range(math.ceil(y0 / grid) * grid, math.floor(y1) + 1, grid):
        d.line([(0, py(v)), (w, py(v))], fill=(255, 90, 0) if v % (5 * grid) == 0 else (255, 190, 120))
        d.text((2, py(v) + 1), str(v), fill=(255, 0, 0))
    line = lambda t: [(px(x), py(y)) for x, y in zip(t["pts"][::2], t["pts"][1::2])]
    for t in lifts:
        d.line(line(t), fill=(255, 0, 255), width=1)
    for t in trails:
        if not t.get("hide"):
            d.line(line(t), fill=(255, 0, 0) if t.get("osm") in mark else (0, 90, 255), width=2)
    return im


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id")
    ap.add_argument("out")
    ap.add_argument("box", nargs=4, type=float, metavar=("x0", "x1", "y0", "y1"))
    ap.add_argument("--layers", default="photo")
    ap.add_argument("--grid", type=int, default=20)
    ap.add_argument("--mark", default="", help="OpenStreetMap numbers of the runs to draw in red")
    ap.add_argument("--data", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "data"))
    ap.add_argument("--cache", default="/tmp/map-picture-tiles")
    a = ap.parse_args()
    layers = a.layers.split(",")
    if unknown := [k for k in layers if k not in LAYERS]:
        ap.error(f"unknown layer {', '.join(unknown)}: choose from {', '.join(LAYERS)}")
    x0, x1, y0, y1 = a.box
    if x1 <= x0 or y1 <= y0:
        ap.error("the box is x0 x1 y0 y1, smaller number first")
    with open(os.path.join(a.data, a.id, "resort.json")) as f:
        r = json.load(f)
    scale = min(4, 900 / (x1 - x0), 1300 / (y1 - y0))
    mark = {int(v) for v in a.mark.split(",") if v}
    shown = []
    for k in layers:
        im, missing = render(r["proj"], a.box, k, scale, lambda *t: tile(*t, a.cache))
        if missing:
            print(f"{k}: {missing} tiles missing (black in the picture)")
        shown += ([im] if not shown else []) + [draw(im, a.box, r["trails"], r["lifts"], mark, a.grid)]
    w, h = shown[0].size
    sheet = Image.new("RGB", (len(shown) * (w + 6) - 6, h))
    for i, im in enumerate(shown):
        sheet.paste(im, (i * (w + 6), 0))
    sheet.save(a.out, quality=90)
    print(a.out, sheet.size)


if __name__ == "__main__":
    main()
