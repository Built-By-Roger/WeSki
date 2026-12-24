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


class InConfig(unittest.TestCase):
    def test_by_way_number_touches_one_lift_only(self):
        for cfg in ({"two_way_lifts": ["452284905"]}, {"two_way_lifts": [452284905]}):
            self.assertTrue(b.in_config(cfg, "two_way_lifts", 452284905, "Lift"))
            self.assertFalse(b.in_config(cfg, "two_way_lifts", 452284900, "Lift"))

    def test_by_name_as_before(self):
        self.assertTrue(b.in_config({"two_way_lifts": ["Rote Nase"]}, "two_way_lifts", 1, "Rote Nase"))
        self.assertFalse(b.in_config({}, "two_way_lifts", 1, "Rote Nase"))

    def test_the_pipeline_writes_a_nameless_gondola_by_its_number(self):
        import tempfile
        import json
        import pipeline
        lifts = [{"id": 0, "osm": 11, "name": "Lift", "kind": "gondola"}, {"id": 1, "osm": 22, "name": "Village", "kind": "gondola"},
                 {"id": 2, "osm": 33, "name": "Shared", "kind": "gondola"}, {"id": 3, "osm": 44, "name": "Shared", "kind": "chair"}]
        old, stuck = pipeline.ROOT, pipeline.lift_ends_stuck
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(d + "/tools/resorts")
            json.dump({}, open(d + "/tools/resorts/x.json", "w"))
            pipeline.ROOT, pipeline.lift_ends_stuck = d, lambda R: ["Lift (base): not reachable", "Village (base): not reachable",
                                                                      "Shared (base): not reachable"]
            try:
                pipeline.isolate_cut_off("x", {"lifts": lifts})
            finally:
                pipeline.ROOT, pipeline.lift_ends_stuck = old, stuck
            self.assertEqual(json.load(open(d + "/tools/resorts/x.json"))["two_way_lifts"], ["11", "Village"])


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
