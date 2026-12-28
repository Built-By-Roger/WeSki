"""tools/water.py and tools/check_water.py: which made-up links and runs lie over open water. No download."""
import os
import sys
import unittest

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_water
import water

PROJ = {"lon0": 10.0, "lat0": 45.0, "xm": 0.0, "ym": 0.0,
        "clon": [0, 1e-5, 0, 0, 0, 0, 0, 0, 0, 0], "clat": [0, 0, 1e-5, 0, 0, 0, 0, 0, 0, 0]}   # 1 m = 0.00001 degrees


def lake(x0, x1, y0, y1):
    """A window of 10 m squares from -100 to 300 m both ways, water between the given metres."""
    a = np.zeros((40, 40), bool)
    for r in range(40):
        for c in range(40):
            x, y = -95 + 10 * c, 295 - 10 * r
            a[r, c] = x0 < x < x1 and y0 < y < y1
    return water.Water(a, west=10 - 0.001, north=45 + 0.003, dlon=1e-4, dlat=1e-4)


class Stretches(unittest.TestCase):
    def test_straight_across(self):
        s = water.stretches([0, 100, 200, 100], PROJ, lake(50, 90, 0, 200))
        self.assertEqual(len(s), 1)
        self.assertAlmostEqual(s[0][0], 50, delta=3)
        self.assertAlmostEqual(s[0][1], 90, delta=3)

    def test_round_the_lake(self):
        self.assertEqual(water.stretches([0, -50, 200, -50], PROJ, lake(50, 90, 0, 200)), [])

    def test_two_lakes_are_two_stretches(self):
        w = lake(50, 90, 0, 200)
        w.mask |= lake(130, 160, 0, 200).mask
        self.assertEqual(len(water.stretches([0, 100, 200, 100], PROJ, w)), 2)

    def test_outside_the_window_is_not_water(self):
        self.assertEqual(water.stretches([5000, 5000, 5100, 5000], PROJ, lake(50, 90, 0, 200)), [])

    def test_a_walk_that_ends_on_the_shore_crosses_nothing(self):
        w = lake(50, 90, 0, 200)
        self.assertTrue(water.crossed([0, 100, 200, 100], PROJ, w))
        self.assertFalse(water.crossed([0, 100, 70, 100], PROJ, w))       # a lift bottom, 20 m inside the edge of the squares
        self.assertFalse(water.crossed([70, 100, 0, 100], PROJ, w))
        self.assertTrue(water.crossed([0, 100, 88, 100], PROJ, w))        # 38 m of lake is no shore
        self.assertFalse(water.crossed([0, -50, 200, -50], PROJ, w))


class Tiles(unittest.TestCase):
    """The window is cut out of tiles of 3 degrees; a wrong row reads as "no water" without a word."""

    def cut(self, west, north, shape):
        out = np.zeros(shape, np.uint8)
        for left, top, value in ((9, 48, 1), (12, 48, 2), (9, 45, 3), (12, 45, 4)):      # four tiles of 30 x 30, 0.1 degree squares
            tile = np.full((30, 30), value * 10, np.uint8)
            tile[5, 7] = value
            water.paste(out, west, north, 0.1, 0.1, left, top, 30, 30, lambda c, r, w, h, t=tile: t[r:r + h, c:c + w])
        return out

    def test_inside_one_tile(self):
        got = self.cut(9.5, 47.7, (6, 6))           # column 5, row 3 of the first tile
        self.assertEqual(got[2, 2], 1)
        self.assertEqual((got == 10).sum(), 35)

    def test_across_four_tiles(self):
        got = self.cut(11.5, 45.4, (12, 14))        # 4 rows of the upper tiles, 5 columns of the left ones
        self.assertEqual([got[0, 0], got[0, 13], got[11, 0], got[11, 13]], [10, 20, 30, 40])
        self.assertEqual(got[4 + 5, 5 + 7], 4)
        self.assertEqual((got == 0).sum(), 0)

    def test_no_data_is_an_error(self):
        with self.assertRaises(SystemExit):
            water.known(np.zeros((10, 10), np.uint8), "a map")
        water.known(np.full((10, 10), 30, np.uint8), "a map")


class Links(unittest.TestCase):
    MAP = {"trails": [{"id": 0, "name": "Blue", "d": 1, "osm": 1, "pts": [0, 100, 200, 100]},
                      {"id": 1, "name": "Gone", "d": 1, "osm": 2, "pts": [0, 100, 200, 100], "hide": 1}],
           "lifts": [{"id": 0, "name": "Chair"}, {"id": 1, "name": "Tow"}],
           "pois": [{"name": "Hotel", "kind": "lodge", "n": 2, "x": 0, "y": 100}],
           "graph": {"nodes": [[0, 0, 0], [0, 100, 0], [0, 100, 0], [200, 100, 0], [200, 0, 0], [0, 200, 0], [200, 200, 0]],
                     "edges": [{"a": 0, "b": 1, "k": "l", "r": 0, "len": 100, "pts": [0, 0, 0, 100]},
                               {"a": 4, "b": 3, "k": "l", "r": 1, "len": 100, "pts": [200, 0, 200, 100]},
                               {"a": 2, "b": 3, "k": "w", "r": -1, "len": 200, "bi": True, "pts": [0, 100, 200, 100]},
                               {"a": 0, "b": 4, "k": "w", "r": -1, "len": 200, "bi": True, "pts": [0, 0, 200, 0]},
                               {"a": 1, "b": 6, "k": "x", "r": -1, "len": 224, "bi": False, "pts": [0, 100, 200, 200]},
                               {"a": 5, "b": 6, "k": "w", "r": -1, "len": 200, "bi": True, "pts": [0, 200, 100, 190, 200, 200]},
                               {"a": 5, "b": 6, "k": "w", "r": -1, "len": 11, "bi": True, "pts": [0, 200, 11, 200]}]}}

    def test_only_straight_links_we_made(self):
        kinds = {(e["a"], e["b"]): what for _, e, what in check_water.made_up(self.MAP)}
        # an OpenStreetMap path has a point every 12 m, so a bent one and a short piece of one are not ours
        self.assertEqual(kinds, {(2, 3): "place", (0, 4): "lift to lift", (1, 6): "join"})

    def test_finds(self):
        R = {**self.MAP, "proj": PROJ}
        got = check_water.check(R, lake(50, 90, -20, 180))
        self.assertEqual([(f["what"], round(f["wet"], -1)) for f in got],
                         [("lift to lift", 40), ("place", 40), ("join", 50), ("run", 40)])   # the join is slanted: 45 m
        self.assertEqual(got[0]["name"], "Chair (bottom) - Tow (bottom)")
        self.assertEqual(got[1]["name"], "Hotel - Tow (top)")
        self.assertEqual(got[3]["name"], "Blue")
        self.assertTrue(all(f["name"] != "Gone" for f in got if f["what"] == "run"), "a hidden run is not reported")

    def test_a_corner_of_the_shore_is_not_reported(self):
        R = {**self.MAP, "proj": PROJ, "trails": []}
        self.assertEqual(check_water.check(R, lake(-20, 0, -20, 180)), [])

    def test_a_river_just_beside_the_line(self):
        """The squares of a narrow river have gaps: the link passes through one, the water is 10 m to the side."""
        R = {**self.MAP, "proj": PROJ, "trails": []}
        got = [f for f in check_water.check(R, lake(50, 70, 5, 30)) if f["what"] == "lift to lift"]
        self.assertEqual([(f["wet"], round(f["beside"], -1), f["across"]) for f in got], [(0, 20, True)])


if __name__ == "__main__":
    unittest.main()
