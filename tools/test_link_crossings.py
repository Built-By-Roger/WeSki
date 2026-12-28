import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "dev"))
import link_crossings as L

WATER, LAND, RAIL, MOTORWAY = (175, 214, 255), (240, 240, 235), (176, 151, 121), (255, 211, 128)


class LinkCrossings(unittest.TestCase):
    def test_river_and_railway(self):
        ground = lambda x, y: WATER if 40 <= x < 60 else RAIL if 80 <= x < 84 else LAND
        self.assertEqual(L.crossing([0, 0, 100, 0], ground), (20, 4, 0))
        self.assertEqual(L.crossing([0, 0, 30, 0], ground), (0, 0, 0))

    def test_motorway_counts_and_its_tunnel_does_not(self):
        ground = lambda x, y: MOTORWAY if 40 <= x < 60 else (255, 242, 216) if x > 80 else LAND
        self.assertEqual(L.crossing([0, 0, 100, 0], ground), (0, 0, 20))

    def test_name_printed_over_the_river(self):
        ground = lambda x, y: (WATER if abs(y) > 3 else (40, 60, 160)) if 40 <= x < 60 else LAND
        self.assertEqual(L.crossing([0, 0, 100, 0], ground)[0], 20)

    def test_missing_picture_is_no_crossing(self):
        self.assertEqual(L.crossing([0, 0, 100, 0], lambda x, y: None), (0, 0, 0))


if __name__ == "__main__":
    unittest.main()
