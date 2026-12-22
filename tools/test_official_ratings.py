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


if __name__ == "__main__":
    unittest.main()
