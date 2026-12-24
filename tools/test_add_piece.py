"""Tests for tools/add_piece.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import copy, os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import add_piece as ap  # noqa: E402

NEW = 9_000_000_000


def edge(k, r, a, b, pts, length=100):
    return {"a": a, "b": b, "k": k, "r": r, "len": length, "bi": k == "w", "pts": pts}


def made(**both):
    """Easy ends at (0, 200) and goes on at (0, 140), 60 m farther down; Hard crosses the hole at (0, 170)."""
    run = {"name": "Easy", "d": 0, "glade": False, "groom": None, "slow": False, "bridge": False, "ok": True, **both}
    return {"trails": [{**run, "id": 0, "osm": 1, "pts": [0, 300, 0, 250, 0, 200], "len": 100, "top": 30, "bot": 20},
                       {**run, "id": 1, "osm": 2, "pts": [0, 140, 0, 0], "len": 140, "top": 14, "bot": 0},
                       {**run, "id": 2, "osm": 3, "name": "Hard", "d": 3, "pts": [-50, 170, 50, 170], "len": 100, "top": 17, "bot": 17}],
            "graph": {"nodes": [[0, 300, 30], [0, 200, 20], [0, 140, 14], [0, 0, 0], [-50, 170, 17], [50, 170, 17]],
                      "edges": [edge("p", 0, 0, 1, [0, 300, 0, 250, 0, 200]), edge("p", 1, 2, 3, [0, 140, 0, 0], 140),
                                edge("p", 2, 4, 5, [-50, 170, 50, 170])]}}


def slope(degrees_per_metre):
    return lambda x, y: y * degrees_per_metre


class AddPiece(unittest.TestCase):
    def test_the_piece_joins_the_two_parts_and_nothing_else_changes(self):
        R = made(c=1, unl=1)
        before = copy.deepcopy(R)
        c = ap.add_piece(R, NEW, 1, 2, [(1, 199), (10, 170), (0, 141)], slope(0.1))
        T = R["trails"][3]
        self.assertEqual({k: v for k, v in T.items() if k != "pts"},
                         {"id": 3, "osm": NEW, "name": "Easy", "d": 0, "c": 1, "unl": 1, "ok": True, "glade": False, "groom": None, "slow": False,
                          "bridge": False, "traced": True, "len": 63, "top": 20, "bot": 14})
        self.assertEqual((T["pts"][:2], T["pts"][-2:]), ([0, 200], [0, 140]))
        self.assertIn([10, 170], [T["pts"][i:i + 2] for i in range(0, len(T["pts"]), 2)])
        new = R["graph"]["edges"][-1]
        self.assertEqual((new["k"], new["r"], new["a"], new["b"], new["bi"], new["pts"]), ("p", 3, 1, 2, False, T["pts"]))
        self.assertAlmostEqual(new["len"], 63.2, 1)
        self.assertEqual((R["trails"][:3], R["graph"]["nodes"], R["graph"]["edges"][:-1]),
                         (before["trails"], before["graph"]["nodes"], before["graph"]["edges"]))
        self.assertEqual((c["len"], c["climb"]), (63, 0))

    def test_it_can_start_part_way_along_the_upper_run(self):
        R = made()
        ap.add_piece(R, NEW, 1, 2, [(0, 250), (30, 200), (0, 140)], slope(0.1))
        E = [(e["a"], e["b"], e["len"]) for e in R["graph"]["edges"] if e["k"] == "p" and e["r"] == 0]
        self.assertEqual(E, [(0, 6, 50), (6, 1, 50)])
        self.assertEqual((R["graph"]["edges"][-1]["a"], R["graph"]["edges"][-1]["b"]), (6, 2))

    def refused(self, R, why, line=((0, 200), (0, 140)), elev=slope(0.1), new=NEW, ways=(1, 2)):
        before = copy.deepcopy(R)
        with self.assertRaisesRegex(ap.Refused, why):
            ap.add_piece(R, new, *ways, list(line), elev)
        self.assertEqual(R, before)

    def test_too_steep_for_its_colour(self):
        self.refused(made(), "19.0 degrees.*18", elev=slope(0.344))                       # green in North America
        self.refused(made(c=0), "19.0 degrees.*18", elev=slope(0.344))                    # green in Europe
        ap.add_piece(made(c=1), NEW, 1, 2, [(0, 200), (0, 140)], slope(0.344))          # an easy European blue
        ap.add_piece(made(d=1), NEW, 1, 2, [(0, 200), (0, 140)], slope(0.344))
        self.refused(made(c=1), "26.0 degrees.*25", elev=slope(0.488))

    def test_a_short_steep_step_counts(self):
        self.refused(made(), "degrees", elev=lambda x, y: 20 if y > 185 else 10 if y < 165 else 10 + (y - 165) / 2)

    def test_too_much_climb(self):
        self.refused(made(), "climbs 6 m", elev=slope(-0.1))
        self.refused(made(), "climbs 6 m", elev=lambda x, y: 10 - abs(y - 170) * 0.2)

    def test_two_parts_that_are_not_the_same_run(self):
        self.refused(made(), "names", ways=(1, 3), line=((0, 200), (-50, 170)))
        for k, v in (("d", 1), ("c", 2), ("hide", "closed")):
            R = made(c=1)
            R["trails"][1][k] = v
            self.refused(R, "shown runs" if k == "hide" else "level")
        self.refused(made(d=2), "only easy")
        self.refused(made(c=2), "only easy")

    def test_the_line_must_meet_both_parts(self):
        self.refused(made(), "20 m from", line=((20, 200), (0, 140)))
        self.refused(made(), "30 m from", line=((0, 200), (0, 170)))
        self.refused(made(), "already on the map", new=3)

    def test_a_long_piece_is_no_hole(self):
        self.refused(made(), "long", line=((0, 200), (120, 170), (0, 140)))

    def test_map_metres_come_from_the_config_points(self):
        P = {"lon0": 7, "lat0": 46, "xm": 500, "ym": 300, "clon": [0, 1.3e-5, 1e-9, 0, 0, 0, 0, 0, 0, 0], "clat": [0, 1e-9, 9e-6, 0, 0, 0, 0, 0, 0, 0]}
        x, y = ap.to_map(P, 7 + 1.3e-5 * 40 - 1e-9 * 20, 46 + 1e-9 * 40 - 9e-6 * 20)
        self.assertAlmostEqual(x, 540, 2)
        self.assertAlmostEqual(y, 280, 2)


if __name__ == "__main__":
    unittest.main()
