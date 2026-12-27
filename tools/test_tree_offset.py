"""tools/tree_offset.py finds how far a whole map lies beside its lanes in the forest."""
import gzip
import os
import struct
import sys
import tempfile
import unittest

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tree_offset as T  # noqa: E402

CELL = 5.0
LANES = {"x": (200, 420), "y": (150, 380)}   # middles of two lanes running north and two running east


def forest():
    c = (np.arange(120) + 0.5) * CELL
    x, y = np.meshgrid(c, c)
    lane = np.zeros(x.shape, bool)
    for m in LANES["x"]:
        lane |= abs(x - m) < 5
    for m in LANES["y"]:
        lane |= abs(y - m) < 5
    return np.where(lane, 0.0, 1.0)


def lines(dx=0, dy=0):
    return ([[m + dx, 60, m + dx, 540] for m in LANES["x"]] + [[60, m + dy, 540, m + dy] for m in LANES["y"]])


class TreeOffset(unittest.TestCase):
    def test_lines_on_their_lanes_stay(self):
        g = T.best_move(forest(), CELL, T.points(lines()))
        self.assertLessEqual(max(map(abs, g["move"])), T.STEP)

    def test_a_map_moved_beside_its_lanes_is_moved_back(self):
        g = T.best_move(forest(), CELL, T.points(lines(15, -12)))
        self.assertAlmostEqual(g["move"][0], -15, delta=T.STEP)
        self.assertAlmostEqual(g["move"][1], 12, delta=T.STEP)
        self.assertGreater(g["live"], g["best"] + 0.2)

    def test_hidden_runs_and_glades_do_not_count(self):
        on = [{"pts": p} for p in lines()]
        off = [{"pts": p, k: True} for k in ("hide", "glade") for p in lines(25, 25)]
        a, b = (T.check({"trails": t, "lifts": []}, forest(), CELL) for t in (on, on + off))
        self.assertEqual(a["runs"]["n"], b["runs"]["n"])
        self.assertIsNone(a["lifts"])

    def test_open_ground_says_nothing(self):
        self.assertIsNone(T.best_move(np.zeros((120, 120)), CELL, T.points(lines())))

    def test_reads_the_file_the_app_reads(self):
        with tempfile.TemporaryDirectory() as d:
            raw = b"SWC1" + struct.pack("<IIf", 3, 2, 7.0) + bytes([0, 51, 255, 255, 0, 0]) + bytes(6)
            with gzip.open(f"{d}/canopy.z8", "wb") as f:
                f.write(raw)
            cover, cell = T.read_canopy(f"{d}/canopy.z8")
        self.assertEqual((cover.shape, cell), ((2, 3), 7.0))
        self.assertAlmostEqual(cover[0, 1], 0.2)


if __name__ == "__main__":
    unittest.main()
