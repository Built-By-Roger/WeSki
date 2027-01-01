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

class RideTime(unittest.TestCase):
    """#816: a cable car of 1.9 km took 3 seconds, because "00:03" was read as minutes and seconds."""
    def t(self, kind, length, tag, **k):
        x = {"name": "L", "kind": kind, "len": length, "tag": tag, "ends": ((0, 0), (length, 0)), **k}
        self.warnings = b.ride_times([x])
        return round(x["dur"])

    def test_a_believable_time_is_taken(self):
        for tag, s in (("7", 420), ("7.5", 450), ("8:30", 510)):
            self.assertEqual((self.t("chair", 1200, tag), self.warnings), (s, []))

    def test_hours_and_minutes(self):
        self.assertEqual((self.t("tram", 1915, "00:03"), self.warnings), (180, []))
        self.assertEqual(self.t("chair", 1279, "0:04:00"), 240)
        self.assertEqual(self.t("gondola", 2289, "00:07:30"), 450)

    def test_impossible_times_are_refused_with_a_warning(self):
        for kind, length, tag in (("chair", 1070, "1"), ("gondola", 1686, "3"), ("surface", 604, "1"), ("tram", 3000, "3"),
                                  ("surface", 757, "1000"), ("chair", 400, "15")):
            self.assertEqual(self.t(kind, length, tag), round(length / b.SPEED[kind]), (kind, tag))
            self.assertEqual(len(self.warnings), 1)

    def test_a_refused_time_on_a_big_chair_gives_the_speed_of_a_big_chair(self):
        self.assertEqual(self.t("chair", 1000, "1", seats=8), 200)
        self.assertEqual(self.t("chair", 1000, None, seats=8), round(1000 / 2.4))

    def test_no_time_or_nonsense_is_the_normal_speed(self):
        for tag in (None, "", "fast", "0", "1:2:3:4"):
            self.assertEqual((self.t("chair", 240, tag), self.warnings), (100, []), tag)

    def test_an_express_carpet_is_a_carpet(self):
        self.assertEqual(self.t("chair", 1000, None, name="Ajax Express"), 200)
        self.assertEqual(self.t("carpet", 80, None, name="Polar Express"), 100)

    def test_a_chair_tagged_detachable_is_a_fast_one(self):
        """#841: Loveland's Chet's Dream, a high-speed quad, took twice as long as it does."""
        self.assertEqual(self.t("chair", 1000, None, seats=4, detach=True), 200)
        self.assertEqual(self.t("chair", 1000, None, seats=4, detach=False), round(1000 / 2.4))
        self.assertEqual(self.t("chair", 1000, "6", seats=4, detach=True), 360)
        self.assertEqual(self.t("gondola", 1000, None, detach=True), 200)

    def test_a_name_that_says_fast_is_enough(self):
        for name in ("Mardi Gras Xpress Six Pack", "Zephyr High Speed Quad", "Shedhorn 4 - High-Speed", "McConkey's Hi-Speed Six-Pack"):
            self.assertEqual(self.t("chair", 1000, None, name=name), 200, name)
        for name in ("Fluhexpress", "Sydexpressen", "Ole-express", "Toppekspressen", "Røldal Ekspress", "Telescaun Expres", "第1高速リフト"):
            self.assertEqual(self.t("chair", 1000, None, name=name), 200, name)
        self.assertEqual(self.t("surface", 1000, None, name="Barneekspressen"), 400)
        self.assertEqual(self.t("surface", 1000, None, name="Kids Express"), 400)
        self.assertEqual(self.t("carpet", 80, None, name="Mini-express"), 100)
        self.assertEqual(self.t("chair", 1000, None, name="Speedy"), 417)
        self.assertEqual(self.t("surface", 1000, None, name="High Speed Tow"), 400)

    def test_a_chair_kept_slow_on_purpose_stays_slow(self):
        """#841: "aerialway:detachable": "no" in way_tags, where the true speed would lead over harder runs."""
        self.assertEqual(self.t("chair", 1000, None, name="Ajax Express", detach=False), 417)
        self.assertEqual(self.t("chair", 1000, None, name="第1高速リフト", detach=False), 417)
        self.assertEqual(self.t("chair", 1000, "6", name="Ajax Express", detach=False), 360)

    def test_fast_rope_tows_and_slow_carpets(self):
        self.assertEqual(self.t("surface", 192, "0:30", style="rope"), 30)
        self.assertEqual(self.t("carpet", 33, "1"), 60)

    def test_our_own_time_from_the_config_stands(self):
        self.assertEqual((self.t("gondola", 4292, "8.5", ours=True), self.warnings), (510, []))


class WholeRide(unittest.TestCase):
    """#816: a lift mapped in pieces, each with the time of the whole ride (Banff's gondola: 12.4 minutes, three times)."""
    def lift(self, name, a, z, tag, kind="gondola", **k):
        return {"name": name, "kind": kind, "len": z - a, "tag": tag, "ends": ((a, 0), (z, 0)), **k}

    def run_it(self, *lifts):
        b.ride_times(lifts)
        return [round(x["dur"]) for x in lifts]

    def test_pieces_share_the_time_by_length(self):
        self.assertEqual(self.run_it(self.lift("Gondola I", 0, 1000, "15"), self.lift("Gondola II", 1000, 3000, "15")), [300, 600])
        self.assertEqual(self.run_it(self.lift("G", 0, 1000, "15"), self.lift("G", 1000, 2000, "15"), self.lift("G", 2000, 3000, "15")), [300] * 3)

    def test_a_short_end_piece(self):
        self.assertEqual(self.run_it(self.lift("G", 0, 1470, "8"), self.lift("G", 1470, 1500, "8")), [470, 10])

    def test_a_gondola_named_after_its_stations(self):
        self.assertEqual(self.run_it(self.lift("Bansko-Chalin", 0, 3000, "26"), self.lift("Chalin-Polyana", 3000, 6000, "26")), [780, 780])
        self.assertEqual(self.run_it(self.lift("Alm", 0, 900, "10", "chair"), self.lift("Joch", 900, 1800, "10", "chair")), [600, 600])

    def test_sections_with_their_own_times_stay(self):
        for other, dur in ((self.lift("G 2", 1000, 3000, "14"), 840), (self.lift("G 2", 1100, 3000, "15"), 900),
                           (self.lift("G 2", 1000, 3000, "15", "chair"), 900), (self.lift("G 2", 1000, 3000, "15", ours=True), 900)):
            self.assertEqual(self.run_it(self.lift("G 1", 0, 1000, "15"), other), [900, dur])
        self.assertEqual(self.run_it(self.lift("G 1", 0, 700, "12", "chair"), self.lift("G 2", 700, 1400, "12", "chair")), [720, 720])
        self.assertEqual(self.run_it(self.lift("G 1", 0, 1900, "6:30"), self.lift("G 2", 1900, 3800, "6:30")), [390, 390])

    def test_twin_tows_side_by_side_each_take_the_whole_time(self):
        self.assertEqual(self.run_it(self.lift("Tow 1", 0, 700, "5", "surface"), self.lift("Tow 2", 0, 700, "5", "surface")), [300, 300])


if __name__ == "__main__":
    unittest.main()
