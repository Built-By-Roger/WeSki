"""Joining a run whose top hangs loose (tools/loose_start.py, tools/rejoin_starts.py), on made-up ground.
python3 -m unittest discover -s tools -p 'test_*.py'"""
import contextlib
import copy
import io
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import loose_start as ls  # noqa: E402
import rejoin_starts as rj  # noqa: E402
try:
    import build_data
except ImportError:
    build_data = None

TOP = (0, 0)


def slope(x, y):
    """Falls to the south at 40 %; level from west to east."""
    return 1000 + 0.4 * y


def flat_ground(x, y):
    return 1000


def cliff(x, y):
    """Level, but for a wall of 12 m between x = 100 and x = 110."""
    return 1000 + 1.2 * min(10, max(0, x - 100))


class Measure(unittest.TestCase):
    def test_climb_and_steepest_part(self):
        up, steep = ls.measure((0, -100), TOP, slope)
        self.assertAlmostEqual(up, 40)
        self.assertAlmostEqual(steep, 21.8, 1)
        self.assertEqual(ls.measure(TOP, (0, -100), slope)[0], 0)
        self.assertEqual(ls.measure(TOP, TOP, slope), (0.0, 0.0))

    def test_a_short_wall_counts_over_thirty_metres(self):
        up, steep = ls.measure((200, 0), TOP, cliff)
        self.assertEqual(round(up), 0)
        self.assertAlmostEqual(steep, 21.8, 1)


class Pick(unittest.TestCase):
    def test_a_gentle_way_farther_off_beats_the_climb(self):
        near, far = ((0, -80), "below", False), ((340, 0), "level", False)
        self.assertEqual(ls.pick([near, far], TOP, slope), ("ski", 340, "level"))   # over 250 m longer: 80 m up won before
        self.assertEqual(ls.pick([near], TOP, slope), ("walk", 80, "below"))   # nothing better: the nearest, as before

    def test_the_shortest_of_the_usable_ways(self):
        self.assertEqual(ls.pick([((200, 0), "far", False), ((120, 0), "near", False)], TOP, slope), ("ski", 120, "near"))

    def test_no_longer_than_before(self):
        self.assertEqual(ls.pick([((401, 0), "too far", False)], TOP, slope), (None, 0, None))
        self.assertEqual(ls.pick([((0, -251), "too far", False)], TOP, lambda x, y: 1000 + 0.05 * y), (None, 0, None))

    def test_a_steep_way_gives_way_to_a_gentle_one(self):
        gentle = ((0, 170), "gentle", False)
        self.assertEqual(ls.pick([((150, 0), "over the wall", False), gentle], TOP, cliff), ("ski", 170, "gentle"))
        self.assertEqual(ls.pick([((150, 0), "over the wall", False)], TOP, cliff)[2], "over the wall")

    def test_a_harder_run_is_no_start(self):
        black, blue = ((100, 0), "black", True), ((200, 0), "blue", False)
        self.assertEqual(ls.pick([black, blue], TOP, flat_ground)[2], "blue")
        self.assertEqual(ls.pick([black], TOP, flat_ground)[2], "black")

    def test_lift_stations_and_hidden_runs_are_not_crossed_more_than_before(self):
        below, level, other = ((0, -80), "below", False), ((340, 0), "level", False), ((-350, 0), "other side", False)
        self.assertEqual(ls.pick([below, level, other], TOP, slope)[2], "level")
        self.assertEqual(ls.pick([below, level, other], TOP, slope, stations=[(75, 5)])[2], "other side")
        self.assertEqual(ls.pick([below, level, other], TOP, slope, barred=[[(75, -50), (75, 50)]])[2], "other side")
        self.assertEqual(ls.pick([below, level], TOP, slope, stations=[(75, 5)])[2], "below")
        # the station it starts at, and a line that today's way crosses as well, stop nothing
        self.assertEqual(ls.pick([below, level], TOP, slope, stations=[(340, 0)])[2], "level")
        around = [[(-20, -20), (20, -20), (20, 20)]]
        self.assertEqual(ls.pick([below, level], TOP, slope, barred=around)[2], "level")


def edge(k, a, b, pts, r=-1, bi=False):
    length = sum(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5 for (x0, y0), (x1, y1) in zip(pts, pts[1:]))
    return {"a": a, "b": b, "k": k, "r": r, "len": round(length, 1), "bi": bi, "pts": [c for p in pts for c in p]}


def small_map(level=0, **hidden):
    """A chair, a run past the loose start (level with it at 355 m), and the walk of 100 m up from its lower part."""
    ground = [(355, -400), (355, 200), (0, -100), TOP, (0, -300)]
    main = [(355, 200), (355, 0), (355, -100), (0, -100)]
    return {"trails": [{"name": "Main", "osm": 1, "d": level, "pts": [c for p in main for c in p]},
                       {"name": "Loose", "osm": 2, "d": 0, "pts": [0, 0, 0, -300]}],
            "lifts": [{"name": "Chair", "pts": [355, -400, 355, 200], **hidden}],
            "graph": {"nodes": [[*p, slope(*p)] for p in ground],
                      "edges": [edge("l", 0, 1, [ground[0], ground[1]], 0), edge("p", 1, 2, main, 0),
                                edge("w", 2, 3, [ground[2], TOP], bi=True), edge("p", 3, 4, [TOP, ground[4]], 1)]}}


class Rejoin(unittest.TestCase):
    def test_the_climbing_walk_gives_way(self):
        R = small_map()
        before = copy.deepcopy(R)
        done = rj.rejoin(R, 2, slope)
        self.assertEqual((done["how"], done["len"], done["up"], done["from"], done["old"]), ("ski", 355, 0, "Main 1", [100]))
        E, N = R["graph"]["edges"], R["graph"]["nodes"]
        self.assertFalse([e for e in E if e["k"] == "w"])
        self.assertEqual([(e["a"], e["b"], e["len"]) for e in E if e["r"] == 0 and e["k"] == "p"], [(1, 5, 200), (5, 2, 455)])
        self.assertEqual([(e["a"], e["b"], e["k"], e["bi"], e["pts"]) for e in E if e["r"] == -1], [(5, 3, "x", False, [355, 0, 0, 0])])
        self.assertEqual(N[5], [355, 0, 1000])
        self.assertEqual((R["trails"], R["lifts"], N[:5]), (before["trails"], before["lifts"], before["graph"]["nodes"]))

    def refused(self, R, text, way=2):
        before = copy.deepcopy(R)
        with self.assertRaises(rj.Refused) as e:
            rj.rejoin(R, way, slope)
        self.assertIn(text, str(e.exception))
        self.assertEqual(R, before)

    def test_refusals_change_nothing(self):
        self.refused(small_map(), "0 shown runs", way=9)
        self.refused(small_map(), "no made-up walk", way=1)
        self.refused(small_map(level=1), "harder run")
        self.refused(small_map(hide=True), "nothing reached")   # the only lift is hidden
        R = small_map()
        R["graph"]["edges"].append(edge("x", 1, 3, [(355, 200), TOP]))
        self.refused(R, "reached already")
        R = small_map()
        R["trails"].append({"name": "Closed", "osm": 3, "d": 0, "hide": True, "pts": [100, -90, 100, 300]})
        self.refused(R, "no usable way")
        R = small_map()
        R["trails"][0]["join"] = True   # a made-up join over steep ground is no run to start from
        self.refused(R, "nothing reached")


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class Build(unittest.TestCase):
    """The same made-up map through join_cut_off, without its walk."""
    def join(self, level=0, station=None):
        R, G = small_map(level), build_data.GraphBuilder(slope)
        for p in R["graph"]["nodes"]:
            G.node(p[:2])
        E = [e for e in R["graph"]["edges"] if e["k"] != "w"]
        if station:
            E.append(edge("l", G.node(station), G.node((100, 900)), [station, (100, 900)], 1))
        trails = [{"id": i, "name": t["name"], "d": t["d"], "top": slope(*t["pts"][:2])} for i, t in enumerate(R["trails"])]
        with contextlib.redirect_stdout(io.StringIO()) as out:
            build_data.join_cut_off(G, E, trails, slope)
        made = [e for e in E if e["r"] == -1]
        self.assertEqual(len(made), 1, out.getvalue())
        return made[0]["k"], G.pts[made[0]["a"]]

    def test_the_build_takes_the_same_way(self):
        self.assertEqual(self.join(), ("x", (355, 0)))

    def test_without_a_free_way_it_stays_as_before(self):
        self.assertEqual(self.join(station=(100, 0)), ("w", (0, -100)))
        self.assertEqual(self.join(level=1), ("w", (0, -100)))


if __name__ == "__main__":
    unittest.main()
