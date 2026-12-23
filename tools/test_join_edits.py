"""Tests for tools/join_edits.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest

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


if __name__ == "__main__":
    unittest.main()
