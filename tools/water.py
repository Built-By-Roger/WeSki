"""Where there is open water: ESA WorldCover at its full 10 m, for the window of one map.

Source: ESA WorldCover 10 m 2021 v200, class 80 "permanent water bodies" (CC BY 4.0, https://esa-worldcover.org), the same
files as tools/build_landcover.py. What it cannot show: a pond dug after 2021, a river narrower than about 10 to 15 m, a
bridge. Deep shadow on a steep slope is sometimes taken for water, so look at the ground before believing a find there.

    w = water.read(proj, 0, 0, width, height)          # local metres of the map; one download, or a file from `cache`
    water.stretches([x, y, x, y, ...], proj, w)        # [(from, to), ...] metres along the line that lie over water
"""
import math
import os

import numpy as np

import build_landcover as lc

WATER = 80
STEP = 2.0      # metres between two looks along a line


class Water:
    """A window of the water mask: rows from north to south, degrees."""

    def __init__(self, mask, west, north, dlon, dlat):
        self.mask, self.west, self.north, self.dlon, self.dlat = np.asarray(mask, bool), west, north, dlon, dlat

    def at(self, lat, lon):
        r = np.floor((self.north - np.asarray(lat)) / self.dlat).astype(int)
        c = np.floor((np.asarray(lon) - self.west) / self.dlon).astype(int)
        inside = (r >= 0) & (r < self.mask.shape[0]) & (c >= 0) & (c < self.mask.shape[1])
        out = np.zeros(r.shape, bool)
        out[inside] = self.mask[r[inside], c[inside]]
        return out

    def save(self, path):
        np.savez_compressed(path, shape=self.mask.shape, bits=np.packbits(self.mask), at=[self.west, self.north, self.dlon, self.dlat])

    @classmethod
    def load(cls, path):
        f = np.load(path)
        n = int(np.prod(f["shape"]))
        return cls(np.unpackbits(f["bits"])[:n].reshape(f["shape"]), *map(float, f["at"]))


def paste(out, west, north, dlon, dlat, left, top, width, height, tile):
    """Put the part of one tile that lies in the window into `out`. tile(column, row, columns, rows) gives its classes."""
    r, c = round((top - north) / dlat), round((west - left) / dlon)     # the tile's square under out[0, 0]
    r0, r1 = max(0, -r), min(out.shape[0], height - r)
    c0, c1 = max(0, -c), min(out.shape[1], width - c)
    if r1 > r0 and c1 > c0:
        out[r0:r1, c0:c1] = tile(c0 + c, r0 + r, c1 - c0, r1 - r0)


def known(classes, what):
    """Squares without a class would read as "no water": stop when more than one in a thousand has none."""
    if (classes == 0).mean() > 0.001:
        raise SystemExit(f"water.py: no land cover for {(classes == 0).mean():.1%} of {what}")


def read(proj, x0, y0, x1, y1, cache=None):
    """The water of a rectangle in the map's local metres. `cache`: a file to read it from, or to keep it in."""
    if cache and os.path.exists(cache):
        return Water.load(cache)
    if os.environ.get("WESKI_OFFLINE"):
        raise SystemExit("water.py: refused with --offline (WESKI_OFFLINE is set): it downloads land cover")
    import rasterio
    from rasterio.windows import Window
    X, Y = np.meshgrid(np.linspace(x0, x1, 9), np.linspace(y0, y1, 9))
    lat, lon = lc.to_latlon(proj, X, Y)
    s, n, w, e = lat.min() - 3e-4, lat.max() + 3e-4, lon.min() - 4e-4, lon.max() + 4e-4
    out = None
    with rasterio.Env(**lc.ENV):
        for name in sorted({lc.tile_name(a, b) for a in (s, n) for b in (w, e)}):
            with rasterio.open(lc.URL.format(name)) as src:      # a refusal or a missing tile stops here: never "no water"
                dlon, dlat = src.transform.a, -src.transform.e
                if out is None:      # one grid for all tiles: they share it (3 degrees = 36,000 squares)
                    west, north = math.floor(w / dlon) * dlon, math.ceil(n / dlat) * dlat
                    out = np.zeros((math.ceil((north - s) / dlat), math.ceil((e - west) / dlon)), np.uint8)
                paste(out, west, north, dlon, dlat, src.bounds.left, src.bounds.top, src.width, src.height,
                      lambda c, r, wide, high: src.read(1, window=Window(c, r, wide, high)))
    known(out, "this map")
    got = Water(out == WATER, west, north, dlon, dlat)
    if cache:
        got.save(cache)
    return got


def stretches(pts, proj, water):
    """The parts of a line [x, y, x, y, ...] that lie over water, as (from, to) in metres along it."""
    P = np.asarray(pts, float).reshape(-1, 2)
    seg = np.hypot(*np.diff(P, axis=0).T)
    along = np.concatenate([[0], np.cumsum(seg)])
    if along[-1] <= 0:
        return []
    d = np.linspace(0, along[-1], max(2, int(math.ceil(along[-1] / STEP)) + 1))
    lat, lon = lc.to_latlon(proj, np.interp(d, along, P[:, 0]), np.interp(d, along, P[:, 1]))
    wet = np.concatenate([[False], water.at(lat, lon), [False]]).astype(int)
    a, b, half = np.flatnonzero(np.diff(wet) == 1), np.flatnonzero(np.diff(wet) == -1) - 1, (d[1] - d[0]) / 2
    return [(max(0.0, float(d[i] - half)), min(float(along[-1]), float(d[j] + half))) for i, j in zip(a, b)]


def crossed(pts, proj, water, least=10, shore=35):
    """Whether a straight walk leads over open water. The squares are 10 m wide: a lift bottom or a house at the edge of a lake often
    lies in a wet one, so water at the very start or end of the walk counts only when there is more of it than a shore has."""
    end = sum(math.dist(p, q) for p, q in zip(zip(pts[::2], pts[1::2]), zip(pts[2::2], pts[3::2])))
    return any(b - a >= (least if a > 0.5 and b < end - 0.5 else shore) for a, b in stretches(pts, proj, water))
