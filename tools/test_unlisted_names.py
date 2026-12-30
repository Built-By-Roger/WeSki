"""Tests of tools/unlisted_names.py: named runs the resort's file does not mention, the most dangerous first (#736).
Run: python -m unittest discover -s tools -p 'test_*.py'"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import unlisted_names as u  # noqa: E402

LIFT = {"id": 0, "name": "Chair", "pts": [0, 0, 0, 1000]}


def run(i, name, pts, d=1, **more):
    return {"id": i, "osm": 100 + i, "name": name, "d": d, "len": 500, "pts": pts, **more}


HOME = run(1, "Listed", [0, 1000, 200, 500, 0, 0])      # from the top of the lift to its foot


def names(trails, off=None, cfg=None, lifts=(LIFT,)):
    R = {"id": "x", "trails": trails, "lifts": list(lifts)}
    return [r["name"] for r in sorted(u.look(R, {"runs": {"Listed": 1}, **(off or {})}, cfg or {}), key=u.rank)]


class Mentioned(unittest.TestCase):
    side = [0, 1000, -200, 500, 0, 0]

    def test_only_shown_named_runs_that_the_file_does_not_mention(self):
        T = [HOME, run(2, "Other", self.side), run(3, None, self.side), run(4, "Gone", self.side, hide="closed")]
        self.assertEqual(names(T), ["Other"])

    def test_a_note_number_or_way_in_the_file_is_a_mention(self):
        T = [run(2, "Other", self.side)]
        for off in ({"notes": ["Other: drawn on the 2026 map"]}, {"way_ratings": {"102": 1}}, {"confirm": {"way 102": "map"}}):
            self.assertEqual(names(T, off), [])
        self.assertEqual(names([run(2, "Other", self.side, ref="7")], {"scheme": "colour", "numbers": {"7": 1}}), [])

    def test_part_of_a_word_or_of_a_way_number_is_no_mention(self):
        self.assertEqual(names([run(2, "Nose", self.side)], {"notes": ["Diagnosed", "way 1021"]}), ["Nose"])

    def test_todays_hides_and_names_count_although_the_map_is_older(self):
        T = [run(2, "Other", self.side)]
        self.assertEqual(names(T, {"hide": {"Other": "not on the map"}}), [])
        self.assertEqual(names(T, None, {"drop_ways": {"102": "why"}}), [])
        self.assertEqual(names(T, None, {"way_names": {"102": "Listed"}}), [])
        self.assertEqual(names(T, None, {"rename": {"Other": "Listed"}}), [])
        self.assertEqual(names(T, None, {"studio_hide_ways": {"102": "owner"}}), [])
        self.assertFalse(u.hidden({"osm": 102, "hide": "unnamed"}, "Other", {}, {"studio_show_ways": {"102": "owner"}}))


class Order(unittest.TestCase):
    def test_no_way_back_comes_first_then_far_then_the_rest_each_hardest_first(self):
        lost = run(2, "Lost", [0, 1000, 2000, 500], d=1)                        # ends in the open
        worse = run(3, "Lost and hard", [0, 1000, -2000, 500], d=3)
        far = run(4, "Far", [0, 1000, 0, 3000], d=2)
        out = run(5, "Listed", [0, 3000, 500, 1500, 0, 0])                    # brings Far back to the lift
        near = run(6, "Near", [0, 1000, -100, 500, 0, 0], d=3)
        self.assertEqual(names([HOME, near, far, out, lost, worse]), ["Lost and hard", "Lost", "Far", "Near"])

    def test_a_run_ending_on_the_lower_part_of_a_run_that_reaches_a_lift_has_a_way_back(self):
        rows = u.look({"id": "x", "trails": [HOME, run(2, "Other", [0, 1000, 190, 500])], "lifts": [LIFT]}, {"runs": {"Listed": 1}}, {})
        self.assertEqual([r["group"] for r in rows], [3])

    def test_a_mountain_without_a_lift_still_counts(self):
        rows = u.look({"id": "x", "trails": [run(2, "Other", [0, 0, 0, 100])], "lifts": []}, {"runs": {"Listed": 1}}, {})
        self.assertEqual([(r["group"], r["far"]) for r in rows], [(1, None)])

    def test_pieces_of_one_name_are_one_row_placed_by_the_worst(self):
        rows = u.look({"id": "x", "trails": [HOME, run(2, "Other", [0, 1000, -100, 500, 0, 0], d=0), run(3, "Other", [0, 1000, 2000, 500], d=2)],
                       "lifts": [LIFT]}, {"runs": {"Listed": 1}}, {})
        self.assertEqual([(r["group"], r["d"], r["len"], r["ways"]) for r in rows], [(1, 2, 1000, [102, 103])])


class CutOff(unittest.TestCase):
    second = {"id": 1, "name": "Second", "pts": [3000, 0, 3000, 1000]}
    link = run(2, "Link", [0, 1000, 3000, 0], d=0)

    def cut(self, trails, way):
        return u.cut_off({"id": "x", "trails": trails, "lifts": [LIFT, self.second]}, {}, {}, {way})

    def test_the_only_way_between_two_lifts_is_named(self):
        self.assertIn((0, "no way from the top of Chair to Second"), self.cut([HOME, self.link], "102"))

    def test_a_way_left_only_for_better_skiers_is_named_at_the_easier_levels(self):
        hard = run(3, "Hard link", [0, 1000, 1500, 900, 3000, 0], d=2)
        self.assertEqual({level for level, _ in self.cut([HOME, self.link, hard], "102")}, {0, 1})

    def test_a_run_beside_others_cuts_nothing(self):
        self.assertEqual(self.cut([HOME, self.link, run(3, "Other", [0, 1000, -100, 500, 0, 0])], "103"), [])


if __name__ == "__main__":
    unittest.main()
