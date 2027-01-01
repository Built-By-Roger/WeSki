import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
import same_name as s  # noqa: E402


def run(name, osm, x=0, **more):
    return {"name": name, "osm": osm, "len": 300, "ok": True, "pts": [x, 0, x, 300], **more}


def kinds(trails, runs, **off):
    return [(k, n, [t["osm"] for t in ts]) for k, n, _, ts, _ in s.look({"trails": trails}, {"runs": runs, **off})]


class SameName(unittest.TestCase):
    def test_a_similar_listed_run_that_is_not_on_our_map(self):
        listed = {"Les Esserts": 1, "Planards - Esserts": 2}
        self.assertEqual(kinds([run("Les Esserts", 1)], listed), [("missing", "Les Esserts", [1])])
        self.assertEqual(kinds([run("Les Esserts", 1), run("Planards - Esserts", 2)], listed), [])

    def test_a_name_written_another_way_beside_a_similar_one(self):
        self.assertEqual(kinds([run("Lac", 1), run("Lacs II", 2)], {"Lacs": 3, "Lacs II": 2}), [("loose", "Lac", [1])])

    def test_pieces_of_one_name_far_apart(self):
        self.assertEqual(kinds([run("Stade", 1), run("Stade", 2, 900)], {"Stade": 2}), [("apart", "Stade", [1, 2])])
        self.assertEqual(kinds([run("Stade", 1), run("Stade", 2, 100)], {"Stade": 2}), [])

    def test_a_run_rated_by_its_way_or_hidden_is_left_out(self):
        listed = {"Les Esserts": 1, "Planards - Esserts": 2}
        self.assertEqual(kinds([run("Les Esserts", 1)], listed, way_ratings={"1": 2}), [])
        self.assertEqual(kinds([run("Les Esserts", 1, hide="x")], listed), [])


if __name__ == "__main__":
    unittest.main()
