"""Tests for tools/correct_live.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import copy, os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import correct_live as cl  # noqa: E402


def run(name, d, osm=1, **more):
    return {"id": osm, "name": name, "d": d, "osm": osm, **more}


def live(*trails, **more):
    return {"id": "x", "tz": "America/Santiago", "sources": {}, "trails": list(trails), "areas": [],
            "graph": {"nodes": [[0, 0, 0]], "edges": [{"a": 0, "b": 0, "k": "p", "r": 0}]}, **more}


def colours(**runs):
    return {"source": "resort map", "fetched": "2026-12-22", "scheme": "colour", "runs": runs}


def levels(blue_black=(), **runs):
    return {"source": "resort list", "fetched": "2026-12-22", "runs": runs, "blue_black": list(blue_black)}


EU = {"scheme": "eu"}


class NotSettled(unittest.TestCase):
    def test_a_rating_the_resorts_map_does_not_settle_is_shown_as_a_guess(self):
        R = live(run("A", 0, 1), run("B", 1, 2, ok=True), run("C", 1, 3))
        R["trails"].append(run("D", 3, 4))
        off = dict(levels(C=1), way_ratings={"1": 1, "2": 1},
                   unconfirmed={"1": "no line of its own", "2": "not drawn", "4": "not on the map, keeps its level"})
        changes, _ = cl.correct(R, off, {})
        self.assertEqual([(t["d"], t.get("ok"), t.get("u")) for t in R["trails"]],
                         [(1, None, True), (1, None, True), (1, True, None), (3, None, True)])
        self.assertEqual([c["osm"] for c in changes], [1])


class OnTheResortsList(unittest.TestCase):
    def test_a_run_the_list_names_is_no_longer_called_a_connecting_piece(self):
        R = live(run("Pumpkin Terrain Park", 0, 1, unl=1), run("B", 1, 2, unl=1), run(None, 1, 3, unl=1))
        cl.correct(R, dict(levels(**{"Pumpkin Terrain Park": 1}), way_ratings={"3": 1}), {})
        self.assertEqual([t.get("unl") for t in R["trails"]], [None, 1, 1])

    def test_a_run_we_rate_but_the_list_does_not_name_keeps_the_text(self):
        R = live(run("A", 1, 1, unl=1), run("A", 1, 2, unl=1))
        cl.correct(R, dict(levels(A=1), not_on_list={"1": "the resort does not use this name"}), {})
        self.assertEqual([t.get("unl") for t in R["trails"]], [1, None])

    def test_a_not_on_list_way_that_is_gone_stops_it(self):
        with self.assertRaisesRegex(SystemExit, "not_on_list.*99"):
            cl.correct(live(run("A", 1, 1)), dict(levels(A=1), not_on_list={"99": "gone"}), {})

    def test_a_run_the_resort_shows_loses_the_not_on_the_map_mark(self):
        R = live(run("A", 1, 1, unof=1), run("B", 1, 2, unof=1), run("A", 1, 3, unof=1))
        cl.correct(R, dict(levels(A=1), unconfirmed={"3": "not on the resort's map"}), {})
        self.assertEqual([t.get("unof") for t in R["trails"]], [None, 1, 1])


class SwitchToColours(unittest.TestCase):
    def test_runs_take_the_resorts_colour_when_it_is_not_easier(self):
        R = live(run("A", 0, 1), run("B", 1, 2), run("C", 2, 3))
        _, refused = cl.correct(R, colours(A=1, B=2, C=3), EU)
        self.assertEqual(R["scheme"], "eu")
        self.assertEqual([(t["d"], t["c"]) for t in R["trails"]], [(0, 1), (1, 2), (2, 3)])
        self.assertTrue(all(t["ok"] for t in R["trails"]))
        self.assertEqual(refused, [])

    def test_a_green_circle_the_resort_calls_red_is_raised_in_both(self):
        R = live(run("A", 0, u=True))
        cl.correct(R, colours(A=2), EU)
        self.assertEqual((R["trails"][0]["d"], R["trails"][0]["c"]), (1, 2))
        self.assertNotIn("u", R["trails"][0])

    def test_an_easier_resort_colour_is_refused_and_listed(self):
        R = live(run("A", 2))                                   # Los Puquios: live black, the resort's map red
        _, refused = cl.correct(R, colours(A=2), EU)
        self.assertEqual((R["trails"][0]["d"], R["trails"][0]["c"]), (2, 3))
        self.assertNotIn("ok", R["trails"][0])
        self.assertEqual([r["name"] for r in refused], ["A"])

    def test_a_blue_square_the_resort_calls_blue_stays_intermediate(self):
        R = live(run("A", 1))                                   # blue piste is level 0 for directions: not lowered
        _, refused = cl.correct(R, colours(A=1), EU)
        self.assertEqual((R["trails"][0]["d"], R["trails"][0]["c"]), (1, 2))
        self.assertEqual(len(refused), 1)

    def test_runs_the_resort_does_not_rate_keep_their_level(self):
        R = live(*[run(None, d, d + 1) for d in range(4)])
        cl.correct(R, colours(), EU)
        self.assertEqual([(t["d"], t["c"]) for t in R["trails"]], [(0, 1), (1, 2), (2, 3), (3, 4)])

    def test_a_double_black_the_resort_calls_black_keeps_its_level(self):
        R = live(run("A", 3))
        cl.correct(R, colours(A=3), EU)
        self.assertEqual((R["trails"][0]["d"], R["trails"][0]["c"]), (3, 3))

    def test_colour_ratings_without_the_config_scheme_stop(self):
        with self.assertRaises(SystemExit):
            cl.correct(live(run("A", 1)), colours(A=2), {})

    def test_a_colour_map_is_never_turned_into_symbols(self):
        with self.assertRaises(SystemExit):
            cl.correct(live(run("A", 1, c=2), scheme="eu"), levels(A=1), {})


class RaiseLevels(unittest.TestCase):
    def test_black_to_double_black_on_a_symbol_map(self):       # Stoneham
        R = live(run("A", 2), run("B", 2, 2))
        changes, refused = cl.correct(R, levels(A=3, B=1), {})
        self.assertEqual([t["d"] for t in R["trails"]], [3, 2])
        self.assertNotIn("c", R["trails"][0])
        self.assertEqual([c["name"] for c in changes], ["A"])
        self.assertEqual([r["name"] for r in refused], ["B"])

    def test_blue_black_is_added_but_never_taken_off(self):
        R = live(run("A", 1), run("B", 1, 2, bb=True))
        _, refused = cl.correct(R, levels(["A"], A=1, B=1), {})
        self.assertEqual([t.get("bb") for t in R["trails"]], [True, True])
        self.assertEqual([r["name"] for r in refused], ["B"])

    def test_blue_black_goes_when_the_run_becomes_black(self):
        R = live(run("A", 1, bb=True))
        cl.correct(R, levels(A=2), {})
        self.assertNotIn("bb", R["trails"][0])

    def test_a_colour_easier_than_the_level_is_raised(self):     # Fulong C1
        R = live(run("C1", 2, c=2), scheme="jp")
        cl.correct(R, colours(C1=3), {"scheme": "jp"})
        self.assertEqual((R["trails"][0]["d"], R["trails"][0]["c"]), (2, 3))

    def test_an_easier_colour_of_the_same_level_is_refused(self):   # Dongbeiya 1: live blue, resort green
        R = live(run("A", 0, c=1), scheme="jp")
        _, refused = cl.correct(R, colours(A=0), {"scheme": "jp"})
        self.assertEqual(R["trails"][0]["c"], 1)
        self.assertEqual(len(refused), 1)


class Matching(unittest.TestCase):
    def test_way_ratings_win_over_the_name(self):
        off = {**levels(A=1), "way_ratings": {"2": 3}}
        R = live(run("A", 1, 1), run("A", 1, 2))
        cl.correct(R, off, {})
        self.assertEqual([t["d"] for t in R["trails"]], [1, 3])

    def test_a_shared_stretch_takes_the_harder_name(self):
        R = live(run("A", 1, also=["B"]))
        cl.correct(R, levels(A=1, B=2), {})
        self.assertEqual(R["trails"][0]["d"], 2)

    def test_the_owners_own_rating_is_left_alone(self):
        R = live(run("A", 1, own=True))
        changes, _ = cl.correct(R, levels(A=3), {})
        self.assertEqual((R["trails"][0]["d"], changes), (1, []))

    def test_an_outline_follows_its_run(self):
        R = live(run("A", 1))
        R["areas"] = [{"name": "A", "d": 1, "pts": []}, {"name": None, "d": 0, "pts": []}]
        cl.correct(R, levels(A=2), {})
        self.assertEqual([a["d"] for a in R["areas"]], [2, 0])


class WholeMap(unittest.TestCase):
    def test_nothing_is_ever_easier_and_a_second_run_changes_nothing(self):
        for scheme in (None, "eu", "jp"):
            for d in range(4):
                for c in ([None] if scheme is None else range(5)):
                    for o in range(5):
                        t = run("A", d) if c is None else run("A", d, c=c)
                        R = live(t, **({"scheme": scheme} if scheme else {}))
                        cl.correct(R, colours(A=o), {"scheme": scheme or "eu"})
                        t = R["trails"][0]
                        self.assertGreaterEqual(t["d"], d)
                        self.assertGreaterEqual(t["c"], c or 0)
                        self.assertGreaterEqual(t["c"], [0, 2, 3, 3][t["d"]])
                        again = copy.deepcopy(R)
                        self.assertEqual(cl.correct(again, colours(A=o), {"scheme": scheme or "eu"})[0], [])
                        self.assertEqual(again, R)

    def test_only_ratings_change(self):
        R = live(run("A", 1, pts=[1, 2], len=50), sources={"ratings": "old"})
        before = copy.deepcopy(R)
        cl.correct(R, colours(A=3), EU)
        self.assertEqual(R["graph"], before["graph"])
        self.assertEqual({k: R["trails"][0][k] for k in ("pts", "len", "name", "osm")},
                         {k: before["trails"][0][k] for k in ("pts", "len", "name", "osm")})
        self.assertIn("1 runs checked", R["sources"]["ratings"])

    def test_a_map_without_the_rating_checked_mark_does_not_get_it(self):
        # public/data/index.json must agree with the map, and only a merge changes it: a correction must not wait for one
        R = live(run("A", 1))
        cl.correct(R, levels(A=2), {})
        self.assertNotIn("ratings", R["sources"])


class HideDropped(unittest.TestCase):
    CFG = {"drop_ways": {"2": "past the patrolled boundary", "9": "not on this map"}}

    def test_a_way_the_config_leaves_out_is_hidden_with_its_reason(self):
        # directions skip a hidden run (src/routing.js), so the graph stays as it is
        R = live(run("A", 1, 1), run(None, 3, 2))
        graph = copy.deepcopy(R["graph"])
        self.assertEqual([t["osm"] for t in cl.hide_dropped(R, self.CFG)], [2])
        self.assertEqual([t.get("hide") for t in R["trails"]], [None, "past the patrolled boundary"])
        self.assertEqual(R["graph"], graph)

    def test_a_run_already_hidden_keeps_its_reason(self):
        R = live(run("A", 1, 2, hide="closed for good"))
        self.assertEqual(cl.hide_dropped(R, self.CFG), [])
        self.assertEqual(R["trails"][0]["hide"], "closed for good")


if __name__ == "__main__":
    unittest.main()
