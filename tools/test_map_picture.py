"""A white dot at a known lift station must show up at that station's place in the picture. No network."""
import math, os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "dev"))
import map_picture as M
from link_crossings import lonlat

# proj of two built maps (turned about 2 degrees, one each way), and lift stations: map metres, then longitude and
# latitude worked out with pyproj from the map's own UTM grid, not from proj
MAPS = {
    "saalbach": ({
        "lon0": 12.646997747466735,
        "lat0": 47.40885914581706,
        "xm": 9135,
        "ym": 7215,
        "clon": [-3.4050644206681156e-11, 1.3243730107263088e-05, -4.0063807574557e-07, 9.707168647472343e-14,
                 2.2498909587533843e-12, -9.706980478033917e-14, -1.7990115314533787e-19,
                 6.042201484389616e-20, 5.447902878317985e-19, -1.9142370791091267e-20],
        "clat": [-3.499539756679434e-11, 2.7197355211532855e-07, 8.99052124080028e-06, -7.643788150958859e-13,
                 8.508301490185054e-14, -8.370754066270325e-15, -8.161418654066437e-21,
                 -2.396352217638439e-19, 1.5512710291031094e-20, -3.8869393839599524e-22],
    }, [((825.4, 12726.1), (12.5346404, 47.4560898)), ((4991.5, 3537.3), (12.5936304, 47.3746559))]),
    "mayrhofen-hippach": ({
        "lon0": 11.78960358392337,
        "lat0": 47.17134986976811,
        "xm": 7140,
        "ym": 4378.5,
        "clon": [-1.2110182023765327e-10, 1.3180055057276493e-05, 4.709956607190382e-07, -1.1370367640985389e-13,
                 2.2182775605697017e-12, 1.137177102894485e-13, -1.742619879098697e-19,
                 -6.865499421148416e-20, 5.364982023604912e-19, 2.2982771353625686e-20],
        "clat": [4.410010275214907e-11, -3.2118392896609304e-07, 8.987814757965748e-06, -7.573265198042408e-13,
                 -1.0038227446358831e-13, -8.887386616535497e-15, 9.54214302971074e-21,
                 -2.3575060488002154e-19, -1.6750845883807732e-20, -1.3429454897458951e-21],
    }, [((13586.5, 469.9), (11.872669, 47.1341205)), ((9033, 6712), (11.8156625, 47.1917117))]),
}
BOXES = ((230, 70, 90, 210), (320, 80, 70, 110), (60, 140, 250, 90), (300, 500, 600, 200))   # metres left, right, below, above


def dot(lon, lat):
    """Black tiles with a white dot of 4 m radius at lon, lat."""
    def get(layer, x, y):
        n, size = 2 ** M.LAYERS[layer][1], M.LAYERS[layer][2]
        u = ((lon + 180) / 360 * n - x) * size
        v = ((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - y) * size
        r = 4 * n * size / (2 * M.HALF * math.cos(math.radians(lat)))
        Y, X = np.mgrid[:size, :size] + .5
        return np.repeat((((X - u) ** 2 + (Y - v) ** 2 <= r * r) * 255).astype(np.uint8)[..., None], 3, 2)
    return get


def seen(im, box):
    """The middle of the white dot, in metres, as someone reads it off the picture."""
    a = np.asarray(im)
    ys, xs = np.nonzero(a.min(2) > 225)
    return box[0] + (xs.mean() + .5) / a.shape[1] * (box[1] - box[0]), box[3] - (ys.mean() + .5) / a.shape[0] * (box[3] - box[2])


class MapPicture(unittest.TestCase):
    def cases(self):
        for name, (proj, stations) in MAPS.items():
            for (x, y), place in stations:
                for l, r, b, t in BOXES:
                    yield name, proj, (x, y), place, (x - l, x + r, y - b, y + t)

    def test_dot_is_where_the_station_is(self):
        for name, proj, at, place, box in self.cases():
            for layer in M.LAYERS:
                with self.subTest(map=name, layer=layer, box=box):
                    im, missing = M.render(proj, box, layer, 1.2, dot(*place))
                    self.assertEqual(missing, 0)
                    self.assertLess(math.dist(seen(im, box), at), 1)

    def test_grid_and_lines_meet_at_the_station(self):
        name, proj, (x, y), place, box = next(self.cases())
        box = (900 - 100, 900 + 100, 12700 - 100, 12700 + 100)
        black = M.Image.new("RGB", (400, 400))
        a = np.asarray(M.draw(black, box, [{"pts": [900, 12600, 900, 12800], "osm": 5}], mark={5}, grid=100)).astype(int)
        red = (a[250] == (255, 0, 0)).all(1).nonzero()[0]
        self.assertLess(abs(red.mean() - 200), 1.5)            # x = 900 is the middle column
        row = np.asarray(M.draw(black, box, grid=100)).astype(int)[:, 300]
        self.assertEqual(list(row.any(1).nonzero()[0]), [0, 200])   # y = 12800 and y = 12700

    def test_the_shortcut_would_be_caught(self):
        """One photo stretched between two corners, without the turn, is metres off."""
        worst = 0
        for name, proj, at, (lon, lat), box in self.cases():
            (w, s), (e, n) = lonlat(proj, box[0], box[2]), lonlat(proj, box[1], box[3])
            p = box[0] + (lon - w) / (e - w) * (box[1] - box[0]), box[3] - (n - lat) / (n - s) * (box[3] - box[2])
            worst = max(worst, math.dist(p, at))
        self.assertGreater(worst, 5)

    def test_french_squares_are_the_same_squares(self):
        self.assertIn("BBOX=0.000,-152.874,152.874,0.000&", M.address("ign", 2 ** 17, 2 ** 17))


if __name__ == "__main__":
    unittest.main()
