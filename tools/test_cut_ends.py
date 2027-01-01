"""Tests for tools/cut_ends.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import copy, os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cut_ends as ce  # noqa: E402


def edge(k, r, a, b, length=100):
    return {"a": a, "b": b, "k": k, "r": r, "len": length, "bi": k == "w", "pts": []}


def made(*more, pois=()):
    """Main goes straight down; Side crosses it at point 2, (0, 200), and goes on 90 m to point 3."""
    return {"trails": [{"osm": 1, "name": "Main", "pts": [0, 400, 0, 0], "len": 400, "top": 400, "bot": 0},
                       {"osm": 2, "name": "Side", "pts": [-100, 200, -50, 200, 60, 200, 90, 200], "len": 190, "top": 260, "bot": 190}],
            "lifts": [], "pois": list(pois),
            "graph": {"nodes": [[0, 400, 400], [0, 0, 0], [0, 200, 200.4], [90, 200, 190], [-100, 200, 260], [500, 0, 0]],
                      "edges": [edge("p", 0, 0, 2), edge("p", 0, 2, 1), edge("p", 1, 4, 2), edge("p", 1, 2, 3, 90), *more]}}


class CutEnd(unittest.TestCase):
    def test_the_run_stops_at_the_junction_and_stays_joined_to_it(self):
        R = made(edge("x", -1, 3, 1), edge("w", -1, 2, 3))
        main = copy.deepcopy(R["trails"][0])
        c = ce.cut_end(R, 2)
        T = R["trails"][1]
        self.assertEqual((T["pts"], T["len"], T["top"], T["bot"]), ([-100, 200, -50, 200, 0, 200], 100, 260, 200))
        self.assertEqual((c["cut"], c["links"]), (90, 2))
        self.assertEqual([(e["k"], e["r"], e["a"], e["b"]) for e in R["graph"]["edges"]], [("p", 0, 0, 2), ("p", 0, 2, 1), ("p", 1, 4, 2)])
        self.assertEqual(len(R["graph"]["nodes"]), 6)
        self.assertEqual(R["trails"][0], main)

    def refused(self, R, why):
        before = copy.deepcopy(R)
        with self.assertRaisesRegex(ce.Refused, why):
            ce.cut_end(R, 2)
        self.assertEqual(R, before)

    def test_it_leaves_an_end_alone_that_something_else_needs(self):
        self.refused(made(edge("w", -1, 3, 5)), "another place")
        self.refused(made(edge("l", 0, 3, 5)), "hangs on")
        self.refused(made(pois=[{"kind": "food", "n": 3}]), "a place")
        self.refused(made(edge("p", 0, 3, 5)), "goes on from its end")

    def test_it_never_makes_a_dead_end(self):
        R = made()
        R["graph"]["edges"] = [e for e in R["graph"]["edges"] if (e["r"], e["a"]) != (0, 2)]      # Main stops at the junction
        self.refused(R, "no junction")
        R = made()
        R["trails"][1]["pts"][-2] = 400
        self.refused(R, "400 m back")
        R = made()
        R["trails"][0]["hide"] = "closed"
        self.refused(R, "no junction")


if __name__ == "__main__":
    unittest.main()
