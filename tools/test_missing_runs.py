"""python3 -m unittest tools/test_missing_runs.py"""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
import missing_runs as m  # noqa: E402


def run(i, name, d, drop, length=1000, **k):
    return dict({"id": i, "osm": 100 + i, "name": name, "d": d, "len": length, "top": 2000, "bot": 2000 - drop}, **k)


class MissingRuns(unittest.TestCase):
    OFF = {"runs": {"Green A": 0, "Green B": 0, "Green C": 0, "Apache Pass": 0, "Blue A": 1, "Blue B": 1, "Blue C": 1, "Power Line": 1}}

    def map(self, *more):
        t = [("Green A", 0, 100), ("Green B", 0, 110), ("Green C", 0, 120), ("Apache Pass", 0, 230),
             ("Blue A", 1, 200), ("Blue B", 1, 210), ("Blue C", 1, 220)]
        return {"trails": [run(i, *r) for i, r in enumerate(t)] + list(more)}

    def found(self, R, off=None):
        return [(n, lv, [(k, T["name"]) for k, T, _ in c]) for n, lv, c in m.candidates(R, off or self.OFF)]

    def test_a_steep_green_with_a_listed_name_is_a_candidate_for_the_missing_blue(self):
        self.assertEqual(self.found(self.map()), [("Power Line", 1, [("steep", "Apache Pass")])])

    def test_a_run_that_is_shown_is_not_missing(self):
        self.assertEqual(self.found(self.map(run(7, "Power Line", 1, 200))), [])

    def test_a_run_the_list_does_not_have_is_a_guess(self):
        self.assertIn(("guess", None), self.found(self.map(run(7, None, 0, 50)))[0][2])

    def test_hidden_runs_are_no_candidates(self):
        R = self.map()
        R["trails"][3]["hide"] = "closed"
        self.assertEqual(self.found(R), [("Power Line", 1, [])])

    def test_a_line_someone_already_looked_up_is_left_out(self):
        off = dict(self.OFF, changes=[{"run": "Apache Pass", "way": "103"}])
        self.assertEqual(self.found(self.map(), off), [("Power Line", 1, [])])


if __name__ == "__main__":
    unittest.main()
