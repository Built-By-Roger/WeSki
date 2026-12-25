"""python3 -m unittest discover -p 'test_*.py' (in tools/): which chairs tools/slow_chairs.py asks us to look at (#841)."""
import unittest

import slow_chairs as s


def chair(**k):
    return {"osm": 1, "name": "A", "kind": "chair", "seats": 4, "len": 1200, "dur": 500, **k}


class SlowChairs(unittest.TestCase):
    def found(self, lift, tags=None):
        return bool(s.slow_chairs({"lifts": [lift]}, {"way_tags": {"1": tags}} if tags else {}))

    def test_a_long_slow_quad_is_listed(self):
        self.assertTrue(self.found(chair()))

    def test_fast_short_small_or_marked_chairs_are_not(self):
        for k in ({"dur": 240}, {"len": 800}, {"seats": 3}, {"seats": None}, {"hide": "member lift"}, {"kind": "surface"}, {"dur": 0}):
            self.assertFalse(self.found(chair(**k)), k)

    def test_a_chair_marked_detachable_but_shown_slow_is_listed_whatever_its_size(self):
        self.assertTrue(self.found(chair(detach=True, seats=None, len=500, dur=208)))
        self.assertFalse(self.found(chair(detach=True, dur=240)))
        self.assertFalse(self.found(chair(detach=True, hide="closed")))

    def test_a_source_in_the_config_settles_it(self):
        self.assertFalse(self.found(chair(), {"aerialway:duration": "8.3"}))
        self.assertFalse(self.found(chair(), {"aerialway:detachable": "yes"}))
        self.assertFalse(self.found(chair(detach=True), {"aerialway:detachable": "no"}))   # kept slow on purpose
        self.assertTrue(self.found(chair(), {"aerialway:occupancy": "4"}))

    def test_the_order_comes_from_its_own_table(self):
        text = "## Other\n| 1 | X (`x`) |\n## The order (first 2)\n| 1 | Vail (`vail`) | a |\n| 2 | B (`b`) | a |\n## Next\n| 3 | Y (`y`) |\n"
        self.assertEqual(s.famous(text), {"vail": 1, "b": 2})


if __name__ == "__main__":
    unittest.main()
