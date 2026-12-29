"""Ski joins measured at build time and taken out by hand (tools/ski_joins.py, #657), on made-up ground.
python3 -m unittest discover -s tools -p 'test_*.py'"""
import contextlib
import io
import os
import re
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ski_joins as sj  # noqa: E402

LINE = [0, 0, 200, 0]


def ridge(top):
    """Level at both ends, `top` metres higher half way along LINE."""
    return lambda x, y: 1000 + top * (1 - abs(x - 100) / 100)


class Measure(unittest.TestCase):
    def test_the_whole_line_counts_not_the_two_ends(self):
        self.assertFalse(sj.never_used(LINE, False, ridge(0)))
        self.assertFalse(sj.never_used(LINE, False, ridge(39)))
        self.assertTrue(sj.never_used(LINE, False, ridge(41)))

    def test_a_join_skied_both_ways_stays_when_one_way_works(self):
        down = lambda x, y: 1000 - 0.3 * x
        self.assertFalse(sj.never_used(LINE[2:] + LINE[:2], True, down))
        self.assertTrue(sj.never_used(LINE[2:] + LINE[:2], False, down))

    def test_a_bend_is_followed(self):
        p = sj.profile([0, 0, 100, 0, 100, 50], lambda x, y: 1000 - y)
        self.assertAlmostEqual(p["len"], 150)
        self.assertAlmostEqual(p["pitch"], 45)
        self.assertAlmostEqual(p["down"], 50)

    def test_the_numbers_are_those_of_the_directions(self):
        with open(os.path.join(sj.__file__.rsplit("tools", 1)[0], "src", "routing.js")) as f:
            js = f.read()
        for name in ("JOIN_STEP", "JOIN_WINDOW", "JOIN_WALK_UP", "JOIN_MAX_UP", "JOIN_LONG"):
            self.assertEqual(float(re.search(rf"const {name} = (\d+);", js)[1]), getattr(sj, name), name)
        self.assertEqual([float(v) for v in re.search(r"const JOIN_DEG = \[(.*?)\];", js)[1].split(",")], list(sj.JOIN_DEG))


TRAILS = [{"name": "Upper", "osm": 1}, {"name": "Lower", "osm": 2}, {"name": "", "osm": 3}]
EDGES = [{"k": "p", "r": 0, "a": 0, "b": 1}, {"k": "p", "r": 1, "a": 2, "b": 3}, {"k": "p", "r": 2, "a": 4, "b": 5}]
POIS = [{"kind": "lift", "name": "Chair (base)", "n": 6}, {"kind": "food", "name": "Hut", "n": 1}]
WHERE = {1: 0, 2: 200, 3: 300, 5: 400, 6: 500}


def join(a, b, bi=False, k="x"):
    return {"k": k, "r": -1, "a": a, "b": b, "bi": bi, "len": 200, "pts": [WHERE[a], 0, WHERE[b], 0]}


def level(x, y):
    return 1000


class Settle(unittest.TestCase):
    def settle(self, *wanted, elev=level, cand=None):
        made = [join(1, 2), join(3, 6), join(5, 6, True, "w")]
        self.cand, said = {} if cand is None else cand, io.StringIO()
        mapped = {**made[0], "k": "w"}   # a real path between the same two points is never touched
        with contextlib.redirect_stdout(said):
            stay, dropped = sj.settle([*EDGES, mapped, *made], made, self.cand, sj.places(EDGES, TRAILS, POIS), list(wanted), elev)
        self.assertTrue(any(e is mapped for e in stay))
        self.assertEqual(len(stay) + len([e for e in made if all(e is not s for s in stay)]), 7)
        return {(e["a"], e["b"]) for e in made if all(e is not s for s in stay)}, dropped, said.getvalue()

    def test_a_join_over_a_rise_is_left_out_but_can_come_back(self):
        gone, dropped, said = self.settle(elev=lambda x, y: ridge(60)(x, y) if x <= 200 else 1000)
        self.assertEqual((gone, dropped, said), ({(1, 2)}, [], ""))
        self.assertEqual(self.cand[1, 2][1], sj.CLIMB)

    def test_by_hand_by_name_way_number_and_lift(self):
        for entry, ab in ((["trail:Upper", "trail:Lower", "a wood lies between"], (1, 2)), (["trail:#1", "trail:#2"], (1, 2)),
                          (["trail:Lower", "Chair (base)"], (3, 6)), (["Chair (base)", "trail:#3"], (5, 6))):   # the last: both ways
            gone, dropped, said = self.settle(entry)
            self.assertEqual((gone, len(dropped)), ({ab}, 1))
            self.assertTrue(said.startswith("joins taken out by hand"), said)

    def test_one_taken_out_by_hand_does_not_come_back(self):
        gone, dropped, _ = self.settle(["trail:Upper", "trail:#3"], cand={(1, 5): (join(1, 5), "water")})
        self.assertEqual((gone, len(dropped), self.cand), (set(), 1, {}))

    def test_an_entry_that_matches_nothing_is_said(self):
        for entry, word in ((["trail:Gone", "trail:Lower"], "check the names"), (["trail:Lower", "trail:Upper"], "swap the two"),
                            (["trail:Upper"], "is not"), ("trail:Upper", "is not")):
            gone, dropped, said = self.settle(entry)
            self.assertEqual((gone, dropped), (set(), []))
            self.assertTrue(said.startswith("LOOK: drop_links") and word in said, said)


if __name__ == "__main__":
    unittest.main()
