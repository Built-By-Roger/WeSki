"""Tests of tools/bulk/unlisted_runs.py: easy-coloured runs that no resort list covers, steepest first.
Run: python -m unittest discover -s tools -p 'test_*.py'"""
import os
import sys
import unittest

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
import unlisted_runs as u  # noqa: E402

H = np.fromfunction(lambda j, i: i * 10 * 0.2, (50, 100))    # 20 % slope towards the east, 10 m grid


def run(i, name=None, d=0, x=100.0, length=200, **more):
    """A run of `length` metres straight down the 20 % slope."""
    return {"id": i, "osm": 100 + i, "name": name, "d": d, "len": length, "top": 50, "bot": 10,
            "pts": [x + length, 100.0, x, 100.0], **more}


def ids(trails, *lists, **more):
    return [T["osm"] for T, _ in u.unlisted({"trails": trails, "grid": {"cell": 10}, **more}, H, list(lists))]


class Unlisted(unittest.TestCase):
    def test_named_and_unnamed_easy_runs_no_list_covers_are_shown(self):
        self.assertEqual(ids([run(1, "Midway"), run(2), run(3, "Listed")], {"runs": {"Listed": 0}}), [101, 102])

    def test_a_run_settled_in_any_of_the_lists_is_left_out(self):
        runs = [run(1, "Midway"), run(2), run(3), run(4), run(5)]
        self.assertEqual(ids(runs, {"runs": {}}, {"runs": {"Midway": 1}, "way_ratings": {"102": 1}, "keep_live": {"103": 1},
                                                  "unconfirmed": {"104": "not drawn"}, "changes": [{"way": "105"}]}), [])

    def test_a_run_known_by_its_number_is_left_out(self):
        off = {"scheme": "colour", "runs": {}, "numbers": {"14": 1}}
        self.assertEqual(ids([run(1, ref="14"), run(2, ref="15")], off), [102])

    def test_hidden_short_and_flat_runs_are_left_out(self):
        flat = run(3)
        flat["pts"] = [100.0, 100.0, 100.0, 300.0]             # along the slope
        self.assertEqual(ids([run(1, hide="closed"), run(2, length=90), flat, run(4)], {"runs": {}}), [104])

    def test_easy_means_green_or_blue_as_drawn(self):
        # North America: green circle and blue square; Europe: green and blue piste, so not the red one (also level 1)
        self.assertEqual(ids([run(1, d=0), run(2, d=1), run(3, d=2)], {"runs": {}}), [101, 102])
        self.assertEqual(ids([run(1, d=0, c=1), run(2, d=1, c=2)], {"runs": {}}, scheme="eu"), [101])

    def test_steepest_first(self):
        gentle = run(1, x=0.0)
        gentle["pts"] = [180.0, 100.0, 0.0, 200.0]             # aslant, so less steep
        self.assertEqual(ids([gentle, run(2)], {"runs": {}}), [102, 101])


if __name__ == "__main__":
    unittest.main()
