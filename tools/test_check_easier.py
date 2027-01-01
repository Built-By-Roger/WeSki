"""Tests for tools/check_easier.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_easier as ce  # noqa: E402

EU = {"scheme": "eu"}


def run(name, osm, d, c, x0=0, x1=100, y=0, **more):
    return {"id": osm, "name": name, "osm": osm, "d": d, "c": c, "len": x1 - x0, "pts": [x0, y, x1, y], **more}


def a_map(*trails):
    return {"id": "x", "tz": "Europe/Rome", "scheme": "eu", "sources": {}, "trails": list(trails)}


def listed(changes=(), **runs):
    return {"source": "resort map", "fetched": "2026-12-22", "scheme": "colour", "runs": runs, "changes": list(changes)}


class AgainstTheList(unittest.TestCase):
    def test_a_run_easier_than_the_resorts_rating_is_found(self):
        R = a_map(run("A", 1, 0, 1), run("B", 2, 1, 2))
        self.assertEqual([h["osm"] for h in ce.below_list(R, listed(A=2, B=2), EU)], [1])
        self.assertEqual(R["trails"][0]["d"], 0)                       # the map itself is not changed

    def test_harder_hidden_and_unlisted_runs_are_fine(self):
        R = a_map(run("A", 1, 2, 3), run("B", 2, 0, 1, hide="gone"), run("C", 3, 0, 1))
        self.assertEqual(ce.below_list(R, listed(A=2, B=2), EU), [])

    def test_green_that_should_be_blue_counts(self):
        self.assertEqual(len(ce.below_list(a_map(run("A", 1, 0, 0)), listed(A=1), EU)), 1)

    def test_a_map_still_drawn_with_other_signs_is_compared_too(self):
        R = dict(a_map(run("A", 1, 0, 1)), scheme="jp")
        self.assertEqual(len(ce.below_list(R, listed(A=2), EU)), 1)

    def test_a_name_the_ratings_file_does_not_have_is_listed(self):
        R = a_map(run("Main Street", 1, 0, 1), run("Sunrise Road", 2, 0, 1), run("Rated by its way", 3, 0, 1),
                  run("Shown as a guess", 4, 0, 1), run("Hidden", 5, 0, 1, hide="gone"), run(None, 6, 0, 1))
        off = dict(listed(**{"Main Street": 1, "Sun Road": 2}), way_ratings={"3": 1}, unconfirmed={"4": "not drawn"})
        self.assertEqual(ce.not_in_list(R, off), ["Sunrise Road"])


class AlikeNames(unittest.TestCase):
    def found(self, off, *trails):
        return [(h["name"], h["listed"]) for h in ce.easier_than_alike(a_map(*trails), off)]

    def test_a_run_easier_than_a_name_like_its_own(self):
        for mine, theirs in (("Vran Ola", "Vrang Ola"), ("Piste Les Planards", "Planards"), ("Forêt", "La Foret"),
                             ("Snake Creek Access", "Racecourse (Snake Creek Access)"), ("Upper Sunrise", "Lower Sunrise"),
                             ("Kaltenbach (Nord)", "12 Kaltenbacher"), ("高原コース", "高原コ一ス")):
            self.assertEqual(self.found(listed(**{theirs: 2}), run(mine, 1, 0, 1)), [(mine, theirs)])

    def test_the_same_number_under_another_name(self):
        for mine, ref in (("(12) Comasnè", None), ("Skiroute 12 Bergrose", None), ("Comasnè", "12")):
            self.assertEqual(self.found(listed(**{"12 Talabfahrt": 2}), run(mine, 1, 0, 1, ref=ref)), [(mine, "12 Talabfahrt")])

    def test_not_easier_not_alike_or_rated_already(self):
        off = dict(listed(**{"Planards": 2, "Rated": 2}), unconfirmed={"4": "not drawn"})
        self.assertEqual(self.found(off, run("Les Planards", 1, 1, 2), run("Sunrise", 2, 0, 1), run("Rated", 3, 0, 1),
                                    run("Planard", 4, 0, 1), run("Planard", 5, 0, 1, hide="gone")), [])

    def test_short_names_must_be_the_same(self):
        self.assertEqual(self.found(listed(Col=2, Ost=2), run("Cola", 1, 0, 1), run("Osa", 2, 0, 1), run("7", 3, 0, 1)), [])

    def test_the_most_alike_name_counts(self):
        self.assertEqual(self.found(listed(**{"Le Planard": 1, "Planarde": 2}), run("Planard", 1, 0, 1)), [])
        self.assertEqual(self.found(listed(**{"Rock Chute 3": 1, "Rock Chute 4": 2}), run("The Rock Chutes 3", 1, 0, 1)), [])

    def test_every_easier_way_of_the_name_is_given(self):
        got = ce.easier_than_alike(a_map(run("Vran Ola", 1, 0, 1), run("Vran Ola", 2, 2, 3), run("Vran Ola", 3, 0, 0)),
                                   listed(**{"Vrang Ola": 1}))
        self.assertEqual([h["osm"] for h in got], [[3]])


class AgainstTheLiveMap(unittest.TestCase):
    def easier(self, live, new, off=None, ok=()):
        return [h["osm"] for h in ce.gets_easier(a_map(*live), a_map(*new), off, ok) if not h["why"]]

    def test_the_same_way_drawn_easier(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 0, 1)]), [1])
        self.assertEqual(self.easier([run("A", 1, 0, 1)], [run("A", 1, 0, 0)]), [1])
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 2, 3)]), [])

    def test_a_part_of_the_way_drawn_easier(self):
        new = [run("A", 1, 2, 3, 0, 60), run("A", 1, 0, 1, 60, 100)]
        self.assertEqual(self.easier([run("A", 1, 2, 3)], new), [1])

    def test_a_way_that_got_a_new_number_and_an_easier_rating(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 9, 0, 1, y=5)]), [1])
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("B", 9, 0, 1, y=50)]), [])   # another run, further off

    def test_an_easier_neighbour_does_not_matter_while_the_way_is_there(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 1, 2), run("B", 2, 0, 1, y=5)]), [])

    def test_a_rebuild_with_another_box_has_another_origin(self):
        def proj(x0):       # one metre a degree, the map's corner x0 metres to the west
            line = [0, 1, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
            return {"lon0": 0, "lat0": 0, "xm": x0, "ym": 0, "cx": [x0] + line[0][1:], "cy": line[1], "clon": line[0], "clat": line[1]}
        live = dict(a_map(run("A", 1, 1, 2), run("B", 2, 0, 1, 500, 600)), proj=proj(0))
        for d, c, want in ((1, 2, []), (0, 1, [1])):
            new = dict(a_map(run("A", 9, d, c, 500, 600), run("B", 2, 0, 1, 1000, 1100)), proj=proj(500))
            self.assertEqual([h["osm"] for h in ce.gets_easier(live, new, None)], want)

    def test_a_way_whose_line_was_moved_is_still_compared(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 0, 1, y=80)]), [1])
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 1, 2, y=80)]), [])

    def test_a_piece_cut_off_with_a_number_of_its_own_and_an_easier_rating(self):
        live = [run("A", 1, 2, 3, 0, 400)]
        kept, cut = run("A", 1, 2, 3, 0, 300), run("A", 20_000_000_001, 0, 1, 300, 400)
        self.assertEqual(self.easier(live, [kept, cut]), [1])
        self.assertEqual(self.easier(live, [kept, dict(cut, d=2, c=3)]), [])
        self.assertEqual(self.easier(live, [kept, dict(cut, d=3, c=4)]), [])
        self.assertEqual(self.easier(live, [dict(kept, d=1, c=2), dict(cut, d=3, c=4)]), [1])   # the kept part got easier
        self.assertEqual(self.easier(live, [kept, dict(cut, name="B", osm=9)]), [1])            # cut in OpenStreetMap
        other = run("B", 5, 0, 1, 300, 400, y=5)                                                # was beside it already
        self.assertEqual(self.easier(live + [other], [kept, other]), [])

    def test_a_cut_off_piece_needs_a_reason_of_its_own(self):
        live, piece = [run("A", 1, 2, 3, 0, 400)], 20_000_000_001
        new = [run("A", 1, 2, 3, 0, 300), run("A", piece, 0, 1, 300, 400)]
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "way": 1, "from": 3, "to": 1}])), [1])
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "from": 3, "to": 1}])), [1])
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "way": piece, "from": 3, "to": 1}])), [])
        self.assertEqual(self.easier(live, new, ok=("1",)), [1])
        self.assertEqual(self.easier(live, new, ok=(str(piece),)), [])
        both = [run("A", 1, 1, 2, 0, 300), new[1]]                          # a reason for one part does not cover the other
        self.assertEqual(self.easier(live, both, listed([{"run": "A", "way": piece, "from": 3, "to": 1}])), [1])

    def test_a_map_against_itself_has_nothing(self):
        two = [run("A", 1, 0, 1, 0, 100), run("A", 1, 1, 2, 100, 108)]
        self.assertEqual(self.easier(two, two), [])

    def test_a_run_taken_off_beside_one_that_was_there_already(self):
        live = [run("A", 1, 1, 2), run("B", 2, 0, 1, y=5)]
        self.assertEqual(self.easier(live, [run("A", 1, 1, 2, hide="x"), run("B", 2, 0, 1, y=5)]), [])
        self.assertEqual(self.easier(live, [run("B", 2, 0, 1, y=5), run("A", 9, 0, 1, y=1)]), [1])

    def test_hidden_runs_are_left_out(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2, hide="x")], [run("A", 1, 0, 1)]), [])
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 0, 1, hide="x")]), [])

    def test_a_reason_in_the_ratings_file_allows_exactly_that_rating(self):
        live, new = [run("A", 1, 2, 3)], [run("A", 1, 1, 2)]
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "from": 3, "to": 2}])), [])
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "way": "1", "from": 3, "to": 2}])), [])
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "way": "7", "from": 3, "to": 2}])), [1])
        self.assertEqual(self.easier(live, new, listed([{"run": "A", "from": 1, "to": 3}])), [1])
        self.assertEqual(self.easier(live, [run("A", 1, 0, 1)], listed([{"run": "A", "from": 3, "to": 2}])), [1])

    def test_a_reason_for_several_ways_or_under_the_resorts_spelling(self):
        self.assertEqual(self.easier([run("A", 12, 2, 3)], [run("A", 12, 1, 2)],
                                     listed([{"run": "A", "way": "7, 12", "from": 3, "to": 2}])), [])
        self.assertEqual(self.easier([run("A", 2, 2, 3)], [run("A", 2, 1, 2)],
                                     listed([{"run": "A", "way": "7, 12", "from": 3, "to": 2}])), [2])
        self.assertEqual(self.easier([run("Banister", 1, 2, 3)], [run("Bannister", 1, 1, 2)],
                                     listed([{"run": "Bannister", "from": 3, "to": 2}])), [])

    def test_a_way_looked_at_by_hand_is_allowed(self):
        self.assertEqual(self.easier([run("A", 1, 1, 2)], [run("A", 1, 0, 1)], ok=("1",)), [])

    def test_sign_and_level_that_do_not_belong_together(self):
        def apart(*trails, scheme="jp"):
            return [t[1] for t in ce.signs_apart(dict(a_map(*trails), scheme=scheme))]
        right = [run("A", 1, 0, 0), run("B", 2, 0, 1), run("C", 3, 1, 2), run("D", 4, 2, 3), run("E", 5, 3, 4)]
        self.assertEqual(apart(*right), [])
        self.assertEqual(apart(run("tree run", 6, 3, 3)), [])                           # a black kept at the expert level
        self.assertEqual(apart(run("S1", 7, 1, 3), run("F", 8, 1, 1), run("G", 9, 2, 4)), [7, 8, 9])
        self.assertEqual(apart(run("S1", 7, 1, 3, hide="x")), [])
        self.assertEqual(apart(run("S1", 7, 1, 3), scheme="us"), [])

    def test_push_stops_on_sign_and_level_apart(self):
        good, bad = (dict(a_map(run("S1", 7, 1, c)), scheme="jp") for c in (2, 3))
        with mock.patch.object(ce, "fetch", lambda site, rid: good if site == ce.LIVE else bad), \
                mock.patch.object(ce.o, "load", lambda rid: None):
            lines, n = ce.one("push", "x", False, [])
        self.assertEqual(n, 1)
        self.assertIn("S1 (7): drawn black", lines[0])

    def test_named_runs_that_are_gone_are_listed(self):
        live = a_map(run("A", 1, 1, 2), run("B", 2, 1, 2), run("C", 3, 1, 2, hide="x"), run(None, 4, 1, 2))
        self.assertEqual(ce.gone(live, a_map(run("A", 9, 1, 2), run("B", 2, 1, 2, hide="x"))), ["B"])


if __name__ == "__main__":
    unittest.main()
