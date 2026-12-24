import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
import easier_at_rebuild as e  # noqa: E402


def run(**kw):
    return {"osm": 1, "name": "", "len": 200, "d": 1, "c": 2, **kw}


def kinds(T, off, cfg=None):
    off = {"scheme": "colour", "runs": {}, **off}
    return [r["kind"] for r in e.look("x", {"scheme": "eu", "trails": [T]}, off, cfg or {})]


class EasierAtRebuild(unittest.TestCase):
    def test_a_name_that_is_easier_on_the_list(self):
        self.assertEqual(kinds(run(name="Rossa"), {"runs": {"Rossa": 1}}), ["easier"])
        change = {"run": "Rossa", "to": 1, "source": "map"}
        self.assertEqual(kinds(run(name="Rossa"), {"runs": {"Rossa": 1}, "changes": [change]}), ["allowed"])
        self.assertEqual(kinds(run(name="Rossa"), {"runs": {"Rossa": 1}, "changes": ["a sentence"]}), ["easier"])

    def test_a_pin_holds_the_run(self):
        self.assertEqual(kinds(run(name="Rossa"), {"runs": {"Rossa": 1}, "way_ratings": {"1": 2}}), [])
        self.assertEqual(kinds(run(name="Rossa"), {"way_ratings": {"1": 1}, "keep_live": {"1": 2}}), [])

    def test_a_harder_level_kept_under_the_resorts_colour_holds_the_run(self):
        off = {"runs": {"Trees": 3}}
        black = run(name="Trees", d=3, c=3)
        self.assertEqual(kinds(black, off), ["easier"])
        self.assertEqual(kinds(black, {**off, "way_levels": {"1": 3}}), [])
        self.assertEqual(kinds(run(name="Trees", d=3, c=4), {**off, "way_levels": {"1": 3}}), ["easier"])   # its colour is

    def test_a_number_counts_only_where_the_live_rating_came_from_a_list(self):
        self.assertEqual(kinds(run(ref="7"), {"numbers": {"7": 1}}), [])
        self.assertEqual(kinds(run(ref="7", ok=True), {"numbers": {"7": 1}}), ["number only"])

    def test_a_guess_or_a_lost_entry_falls_back_to_openstreetmap(self):
        self.assertEqual(kinds(run(), {"unconfirmed": {"1": "kept red"}}), ["nothing holds"])
        self.assertEqual(kinds(run(ok=True), {}), ["nothing holds"])
        self.assertEqual(kinds(run(ok=True, d=0, c=0), {}), [])

    def test_both_parts_of_a_new_cut_are_looked_at(self):
        off = {"way_ratings": {"1": 2, str(e.SECOND + 1): 1}}
        self.assertEqual(kinds(run(), off, {"split_ways": {"1": [[0, 0], "", ""]}}), ["easier"])

    def test_two_branches_are_put_together(self):
        clash = []
        got = e.merge3({"a": 1, "b": [1]}, {"a": 2, "b": [1, 2]}, {"a": 1, "b": [1, 3], "c": 4}, "", clash)
        self.assertEqual((got, clash), ({"a": 2, "b": [1, 2, 3], "c": 4}, []))
        self.assertEqual(e.merge3(1, 2, 3, "x", clash), 2)
        self.assertEqual(clash, ["x"])


if __name__ == "__main__":
    unittest.main()
