"""Tests for tools/join_edits.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest

from shapely.geometry import LineString

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import join_edits  # noqa: E402


def edge(a, b, k, r=-1, bi=False):
    return {"a": a, "b": b, "k": k, "r": r, "bi": bi, "len": 100, "pts": []}


def mountain():
    """A chair (7) from 0 to 1. Run 11 goes from 1 round by 2 to 0. A join drops from 1 straight down to 2.
    Run 12 leaves 2 for the valley, 3, where no lift is."""
    pts = [(0, 0), (0, 500), (300, 200), (900, 0)]
    trails = [{"id": 0, "osm": 11, "name": "Round"}, {"id": 1, "osm": 12, "name": "Valley Run"}]
    lifts = [{"id": 0, "osm": 7, "name": "Chair"}]
    edges = [edge(0, 1, "l", 0), edge(1, 2, "p", 0), edge(2, 0, "p", 0), edge(2, 3, "p", 1), edge(1, 2, "x")]
    return pts, edges, trails, lifts


def same(lon, lat):
    return lon, lat


ENTRY = {"ends": [[7, [0, 500]], [11, [300, 200]]], "reason": "goes down a cliff", "source": "the resort's map 2026-27"}


def drop(entry=ENTRY, change=None):
    m = mountain()
    if change:
        change(*m)
    join_edits.drop_joins([entry], *m, same)
    return m[1]


class DropJoins(unittest.TestCase):
    def test_takes_out_the_join_and_nothing_else(self):
        before = mountain()[1]
        self.assertEqual(drop(), before[:4])

    def test_ends_may_be_given_either_way_round_and_a_little_off(self):
        e = {**ENTRY, "ends": [[11, [290, 200]], ["7", [0, 510]]]}
        self.assertEqual(len(drop(e)), 4)

    def test_takes_only_the_join_of_the_run_or_lift_named(self):
        def second(pts, edges, trails, lifts):   # another lift top 10 m away, joined to the same place
            pts.append((10, 500))
            lifts.append({"id": 1, "osm": 8, "name": "Gondola"})
            edges += [edge(0, 4, "l", 1), edge(4, 2, "x"), edge(4, 1, "w", bi=True)]
        left = [e for e in drop(change=second) if e["k"] == "x"]
        self.assertEqual([(e["a"], e["b"]) for e in left], [(4, 2)])

    def test_stops_when_the_join_is_not_there(self):
        for ends in ([[7, [0, 480]], [11, [300, 200]]], [[8, [0, 500]], [11, [300, 200]]], [[7, [0, 500]], [12, [900, 0]]]):
            with self.assertRaises(SystemExit) as e:
                drop({**ENTRY, "ends": ends})
            self.assertIn("no made-up ski join", str(e.exception))

    def test_leaves_runs_and_walks_alone(self):
        def walk(pts, edges, trails, lifts):
            edges[4]["k"] = "w"
        with self.assertRaises(SystemExit):
            drop(change=walk)

    def test_stops_when_it_cuts_something_off(self):
        def only_way(pts, edges, trails, lifts):
            del edges[1]
        with self.assertRaises(SystemExit) as e:
            drop(change=only_way)
        self.assertIn("the only way", str(e.exception))

    def test_a_way_only_the_app_makes_can_be_named(self):
        # Sasquatch Mountain: a cut-across, then up the hiking path; neither is in the graph the build looks at
        def only_way(pts, edges, trails, lifts):
            del edges[1]
        named = {**ENTRY, "way": "up Round, tried in the app", "needs": [11]}
        self.assertNotIn("x", [e["k"] for e in drop(named, only_way)])
        for broken in ({"way": " "}, {"needs": []}, {"needs": [99]}):       # no text, no runs, a run that is gone
            with self.assertRaises(SystemExit):
                drop({**named, **broken}, only_way)

        def hidden(pts, edges, trails, lifts):
            only_way(pts, edges, trails, lifts)
            trails[0]["hide"] = 1
        with self.assertRaises(SystemExit):
            drop(named, hidden)

    def test_a_run_the_resort_shows_no_way_to_may_be_left_without_one(self):
        def only_way(pts, edges, trails, lifts):
            del edges[1]
        self.assertNotIn("x", [e["k"] for e in drop({**ENTRY, "no_way": 11}, only_way)])
        with self.assertRaises(SystemExit) as e:        # it must be one of the two ends, not some other run
            drop({**ENTRY, "no_way": 12}, only_way)
        self.assertIn("no_way", str(e.exception))

    def test_a_hidden_run_is_no_way_round(self):
        def hidden(pts, edges, trails, lifts):
            trails.append({"id": 2, "osm": 13, "name": "Closed", "hide": 1})
            edges[1]["r"] = 2
        with self.assertRaises(SystemExit):
            drop(change=hidden)

    def test_another_long_join_is_a_way_round_only_with_its_own_level(self):
        # Branas: one join straight down the slope out, a second one beside it still there
        def beside(pts, edges, trails, lifts):
            del edges[1]
            pts.append((60, 480))
            trails.append({"id": 2, "osm": 13, "name": "Beside"})
            edges += [edge(1, 4, "x"), edge(4, 2, "p", 2)]
        with self.assertRaises(SystemExit) as e:
            drop(change=beside)
        self.assertIn("another made-up join", str(e.exception))
        m = mountain()
        beside(*m)
        level = {**ENTRY, "ends": [[7, [0, 500]], [13, [60, 480]]], "level": 3}
        join_edits.apply({"drop_joins": [ENTRY], "join_levels": [level]}, *m, same, lambda n: 0, app="join_levels")
        self.assertEqual([(e["a"], e["b"], e["d"]) for e in m[1] if e["k"] == "x"], [(1, 4, 3)])

    def test_a_few_metres_between_two_runs_are_a_way_round(self):
        def short(pts, edges, trails, lifts):
            pts.append((4, 498))
            edges[1]["a"] = 4
            edges.append({**edge(1, 4, "x"), "len": 5})
        self.assertEqual(sum(e["k"] == "x" for e in drop(change=short)), 1)

    def test_a_level_gap_of_up_to_50_metres_is_a_way_round_a_steep_one_is_not(self):
        # Courmayeur 30 m, Anzere 35 m on level ground; Branas 35 m down the slope itself
        for drop_m, ok in ((3, True), (20, False)):
            m = mountain()
            m[0].append((20, 470))
            m[1][1]["a"] = 4
            m[1].append({**edge(1, 4, "x"), "len": 35})
            go = lambda: join_edits.drop_joins([ENTRY], *m, same, lambda n: 100 - drop_m * (n == 4))
            if ok:
                go()
            else:
                with self.assertRaises(SystemExit):
                    go()

    def test_takes_the_join_meant_and_not_its_neighbour(self):
        def neighbour(pts, edges, trails, lifts):
            pts.append((308, 208))
            edges += [edge(2, 4, "p", 0), edge(1, 4, "x")]
        left = [(e["a"], e["b"]) for e in drop(change=neighbour) if e["k"] == "x"]
        self.assertEqual(left, [(1, 4)])

    def test_two_entries_may_not_lean_on_each_other(self):
        def twin(pts, edges, trails, lifts):      # each join is the way round for the other
            del edges[1]
            pts.append((10, 500))
            lifts.append({"id": 1, "osm": 8, "name": "Gondola"})
            edges += [edge(0, 4, "l", 1), edge(4, 2, "x"), edge(4, 1, "w", bi=True)]
        m = mountain()
        twin(*m)
        with self.assertRaises(SystemExit):
            join_edits.drop_joins([ENTRY, {**ENTRY, "ends": [[8, [10, 500]], [11, [300, 200]]]}], *m, same)

    def test_a_join_skied_both_ways_needs_both_ways_round(self):
        def both(pts, edges, trails, lifts):
            edges[4]["bi"] = True
            edges[2]["b"] = 3                     # from 2 nothing leads back to the chair
        with self.assertRaises(SystemExit):
            drop(change=both)

    def test_needs_a_reason_and_a_source(self):
        for k in ("reason", "source"):
            with self.assertRaises(SystemExit) as e:
                drop({**ENTRY, k: " "})
            self.assertIn(k, str(e.exception))


class RealEnds(unittest.TestCase):
    NOTES = {"Valley Run": "ends in the village; a bus goes back (the resort's map 2026-27)"}

    def mark(self, names, notes=NOTES, change=None):
        pts, edges, trails, lifts = mountain()
        if change:
            change(edges, trails)
        join_edits.mark_real_ends(names, notes, edges, trails, lambda n: {0: 0, 1: 500, 2: 200, 3: -50, 4: 100}[n])
        return trails

    def test_marks_the_run(self):
        self.assertEqual([T.get("end") for T in self.mark(["Valley Run"])], [None, 1])

    def test_marks_only_the_piece_that_leads_nowhere(self):
        def upper(edges, trails):                 # an upper piece of the same name that leads back to the chair
            trails[0]["name"] = "Valley Run"
        self.assertEqual([T.get("end") for T in self.mark(["Valley Run"], change=upper)], [None, 1])

    def test_stops_without_a_note(self):
        with self.assertRaises(SystemExit) as e:
            self.mark(["Valley Run"], {})
        self.assertIn("dead_end_notes", str(e.exception))

    def test_stops_when_the_run_leads_to_a_lift_or_is_gone(self):
        for name in ("Round", "Old Run"):
            with self.assertRaises(SystemExit) as e:
                self.mark([name], {name: "why"})
            self.assertIn(name, str(e.exception))


class NothingAsked(unittest.TestCase):
    def test_a_config_without_the_keys_changes_nothing(self):
        m, was = mountain(), mountain()
        join_edits.apply({}, *m, same, lambda n: 0)
        self.assertEqual(m, was)


class PathJoins(unittest.TestCase):
    """path_joins: the end of a run is joined on foot to the footpath that passes it."""
    RUNS = [(7, [(0, 0), (0, -300)]), (8, [(50, 0), (50, -300)])]
    WALKS = [[(-40, 100), (40, 100)], [(-40, 4), (-4, 4), (-4, 60)]]

    def join(self, runs=None, walks=None, height=lambda *p: 0, **over):
        x = {"run": 7, "at": [1, 2], "reason": "r", "source": "s", **over}
        return join_edits.path_joins([x], runs or self.RUNS, walks or self.WALKS, lambda lon, lat: (lon, lat), height)

    def test_joins_the_end_of_the_run_to_the_nearest_footpath(self):
        self.assertEqual(self.join(), [(0, (0, 0), 1, (-4, 4))])

    def test_works_part_way_along_a_footpath(self):
        self.assertEqual(self.join(walks=[[(-40, 6), (40, 6)]]), [(0, (0, 0), 0, (0, 6))])

    def test_stops_when_the_run_is_gone(self):
        with self.assertRaisesRegex(SystemExit, "path_joins.*99"):
            self.join(run=99)

    def test_stops_when_no_end_of_the_run_is_at_the_place(self):
        with self.assertRaisesRegex(SystemExit, "path_joins.*7"):
            self.join(at=[0, -150])

    def test_stops_when_no_footpath_passes(self):
        with self.assertRaisesRegex(SystemExit, "no footpath"):
            self.join(walks=[[(-40, 100), (40, 100)]])

    def test_stops_when_there_are_no_footpaths_at_all(self):
        with self.assertRaisesRegex(SystemExit, "no footpath"):
            join_edits.path_joins([{"run": 7, "at": [0, 0], "reason": "r", "source": "s"}], self.RUNS, [], lambda *p: p, lambda *p: 0)

    def test_stops_at_a_drop(self):
        with self.assertRaisesRegex(SystemExit, "higher or lower"):
            self.join(height=lambda x, y: 20 if x < 0 else 0)

    def test_needs_a_reason_and_a_source(self):
        for k in ("reason", "source"):
            with self.assertRaisesRegex(SystemExit, k):
                self.join(**{k: " "})


class JoinLevels(unittest.TestCase):
    """join_levels: a join that is a real way, but harder than the terrain shows."""
    def level(self, level=3, **over):
        m = mountain()
        join_edits.join_levels([{**ENTRY, "level": level, **over}], *m, same, app="reads join_levels")
        return m[1]

    def test_writes_the_level_on_that_join_only(self):
        want = mountain()[1]
        want[4]["d"] = 3
        self.assertEqual(self.level(), want)

    def test_stops_when_the_join_is_not_there(self):
        with self.assertRaisesRegex(SystemExit, "join_levels: no made-up ski join"):
            self.level(ends=[[7, [0, 400]], [11, [300, 200]]])

    def test_takes_only_a_level_that_warns_someone(self):
        for bad in (0, 4, "3", True, None):
            with self.assertRaisesRegex(SystemExit, "level"):
                self.level(bad)

    def test_needs_a_reason_and_a_source(self):
        for k in ("reason", "source"):
            with self.assertRaisesRegex(SystemExit, k):
                self.level(**{k: ""})

    def test_apply_reads_it_from_the_config(self):
        m = mountain()
        join_edits.apply({"join_levels": [{**ENTRY, "level": 2}]}, *m, same, lambda n: 0, app="reads join_levels")
        self.assertEqual(m[1][4]["d"], 2)

    def test_the_build_stops_while_the_app_beside_it_does_not_read_the_level(self):
        with self.assertRaisesRegex(SystemExit, "src/routing.js"):
            join_edits.join_levels([{**ENTRY, "level": 3}], *mountain(), same, app="an older app")

    def test_an_older_app_does_not_stop_a_mountain_without_the_key(self):
        join_edits.join_levels([], *mountain(), same, app="an older app")

    def test_a_join_cannot_be_both_taken_out_and_given_a_level(self):
        m = mountain()
        with self.assertRaisesRegex(SystemExit, "join_levels"):
            join_edits.apply({"drop_joins": [ENTRY], "join_levels": [{**ENTRY, "level": 2}]}, *m, same, lambda n: 0, app="reads join_levels")


class HikeFromATop(unittest.TestCase):
    """A walk along a ridge goes from the top of one run to the top of the next, not from partway down it."""
    # A falls away from the ridge and bends back under B's top, so its nearest point to B is halfway down
    A = {"line": LineString([(0, 0), (50, -60), (100, -60)])}
    B = {"line": LineString([(120, 0), (120, -200)])}

    def test_from_the_nearest_point_as_before(self):
        wa, at, wb, top = join_edits.hike([self.A], [self.B])
        self.assertEqual((wa, wb, top), (self.A, self.B, (120, 0)))
        self.assertEqual(at, top)      # the build cuts A where it is nearest to this place

    def test_from_the_top(self):
        wa, at, wb, top = join_edits.hike([self.A], [self.B], from_top=True)
        self.assertEqual((at, top), ((0, 0), (120, 0)))

    def test_the_pieces_whose_tops_are_nearest(self):
        far = {"line": LineString([(-500, 0), (110, -10)])}
        wa, at, _, _ = join_edits.hike([far, self.A], [self.B], from_top=True)
        self.assertIs(wa, self.A)


if __name__ == "__main__":
    unittest.main()
