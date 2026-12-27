"""Seats of a lift from OpenStreetMap's aerialway:occupancy (python3 -m unittest discover -s tools -p 'test_*.py').

Lifts with chairs and cabins on one rope are tagged with two numbers ("6,8", "8/10"). All digits were once run together, so
15 live chairs had 68, 810 or 520 seats (queue row 1522, 2026-12-27)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_data import lift_seats


class Seats(unittest.TestCase):
    def test_one_number(self):
        for kind, occ, want in (("chair", "4", 4), ("gondola", "10", 10), ("tram", "150", 150), ("chair", None, 0), ("chair", "", 0), ("chair", "yes", 0)):
            self.assertEqual(lift_seats(kind, occ), want, (kind, occ))

    def test_two_numbers_are_never_run_together(self):
        # a group is told whether it fits on one chair, so on a mixed lift the smaller carrier counts
        for kind, occ, want in (("chair", "6,8", 6), ("chair", "8/6", 6), ("chair", "8;10", 8), ("chair", "6 / 8", 6), ("gondola", "4-8", 4), ("tram", "80+1", 80)):
            self.assertEqual(lift_seats(kind, occ), want, (kind, occ))

    def test_a_number_no_such_lift_can_have_is_left_out(self):
        for kind, occ in (("chair", "68"), ("chair", "2400"), ("surface", "800"), ("carpet", "2500"), ("gondola", "2080")):
            self.assertEqual(lift_seats(kind, occ), 0, (kind, occ))


if __name__ == "__main__":
    unittest.main()
