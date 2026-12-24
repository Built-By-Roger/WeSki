import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
from live_vs_file import compare

OFF = {"scheme": "colour", "runs": {"Alpha": 2, "Beta": 1, "Gamma": 1}, "numbers": {"7": 3}, "way_ratings": {"105": 1},
       "changes": ["text", {"way": 102, "from": 2, "to": 1}], "keep_live": {"103": 2}}


def run(osm, name, c, **more):
    return {"osm": osm, "name": name, "c": c, "d": max(0, c - 1), "len": 100, **more}


def kinds(*trails):
    return [(r[0], r[1], r[-1]) for r in compare(trails, OFF)]


class Compare(unittest.TestCase):
    def test_easier_by_name_number_and_way(self):
        self.assertEqual(kinds(run(101, "Alpha", 1), run(104, None, 2, ref="7"), run(105, "Alpha", 0)),
                         [("EASIER", "101", "-"), ("EASIER", "104", "-"), ("EASIER", "105", "-")])

    def test_harder_says_what_the_file_has(self):
        self.assertEqual(kinds(run(102, "Beta", 2), run(103, "Gamma", 2), run(106, "Beta", 3)),
                         [("harder", "102", "change"), ("harder", "103", "held"), ("harder", "106", "-")])

    def test_wrong_mark(self):
        self.assertEqual(kinds(run(101, "Alpha", 2, unl=1), run(108, "Alpha", 2, unl=1, u=1), run(109, "Omega", 2, unl=1)),
                         [("unlisted", "101", "-")])

    def test_same_level_and_hidden_runs_say_nothing(self):
        self.assertEqual(kinds(run(101, "Alpha", 2), run(101, "Alpha", 0, hide=1)), [])

    def test_us_levels_use_the_difficulty(self):
        off = {"runs": {"Alpha": 2}}
        self.assertEqual([r[0] for r in compare([{"osm": 1, "name": "Alpha", "d": 1, "len": 9}], off)], ["EASIER"])


if __name__ == "__main__":
    unittest.main()
