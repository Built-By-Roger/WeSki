"""Tests for tools/add_piece.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import copy, math, os, sys, unittest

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
        far = ((0, 200), (120, 170), (0, 140))
        self.refused(made(), "long", line=far)
        c = ap.add_piece(made(), NEW, 1, 2, list(far), slope(0.1), long_ok=True)       # somebody looked at it on the photo
        self.assertGreater(c["len"], 200)
        with self.assertRaisesRegex(ap.Refused, "degrees"):                               # the other limits still hold
            ap.add_piece(made(), NEW, 1, 2, list(far), slope(2), long_ok=True)

    def last(self, R, lower=3, line=((0, 0), (0, -60)), elev=slope(0.1), upper=2):
        """Easy's lower part (way 2) ends at (0, 0); Hard is moved so that it crosses 60 m farther down. Lift 7 starts at (0, -40)."""
        R["trails"][2]["pts"] = R["graph"]["edges"][2]["pts"] = [-50, -60, 0, -60, 50, -60]
        R["graph"]["nodes"][4:] = [[-50, -60, 0], [50, -60, 0], [0, -40, 0], [0, 400, 50]]
        R["graph"]["edges"].append(edge("l", 0, 6, 7, [0, -40, 0, 400], 440))
        R["lifts"] = [{"osm": 7, "name": "Chair"}]
        before = copy.deepcopy(R)
        try:
            return ap.add_piece(R, NEW, upper, lower, list(line), elev, last=True)
        except ap.Refused:
            self.assertEqual(R, before)
            raise

    def test_the_last_piece_comes_out_on_another_run(self):
        R = made(c=1)
        c = self.last(R)
        T, new = R["trails"][3], R["graph"]["edges"][-1]
        self.assertEqual((T["name"], T["d"], T["c"], T["traced"]), ("Easy", 0, 1, True))          # the upper run's, not Hard's
        self.assertEqual((new["a"], new["b"], new["r"], c["len"]), (3, 8, 3, 60))
        self.assertEqual([(e["a"], e["b"]) for e in R["graph"]["edges"] if e["r"] == 2 and e["k"] == "p"], [(4, 8), (8, 5)])

    def test_the_last_piece_comes_out_at_a_lift(self):
        R = made(c=1)
        self.last(R, lower=7, line=((0, 0), (3, -38)))
        self.assertEqual((R["graph"]["edges"][-1]["a"], R["graph"]["edges"][-1]["b"], R["trails"][3]["pts"][-2:]), (3, 6, [0, -40]))
        self.assertEqual(len(R["graph"]["nodes"]), 8)
        with self.assertRaisesRegex(ap.Refused, "20 m from the lower"):
            self.last(made(c=1), lower=7, line=((0, 0), (0, -20)))
        R = made(c=1)
        with self.assertRaisesRegex(ap.Refused, "0 shown runs"):                                    # a lift only counts with --last
            ap.add_piece({**R, "lifts": [{"osm": 7}]}, NEW, 1, 7, [(0, 200), (0, 140)], slope(0.1))

    def test_the_last_piece_keeps_the_limits(self):
        steep = lambda deg: slope(math.tan(math.radians(deg)))  # noqa: E731
        for run, deg, why in ((dict(c=0), 19, "19.0 degrees.*18"), (dict(c=1), 26, "26.0 degrees.*25"), (dict(d=1, c=2), 36, "36.0 degrees.*35"),
                              (dict(d=2, c=3), 5, "up to red"), (dict(d=2), 5, "up to red"), (dict(c=1), -6, "climbs 6 m")):
            with self.assertRaisesRegex(ap.Refused, why):
                self.last(made(**run), elev=steep(deg))
        self.last(made(d=1, c=2), elev=steep(34))
        with self.assertRaisesRegex(ap.Refused, "long"):
            self.last(made(c=1), line=((0, 0), (120, -30), (0, -60)))

    def test_the_last_piece_starts_at_the_end_of_the_upper_run(self):
        with self.assertRaisesRegex(ap.Refused, "end of the upper run"):
            self.last(made(c=1), line=((0, 140), (0, -60)))
        R = made(c=1)
        R["trails"][2]["name"] = "Easy"
        with self.assertRaisesRegex(ap.Refused, "same run"):
            self.last(R)

    def test_map_metres_come_from_the_config_points(self):
        P = {"lon0": 7, "lat0": 46, "xm": 500, "ym": 300, "clon": [0, 1.3e-5, 1e-9, 0, 0, 0, 0, 0, 0, 0], "clat": [0, 1e-9, 9e-6, 0, 0, 0, 0, 0, 0, 0]}
        x, y = ap.to_map(P, 7 + 1.3e-5 * 40 - 1e-9 * 20, 46 + 1e-9 * 40 - 9e-6 * 20)
        self.assertAlmostEqual(x, 540, 2)
        self.assertAlmostEqual(y, 280, 2)


if __name__ == "__main__":
    unittest.main()
