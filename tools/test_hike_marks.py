"""tools/hike_marks.py: the mark of a hike on a built map, and the lookup of the names in a config's "links"."""
import copy
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hike_marks

LIFT = "Chair (top)"


def built(line=(0, 0, 400, 0), a=1, b=2):
    """A lift to (0, 0), a walk from there to the top of the run "Bowl" at (400, 0), and the run."""
    return {"id": "x", "trails": [{"id": 0, "osm": 7, "name": "Bowl", "pts": [400, 0, 400, -900]}], "lifts": [{"name": "Chair"}],
            "pois": [{"kind": "lift", "name": "Chair (base)", "n": 0}, {"kind": "lifttop", "name": LIFT, "n": 1}],
            "graph": {"nodes": [[0, -900, 0], [0, 0, 0], [400, 0, 0], [400, -900, 0]], "edges": [
                {"a": 0, "b": 1, "k": "l", "r": 0, "len": 900, "pts": [0, -900, 0, 0]},
                {"a": a, "b": b, "k": "w", "r": -1, "len": 400, "bi": True, "pts": list(line)},
                {"a": 2, "b": 3, "k": "p", "r": 0, "len": 900, "pts": [400, 0, 400, -900]}]}}


def climbs(metres):
    return lambda x, y: metres * max(0, min(400, x)) / 400


class Marks(unittest.TestCase):
    def put(self, how, elev, R=None):
        R = R or built()
        was = copy.deepcopy(R)
        hike_marks.put(R, [[LIFT, "trail:Bowl", how]], elev)
        walk = R["graph"]["edges"][1]
        got = {k: walk.pop(k) for k in ("hike", "gate") if k in walk}
        self.assertEqual(R, was)        # nothing else changes
        return got

    def test_30_metres_climbed_make_a_hike(self):
        self.assertEqual(self.put("hike", climbs(31)), {"hike": 1})
        self.assertEqual(self.put("hike", climbs(29)), {})

    def test_the_gate_is_marked_on_a_plain_walk_too(self):
        self.assertEqual(self.put("hike gate", climbs(40)), {"hike": 1, "gate": 1})
        self.assertEqual(self.put("hike gate", climbs(20)), {"gate": 1})

    def test_the_climb_counts_on_the_way_to_the_run(self):
        self.assertEqual(self.put("hike", climbs(-60)), {})
        turned = lambda: built((400, 0, 0, 0), 2, 1)        # the line is stored from the run to the lift
        self.assertEqual(self.put("hike", climbs(60), turned()), {"hike": 1})
        self.assertEqual(self.put("hike", climbs(-60), turned()), {})

    def test_up_and_down_again_counts_all_that_is_climbed(self):
        self.assertEqual(self.put("hike", lambda x, y: 50 - abs(x - 200) / 4), {"hike": 1})

    def test_a_link_that_is_no_hike_is_left_alone(self):
        R = built()
        hike_marks.put(R, [[LIFT, "trail:Bowl"]], climbs(60))
        self.assertEqual(R, built())

    def test_a_line_turned_round_keeps_x_before_y(self):
        self.assertEqual(hike_marks.back([1, 2, 3, 4, 5, 6]), [5, 6, 3, 4, 1, 2])


class Names(unittest.TestCase):
    def bad(self, *links, R=None):
        R = R or built()
        return hike_marks.unknown_names(links, R["trails"], hike_marks.lift_ends(R["pois"], R["lifts"]))

    def test_names_as_the_build_reads_them(self):
        self.assertEqual(self.bad([LIFT, "trail:Bowl", "hike"], ["trail:#7", LIFT], ["trail:Bowl (bottom)", "Chair (base)"]), [])
        self.assertEqual(self.bad(["Chair", "trail:Bowls"], ["trail:#8", LIFT]), ["Chair", "trail:Bowls", "trail:#8"])

    def test_a_hike_starts_at_a_run_not_at_its_bottom(self):
        self.assertEqual(self.bad(["trail:Bowl (bottom)", "trail:Bowl", "hike"]), ["trail:Bowl (bottom)"])

    def test_a_lift_whose_place_the_map_leaves_out(self):
        R = built()
        R["pois"] = []
        self.assertEqual(self.bad([LIFT, "trail:Bowl", "hike"], R=R), [])
        hike_marks.put(R, [[LIFT, "trail:Bowl", "hike"]], climbs(60))
        self.assertEqual(R["graph"]["edges"][1].get("hike"), 1)


if __name__ == "__main__":
    unittest.main()
