"""tools/walk_up.py: the climbed part of a run becomes a walk, and nothing else on the map changes."""
import copy
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import walk_up

LINE = [v for x in range(0, 1001, 10) for v in (x, 0)]


def built():
    """A run 1,000 m long in two edges, and another run that starts at their joint (500, 0)."""
    return {"id": "x", "proj": {"xm": 0, "ym": 0, "lon0": 0, "lat0": 0, "clon": [0, 1e-5] + [0] * 8, "clat": [0, 0, 1e-5] + [0] * 7},
            "trails": [{"id": 0, "osm": 7, "name": "Saddle", "pts": LINE[:]}, {"id": 1, "osm": 8, "name": "Side", "pts": [500, 0, 500, -90]}],
            "graph": {"nodes": [[0, 0, 0], [500, 0, 0], [1000, 0, 0], [500, -90, 0]], "edges": [
                {"a": 0, "b": 1, "k": "p", "r": 0, "len": 500, "bi": False, "pts": LINE[:102]},
                {"a": 1, "b": 2, "k": "p", "r": 0, "len": 500, "bi": False, "pts": LINE[100:]},
                {"a": 1, "b": 3, "k": "p", "r": 1, "len": 90, "bi": False, "pts": [500, 0, 500, -90]}]}}


def rises(metres):
    """Flat to x = 200, then up by so many metres to x = 400, then flat."""
    return lambda x, y: metres * max(0, min(200, x - 200)) / 200


def deg(*xs):
    return [[x * 1e-5, 0] for x in xs]


class WalkUp(unittest.TestCase):
    def test_only_the_part_between_the_points_is_walked(self):
        R = built()
        self.assertEqual([(w, round(far), round(up)) for w, far, up in walk_up.apply(R, {"7": deg(200, 400)}, rises(20))], [("7", 200, 20)])
        self.assertEqual([(e["k"], e["r"], e["len"], e["bi"]) for e in R["graph"]["edges"]],
                         [("p", 0, 200, False), ("w", -1, 200, True), ("p", 0, 100, False), ("p", 0, 500, False), ("p", 1, 90, False)])
        self.assertNotIn("hike", R["graph"]["edges"][1])
        self.assertEqual(R["trails"], built()["trails"])        # drawn whole, as before

    def test_30_metres_climbed_carry_the_mark_of_a_hike(self):
        R = built()
        walk_up.apply(R, {"7": deg(200, 400)}, rises(31))
        self.assertEqual([e.get("hike") for e in R["graph"]["edges"] if e["k"] == "w"], [1])

    def test_a_joint_on_the_way_stays_joined(self):
        R = built()
        walk_up.apply(R, {"7": deg(400, 600)}, rises(20))
        walks = [e for e in R["graph"]["edges"] if e["k"] == "w"]
        self.assertEqual([e["len"] for e in walks], [100, 100])
        self.assertEqual((walks[0]["b"], walks[1]["a"]), (1, 1))

    def test_points_that_do_not_fit_stop_the_build(self):
        for what in ({"9": deg(200, 400)}, {"7": [[200e-5, 50e-5], [400e-5, 0]]}, {"7": deg(400, 200)}):
            with self.assertRaises(ValueError):
                walk_up.apply(built(), copy.deepcopy(what), rises(20))

    def test_a_map_without_the_key_is_left_alone(self):
        R = built()
        self.assertEqual(walk_up.apply(R, {}, rises(20)), [])
        self.assertEqual(R, built())


if __name__ == "__main__":
    unittest.main()
