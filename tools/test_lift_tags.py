"""#662: lift tags the build reads. python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lift_tags as b  # noqa: E402


class WinterOneWay(unittest.TestCase):
    def test_a_lift_one_way_in_winter_is_one_way(self):
        for c in ("yes @ winter", "yes @ (winter)", "yes @ (Dec-Apr)", "YES @ Nov-Apr"):
            self.assertTrue(b.winter_oneway({"oneway": "no", "oneway:conditional": c}), c)

    def test_other_lifts_as_before(self):
        self.assertFalse(b.winter_oneway({"oneway": "no"}))
        self.assertFalse(b.winter_oneway({"oneway": "no", "oneway:conditional": "yes @ summer"}))
        self.assertFalse(b.winter_oneway({}))


class SummerRide(unittest.TestCase):
    def test_summer_toboggans_and_summer_lifts_are_not_ski_lifts(self):
        for t in ({"aerialway": "drag_lift", "name": "Sommerrodelbahn Hündle"},
                  {"aerialway": "drag_lift", "attraction": "summer_toboggan"},
                  {"aerialway": "chair_lift", "name": "Lift", "seasonal": "summer"},
                  {"aerialway": "drag_lift", "name": "Alpine Coaster"}):
            self.assertTrue(b.summer_ride(t), t)

    def test_ski_lifts_and_runs_stay(self):
        for t in ({"aerialway": "chair_lift", "name": "Summit Express"},
                  {"aerialway": "drag_lift", "name": "Rodelalm"},
                  {"piste:type": "sled", "name": "Sommerrodelbahn"},
                  {"aerialway": "chair_lift", "name": "Maeyama Summer Lift"}):
            self.assertFalse(b.summer_ride(t), t)


if __name__ == "__main__":
    unittest.main()
