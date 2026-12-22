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


if __name__ == "__main__":
    unittest.main()
