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
try:
    from barriers import only_way
except ImportError:   # shapely
    only_way = None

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


class SortOut(unittest.TestCase):
    def test_what_lies_between_comes_before_the_climb(self):
        """A river gorge is no climber: the build may still lead the join over a bridge."""
        pts, links = [(0, 0), (200, 0)], [(0, 1, "x", False)]
        gorge = ridge(-60)
        self.assertEqual(sj.sort_out(links, pts, lambda a, b: "river", gorge), ([], [(0, 1, "x", False, "river")], []))
        self.assertEqual(sj.sort_out(links, pts, lambda a, b: None, gorge), ([], [], [(0, 1, False)]))
        self.assertEqual(sj.sort_out(links, pts, lambda a, b: None, ridge(9)), (links, [], []))
        walk = [(0, 1, "w", True)]
        self.assertEqual(sj.sort_out(walk, pts, lambda a, b: None, gorge), (walk, [], []))


# Lift A tops out at 0, where Alpha and Gamma start; lift B tops out at 2, where Beta starts. The ground is level but for a hill
# of 60 m under y = 100: a join drawn along that line climbs.
TRAILS = [{"name": "Alpha", "osm": 1}, {"name": "Beta", "osm": 2}, {"name": "Gamma", "osm": 3}, {"name": "", "osm": 4}]
POIS = [{"kind": "lift", "name": "A (base)", "n": 10}, {"kind": "lift", "name": "B (base)", "n": 20}, {"kind": "food", "name": "Hut", "n": 1}]
WAYS = [{"k": k, "r": r, "a": a, "b": b, "bi": False, "len": 100, "pts": [0, 0, 100, 0]}
        for k, r, a, b in (("l", 0, 10, 0), ("l", 1, 20, 2), ("p", 0, 0, 1), ("p", 1, 2, 3), ("p", 2, 0, 5))]


def hill(x, y):
    return ridge(60)(x, y) if y == 100 else 1000


def join(a, b, m=50, bi=False, climbs=False):
    y = 100 if climbs else 0
    return {"k": "x", "r": -1, "a": a, "b": b, "bi": bi, "len": m, "pts": [0, y, 200, y]}


@unittest.skipUnless(only_way, "shapely is not installed")
class Settle(unittest.TestCase):
    HOME = [join(1, 10), join(3, 10), join(5, 10)]

    def settle(self, made, cand=(), wanted=None):
        """(the joins that stay, what is printed)"""
        path = {**WAYS[2], "k": "w", "r": -1, "a": 1, "b": 20}   # a mapped path is never touched, whatever it joins
        said = io.StringIO()
        with contextlib.redirect_stdout(said):
            stay = sj.settle([*WAYS, path, *made] if (1, 20) not in dict(cand) else [*WAYS, *made], made, dict(cand), TRAILS, POIS, wanted, hill, only_way)
        self.assertTrue(all(any(w is e for e in stay) for w in WAYS))
        return {(e["a"], e["b"]) for e in stay if e["k"] == "x"}, said.getvalue()

    def test_a_climbing_join_is_left_out_with_its_runs_named(self):
        stay, said = self.settle([*self.HOME, join(3, 20, climbs=True)])
        self.assertEqual(stay, {(1, 10), (3, 10), (5, 10)})
        self.assertIn("ski joins left out, they climb too much on the way: 50 m at 0, 100 (trail:Beta = trail:#2 -> B (base))", said)
        self.assertNotIn("LOOK", said)

    def test_the_only_way_comes_back(self):
        for edge, why, word in ((join(1, 20, 60, climbs=True), sj.CLIMB, "climbs too much"), (join(1, 20, 60), "river", "leads through a river")):
            stay, said = self.settle(self.HOME, {(1, 20): (edge, why)})
            self.assertIn((1, 20), stay)
            self.assertIn(f"LOOK: the only way between two lifts {word}", said)

    def test_a_climbing_join_never_lets_one_through_a_river_come_back(self):
        """Directions never use the climbing one, so people are told there is no way instead of being led through the river."""
        climb, river = join(1, 20, 60, climbs=True), join(3, 20, 40)
        for made, cand in ((self.HOME, {(1, 20): (climb, sj.CLIMB), (3, 20): (river, "river")}),
                           ([*self.HOME, join(5, 20, 60, climbs=True)], {(3, 20): (river, "river"), (1, 20): (join(1, 20, 30), "cliff")})):
            stay, said = self.settle(made, cand)
            self.assertNotIn((3, 20), stay)
            self.assertIn("LOOK: the only way between two lifts climbs too much", said)
            self.assertNotIn("the only way between two lifts leads through", said)

    def test_nothing_comes_back_in_the_place_of_one_taken_out(self):
        cand = {(1, 20): (join(1, 20, 90), "water")}
        made = [*self.HOME, join(5, 20, 80)]
        stay, said = self.settle(made, cand, [["trail:Gamma", "B (base)", "a wood lies between"]])
        self.assertEqual(stay, {(1, 10), (3, 10), (5, 10)})
        self.assertIn("LOOK: drop_links: a join taken out was the only way between two lifts", said)

    def test_taken_out_by_name_way_number_and_lift(self):
        for entry, ab in ((["trail:Alpha", "A (base)"], (1, 10)), (["trail:#3", "A (base)"], (5, 10)), (["B (base)", "trail:Beta"], (3, 20))):
            made = [*self.HOME, join(3, 20, bi=True)]   # the last: joined both ways, so either order
            stay, said = self.settle(made, wanted=[entry])
            self.assertEqual({(e["a"], e["b"]) for e in made} - stay, {ab})
            self.assertIn("joins taken out by hand", said)

    def test_a_run_that_is_cut_off_is_said(self):
        _, said = self.settle(self.HOME, wanted=[["trail:Gamma", "A (base)"]])
        self.assertIn("LOOK: runs cut off by a join left or taken out: no way to a lift from the bottom of trail:Gamma = trail:#3", said)
        _, said = self.settle([*self.HOME[:2], join(5, 10, climbs=True)])
        self.assertIn("no way to a lift from the bottom of trail:Gamma", said)

    def test_an_entry_that_takes_nothing_out_is_said(self):
        cand = {(5, 20): (join(5, 20), "water")}
        for wanted, word in (([["trail:Gone", "A (base)"]], "check the names"), ([["A (base)", "trail:Alpha"]], "swap the two"),
                             ([["trail:Gamma", "B (base)"]], "left out without"), ([["trail:Alpha"]], "is not"), ("trail:Alpha", "is not"), (5, "is not")):
            stay, said = self.settle(self.HOME, cand, wanted)
            self.assertEqual(stay, {(1, 10), (3, 10), (5, 10)})
            self.assertIn("LOOK: drop_links", said)
            self.assertIn(word, said)
        self.assertNotIn("drop_links", self.settle(self.HOME, wanted=None)[1])


class Shown(unittest.TestCase):
    def test_one_run_only(self):
        """Two runs meet: the name of one is never shown with the number of the other."""
        ways = [{"k": "p", "r": 3, "a": 0, "b": 1}, {"k": "p", "r": 0, "a": 1, "b": 2}]
        at, show = sj.places(ways, TRAILS, [])
        self.assertEqual(show, {0: "trail:#4", 1: "trail:Alpha = trail:#1", 2: "trail:Alpha = trail:#1"})
        self.assertEqual(at[1], {"trail:#4", "trail:Alpha", "trail:#1"})


if __name__ == "__main__":
    unittest.main()
