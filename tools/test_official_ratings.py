"""Tests for the colour guard in tools/official_ratings.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import official_ratings as o  # noqa: E402

GREEN, BLUE, RED, BLACK, ROUTE = range(5)


class ColourAtLeast(unittest.TestCase):
    def test_raises_a_colour_easier_than_the_listed_level(self):
        self.assertEqual(o.colour_at_least(GREEN, 1), RED)      # Beidahu D29: listed intermediate, drawn green
        self.assertEqual(o.colour_at_least(BLUE, 1), RED)
        self.assertEqual(o.colour_at_least(RED, 2), BLACK)      # Fulong C1: listed advanced, drawn red
        self.assertEqual(o.colour_at_least(GREEN, 3), BLACK)

    def test_never_makes_a_colour_easier(self):
        for c in range(5):
            for d in range(4):
                self.assertGreaterEqual(o.colour_at_least(c, d), c)

    def test_leaves_every_colour_of_the_resort_and_ski_routes_alone(self):
        for c, d in enumerate(o.COLOUR_LEVEL):
            self.assertEqual(o.colour_at_least(c, d), c)
        self.assertEqual(o.colour_at_least(BLACK, 3), BLACK)    # Japan draws its expert runs black
        self.assertEqual(o.colour_at_least(ROUTE, 0), ROUTE)


class SchemeClash(unittest.TestCase):
    def test_colour_ratings_on_a_us_map_stop_the_build(self):
        with self.assertRaises(SystemExit) as e:
            o.check_scheme("las-lenas", {"scheme": "colour", "runs": {}}, "us")
        self.assertIn("las-lenas", str(e.exception))
        self.assertIn('"scheme": "eu"', str(e.exception))

    def test_everything_else_passes(self):
        o.check_scheme("a", {"scheme": "colour"}, "eu")
        o.check_scheme("a", {"scheme": "colour"}, "jp")
        o.check_scheme("a", {"runs": {}}, "us")
        o.check_scheme("a", {"runs": {}}, "jp")
        o.check_scheme("a", None, "us")


class SharedStretch(unittest.TestCase):
    """A stretch drawn once for two runs, where the resort's list has the second name."""
    def rate(self, T, hit, scheme="colour", **k):
        o.rate_shared(T, hit, {"scheme": scheme}, **k)
        return T.get("c"), T["d"], T.get("ok")

    def test_an_unlisted_harder_run_is_not_made_easier_by_the_other_name(self):
        # Les Deux Alpes 2026-12-22: Chalmette, black off-piste and not on the list, shares 236 m with the blue Accès
        # Thuit-Crêtes, and came out blue
        self.assertEqual(self.rate({"d": 2}, (BLUE, False), mapped=BLACK), (BLACK, 2, True))
        self.assertEqual(self.rate({"d": 3}, (RED, False), mapped=ROUTE), (ROUTE, 3, True))
        self.assertEqual(self.rate({"d": 2}, (1, False), "levels", mapped=BLACK), (None, 2, True))

    def test_a_guessed_level_gives_way_to_the_list(self):
        self.assertEqual(self.rate({"d": 1}, (BLUE, False), mapped=None), (BLUE, 0, True))
        self.assertEqual(self.rate({"d": 1}, (0, False), "levels", mapped=None), (None, 0, True))

    def test_the_harder_of_two_listed_names_counts(self):
        self.assertEqual(self.rate({"d": 0, "c": BLUE, "ok": True}, (RED, False), mapped=BLUE), (RED, 1, True))
        self.assertEqual(self.rate({"d": 1, "c": RED, "ok": True}, (BLUE, False), mapped=BLACK), (RED, 1, True))

    def test_blue_black_follows_the_name_that_counts(self):
        T = {"d": 1}
        o.rate_shared(T, (1, True), {}, mapped=RED)
        self.assertTrue(T["bb"])
        T = {"d": 1, "ok": True, "bb": True}
        o.rate_shared(T, (2, False), {}, mapped=RED)
        self.assertEqual((T["d"], "bb" in T), (2, False))


class PartNames(unittest.TestCase):
    """#664: a part of a run named in brackets, in any of our languages, rates only that part."""
    def rate(self, runs, name):
        return o.lookup({"runs": runs})(name)

    def test_a_part_in_brackets_does_not_rate_the_other_part(self):
        for lo, hi in (("X (bas)", "X (haut)"), ("X (Untere)", "X (Obere)"), ("X (bassa)", "X (alta)"),
                       ("X (下部)", "X (上部)"), ("X (partie basse)", "X (partie haute)")):
            self.assertEqual(self.rate({lo: 1}, lo), (1, False))
            self.assertIsNone(self.rate({lo: 1}, hi), hi)
            self.assertIsNone(self.rate({lo: 1}, "X"), lo)

    def test_accents_and_full_width_brackets(self):
        self.assertEqual(o.qual("X (supérieure)"), "upper")
        self.assertEqual(o.qual("X（下部）"), "lower")

    def test_a_plain_list_name_still_rates_every_part(self):
        self.assertEqual(self.rate({"X": 2}, "X (haut)"), (2, False))
        self.assertEqual(self.rate({"X": 2}, "Upper X"), (2, False))

    def test_parts_that_agree_rate_the_whole_run(self):
        self.assertEqual(self.rate({"X (bas)": 1, "X (haut)": 1}, "X"), (1, False))
        self.assertIsNone(self.rate({"X (bas)": 1, "X (haut)": 2}, "X"))

    def test_english_parts_as_before(self):
        self.assertIsNone(self.rate({"Upper Retirement": 1}, "Lower Retirement"))
        self.assertIsNone(self.rate({"Upper Retirement": 1}, "Retirement"))

    def test_a_place_in_brackets_is_not_a_part(self):
        self.assertEqual(o.qual("X (Alta Badia)"), "")
        self.assertEqual(self.rate({"X (Alta Badia)": 2}, "X"), (2, False))

    def test_a_part_word_outside_brackets_stays_part_of_the_name(self):
        self.assertIsNone(self.rate({"X": 1}, "Obere X"))

    def test_a_name_of_only_part_words_is_never_empty(self):
        self.assertEqual(o.loose("The Run"), "therun")
        self.assertNotEqual(o.loose("The Run"), o.loose("Upper"))
        self.assertIsNone(self.rate({"The Run": 3}, "Upper"))


if __name__ == "__main__":
    unittest.main()
