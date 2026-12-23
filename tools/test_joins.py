"""Tests for tools/joins.py (#657): python3 -m unittest discover -s tools -p 'test_*.py'"""
import json, os, re, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import joins  # noqa: E402


def ridge(x, y):
    """Level at both ends (x 0 and 300), 40 m higher half way."""
    return 1000 + 40 * (1 - abs(x - 150) / 150)


def wall(x, y):
    """Falls 90 m between x 100 and 150 (61 degrees), level elsewhere."""
    return 1000 - 90 * min(1, max(0, (x - 100) / 50))


class Ground(unittest.TestCase):
    def test_climb_is_measured_along_the_whole_line(self):
        up, deg = joins.ground(ridge, (0, 0), (300, 0))
        self.assertAlmostEqual(up, 40, delta=2)       # its two ends are level
        self.assertAlmostEqual(deg, 14.9, delta=0.5)

    def test_steepness_is_the_steepest_part(self):
        up, deg = joins.ground(wall, (0, 0), (300, 0))
        self.assertEqual(up, 0)
        self.assertGreater(deg, 55)

    def test_same_limits_as_the_directions(self):
        with open(os.path.join(HERE, "..", "src", "routing.js")) as f:
            js = f.read()
        num = lambda name: float(re.search(rf"const {name} = ([\d.]+);", js)[1])
        self.assertEqual(joins.STEEP, tuple(map(int, re.search(r"const JOIN_STEEP = \[(.+?)\]", js)[1].split(","))))
        self.assertEqual((joins.FREE, joins.NEAR, joins.WALK_UP, joins.WALK_GRADE, joins.WALK_STEEP_UP, joins.STEP),
                         (num("JOIN_FREE"), num("JOIN_NEAR"), num("JOIN_WALK_UP"), num("JOIN_WALK_GRADE"), num("JOIN_WALK_STEEP_UP"),
                          num("JUNCTION_RISE")))

    def test_same_answers_as_the_directions(self):
        """tests/safe-joins.test.js checks src/routing.js on the same ground."""
        with open(os.path.join(HERE, "..", "tests", "fixtures", "join-profiles.json")) as f:
            profiles = json.load(f)
        for p in profiles:
            def elev(x, y, g=p["ground"]):
                i = next((k for k, (s, _) in enumerate(g) if k and s >= x), len(g) - 1)
                (s0, z0), (s1, z1) = g[i - 1], g[i]
                return 1000 + z0 + (z1 - z0) * (x - s0) / (s1 - s0)
            with self.subTest(p["what"]):
                on, back = joins.both_ways(elev, (0, 0), (p["ground"][-1][0], 0), p.get("ok", 0), p.get("bi", False))
                self.assertEqual("closed" if on is None else "walk" if on else "ski", p["forward"])
                if p["back"] is None:
                    self.assertIsNone(back)
                else:
                    self.assertAlmostEqual(back, p["back"], delta=0.5)


class Sort(unittest.TestCase):
    def sort(self, elev, b, bi=False):
        return joins.sort_joins([(0, 1, "x", bi)], [(0, 0), b], elev)

    def test_a_gentle_join_stays(self):
        self.assertEqual(self.sort(lambda x, y: 1000 - x * 0.1, (300, 0))[0], [(0, 1, "x", False)])

    def test_a_join_between_ends_of_different_height_is_a_short_walk_or_left_out_as_before(self):
        self.assertEqual(self.sort(lambda x, y: 1000 + x * 0.1, (100, 0))[0], [(0, 1, "w", True)])
        self.assertEqual(self.sort(lambda x, y: 1000 + x * 0.3, (100, 0))[0], [])

    def test_a_join_over_a_high_ridge_is_left_out_though_its_ends_are_level(self):
        high = lambda x, y: 1000 + 80 * (1 - abs(x - 450) / 450)
        kept, walked, dropped = self.sort(high, (900, 0))
        self.assertEqual((kept, walked, dropped), ([], 0, 1))

    def test_nor_does_a_far_end_that_is_a_little_higher_make_a_ridge_a_walk(self):
        self.assertEqual(self.sort(lambda x, y: 1000 + x * 0.08 + 80 * (1 - abs(x - 50) / 50), (100, 0)), ([], 0, 1))

    def test_a_join_over_a_low_ridge_stays_for_the_directions_to_judge(self):
        self.assertEqual(self.sort(ridge, (300, 0))[0], [(0, 1, "x", False)])

    def test_a_long_join_down_a_wall_is_left_out(self):
        self.assertEqual(self.sort(wall, (300, 0))[0], [])

    def test_a_short_join_that_averages_over_35_degrees_is_left_out(self):
        self.assertEqual(self.sort(lambda x, y: 1000 - x * 0.75, (60, 0))[0], [])      # 37 degrees
        self.assertEqual(len(self.sort(lambda x, y: 1000 - x * 0.67, (60, 0))[0]), 1)  # 34 degrees

    def test_walks_and_two_way_lift_joins_are_not_touched(self):
        self.assertEqual(self.sort(wall, (300, 0), True)[0], [(0, 1, "x", True)])
        self.assertEqual(joins.sort_joins([(0, 1, "w", True)], [(0, 0), (300, 0)], wall)[0], [(0, 1, "w", True)])


class Confirmed(unittest.TestCase):
    cfg = {"links": [["Car (top)", "trail:A"], ["trail:A (bottom)", "trail:B"], ["Car (top)", "trail:C", "hike"]]}
    why = "2026-12-23: the resort's 2026-27 map shows the run leaving the station"

    def read(self, entries):
        return joins.confirmed({**self.cfg, "links_confirmed": entries})

    def test_a_dated_source_confirms_the_link_it_names(self):
        self.assertEqual(joins.confirmed(self.cfg), {})
        self.assertEqual(self.read({"Car (top) -> trail:A": self.why}), {("Car (top)", "trail:A"): 1})

    def test_over_35_degrees_only_where_the_entry_says_so(self):
        key = "trail:A (bottom) -> trail:B"
        self.assertEqual(self.read({key: {"reason": self.why, "over_35": True}}), {("trail:A (bottom)", "trail:B"): 2})
        self.assertEqual(self.read({key: {"reason": self.why, "over_35": False}}), {("trail:A (bottom)", "trail:B"): 1})
        self.assertEqual(self.read({key: self.why + ", not over_35"}), {("trail:A (bottom)", "trail:B"): 1})

    def test_a_confirmation_that_reaches_no_link_on_the_map_is_named(self):
        asked = [(1, 1, "A -> B"), (2, None, "B -> C"), (3, 2, "C -> D")]          # (first of its links, mark, name)
        links = [(0, 1, "x", False), (4, 5, "x", False), (5, 6, "x", False), (7, 7, "x", False)]
        edge = lambda a, b, **more: dict(a=a, b=b, k="x", **more)
        self.assertEqual(joins.unplaced(asked, links, [edge(4, 5, ok=1), edge(5, 6)]), ["C -> D"])   # its two ends are one point
        self.assertEqual(joins.unplaced(asked, links, [edge(7, 7, ok=2)]), ["A -> B"])
        self.assertEqual(joins.unplaced(asked[1:2], links, []), [])

    def test_no_date_no_source_or_no_such_link_stops_the_build(self):
        for entries in ({"Car (top) -> trail:A": "the resort's map shows it"}, {"Car (top) -> trail:A": "2026-12-23"},
                        {"Car (top) -> trail:A": True}, {"Car (top) -> trail:X": self.why},
                        {"Car (top) -> trail:C": self.why}):   # a hike is a walk already
            with self.assertRaises(SystemExit):
                self.read(entries)

    def test_is_open_like_in_the_directions(self):
        steep, cliff = (lambda x, y: 1000 - x * 1.2 if x < 100 else 880), (lambda x, y: 1000 - x * 0.75)
        far, high = ((0, 0), (300, 0)), (lambda x, y: 1000 + 80 * (1 - abs(x - 150) / 150))
        self.assertEqual([joins.usable(steep, *far, ok) for ok in (0, 1, 2)], [False, True, True])
        self.assertEqual([joins.usable(high, *far, ok) for ok in (0, 1, 2)], [False, True, True])
        self.assertEqual([joins.usable(cliff, *far, ok) for ok in (0, 1, 2)], [False, False, True])


class Tunnels(unittest.TestCase):
    cfg = {"links": [["Car (top)", "Chair (top)"], ["Car (top)", "trail:C", "hike"], ["trail:A (bottom)", "trail:B"]]}
    why = "2026-12-23: the resort's website names the connecting tunnel between the two stations"

    def read(self, entries):
        return joins.tunnels({**self.cfg, "tunnels": entries})

    def test_a_dated_source_marks_a_link_or_a_footpath_of_the_map(self):
        self.assertEqual(joins.tunnels(self.cfg), {})
        self.assertEqual(self.read({"Car (top) -> Chair (top)": self.why, "Car (top) -> trail:C": self.why, "#123": self.why}),
                         {("Car (top)", "Chair (top)"): "Car (top) -> Chair (top)", ("Car (top)", "trail:C"): "Car (top) -> trail:C", "123": "#123"})

    def test_no_date_no_source_or_no_such_link_stops_the_build(self):
        for entries in ({"#123": "the resort's map shows it"}, {"#123": "2026-12-23"}, {"#123": True}, {"123": self.why},
                        {"Car (top) -> trail:X": self.why}):
            with self.assertRaises(SystemExit):
                self.read(entries)


class Usable(unittest.TestCase):
    def test_a_short_steep_climb_is_a_walk_a_longer_one_is_not(self):
        up = lambda x, y: 1000 + x * 0.4
        self.assertTrue(joins.usable(up, (0, 0), (40, 0)))
        self.assertFalse(joins.usable(up, (0, 0), (80, 0)))


class Skiable(unittest.TestCase):
    def test_no_climb_on_the_way_and_no_steeper_than_the_run(self):
        slope = lambda x, y: 1000 - x * 0.5      # 27 degrees
        self.assertFalse(joins.skiable(ridge, (0, 0), (300, 0), 3))
        self.assertFalse(joins.skiable(slope, (0, 0), (300, 0), 1))
        self.assertTrue(joins.skiable(slope, (0, 0), (300, 0), 2))


class Nearest(unittest.TestCase):
    def test_the_nearest_that_is_skied_all_the_way(self):
        n = joins.Nearest(ridge, 3, 400)
        n.offer((150, 0), (0, 0), "crest down")
        n.offer((100, 0), (0, 0), "nearer")
        self.assertEqual(n.best(), (100, "nearer"))

    def test_one_that_climbs_only_where_no_other_is_near(self):
        n = joins.Nearest(ridge, 3, 400)
        n.offer((60, 0), (150, 0), "climbs")
        self.assertEqual(n.best(), (90, "climbs"))
        n.offer((150, 0), (0, 0), "a little further")
        self.assertEqual(n.best(), (150, "a little further"))

    def test_no_far_line_for_the_sake_of_a_small_climb(self):
        n = joins.Nearest(ridge, 3, 400)
        n.offer((100, 0), (150, 0), "climbs")
        n.offer((150, 0), (350, 0), "far")
        self.assertEqual(n.best(), (50, "climbs"))

    def test_nothing_beyond_the_reach(self):
        n = joins.Nearest(ridge, 3, 100)
        n.offer((150, 0), (0, 0), "too far")
        self.assertEqual(n.best()[1], None)


class NoJoin(unittest.TestCase):
    names = {0: {"trail:Powder 8s", "trail:#11"}, 1: {"trail:Queens"}, 2: {"Forest Queen (base)"}}

    def edges(self):
        return [{"a": 0, "b": 1, "k": "x", "r": -1}, {"a": 0, "b": 2, "k": "x", "r": -1}, {"a": 0, "b": 1, "k": "p", "r": 5}]

    def test_removes_the_builds_own_join_and_nothing_else(self):
        e = self.edges()
        self.assertEqual(joins.drop_joins(e, self.names, [["trail:Powder 8s", "trail:Queens"]], set()), {0})
        self.assertEqual([(x["b"], x["k"]) for x in e], [(2, "x"), (1, "p")])

    def test_names_a_way_by_id_and_a_lift_by_its_end(self):
        e = self.edges()
        joins.drop_joins(e, self.names, [["trail:#11", "Forest Queen (base)"]], set())
        self.assertEqual([(x["b"], x["k"]) for x in e], [(1, "x"), (1, "p")])

    def test_a_join_written_in_the_config_stays(self):
        e = self.edges()
        self.assertEqual(joins.drop_joins(e, self.names, [["trail:Powder 8s", "trail:Queens"]], {(0, 1)}), set())
        self.assertEqual(len(e), 3)

    def test_a_walk_is_removed_whichever_way_it_was_written(self):
        e = [{"a": 1, "b": 0, "k": "w", "r": -1, "bi": True}]
        joins.drop_joins(e, self.names, [["trail:Powder 8s", "trail:Queens"]], set())
        self.assertEqual(e, [])


if __name__ == "__main__":
    unittest.main()
