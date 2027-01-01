"""#663: a funicular on the resort's own lift list is built from OpenStreetMap's track, without a config entry.
python3 -m unittest discover -s tools -p 'test_*.py' (the last class is skipped where the map libraries are missing)"""
import json
import os
import re
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rail_lifts as r  # noqa: E402
import test_lift_unloading as small  # noqa: E402


def world(*tracks, lifts=(("Chair", [(0, 0), (1000, 0)]),)):
    """(ways, nodes) from (tags, points) of railways and (name, points) of chairs; equal points are one node."""
    nodes, ways = {}, []

    def way(tags, pts):
        for p in pts:
            nodes[str(p)] = p
        ways.append((str(len(ways) + 1), [str(p) for p in pts], tags))
    for name, pts in lifts:
        way({"aerialway": "chair_lift", "name": name}, pts)
    for tags, pts in tracks:
        way({"railway": "funicular", **tags}, pts)
    return ways, nodes


UP = [(100, 50), (500, 60), (900, 50)]


class Find(unittest.TestCase):
    def names(self, w, listed, **more):
        got, missing = r.find(*w, listed, **more)
        return [g["name"] for g in got], missing

    def test_a_listed_funicular_is_taken_and_an_unlisted_shuttle_is_not(self):
        w = world(({"name": "Metro Alpin"}, UP), ({"name": "Village Shuttle"}, [(0, 200), (300, 200)]))
        self.assertEqual(self.names(w, ["Chair", "Metro Alpin"]), (["Metro Alpin"], []))
        self.assertEqual(self.names(w, ["Chair"]), ([], []))

    def test_the_list_may_say_funicular_before_the_name(self):
        w = world(({"name": "Saint-Luc - Tignousa"}, UP), ({"name": "Village Shuttle"}, [(0, 200), (300, 200)]))
        self.assertEqual(self.names(w, ["Funiculaire St-Luc - Tignousa"]), (["Saint-Luc - Tignousa"], []))

    def test_a_list_that_only_says_funicular_takes_the_only_one_there_is(self):
        one, two = ({"name": "Dôme Express"}, UP), ({"name": "Other"}, [(0, 200), (300, 200)])
        self.assertEqual(self.names(world(one), ["FUNICULAIRE"]), (["Dôme Express"], []))
        self.assertEqual(self.names(world(one, two), ["FUNICULAIRE"]), ([], ["FUNICULAIRE"]))

    def test_a_funicular_of_another_name_is_not_taken_for_it(self):
        self.assertEqual(self.names(world(({"name": "Village Shuttle"}, UP)), ["Funiculaire du Glacier"]), ([], ["Funiculaire du Glacier"]))
        self.assertEqual(self.names(world(({}, UP)), ["Funiculaire du Glacier"]), (["Funiculaire du Glacier"], []))

    def test_a_chair_missing_from_openstreetmap_does_not_take_a_funicular_that_shares_a_word(self):
        self.assertEqual(self.names(world(({"name": "Village Shuttle"}, UP)), ["Village"]), ([], []))

    def test_listed_but_not_found_is_reported_unless_the_file_explains_it(self):
        self.assertEqual(self.names(world(), ["Standseilbahn Alp"]), ([], ["Standseilbahn Alp"]))
        self.assertEqual(self.names(world(), ["Standseilbahn Alp"], explained=["Standseilbahn Alp"]), ([], []))
        # an explanation written while the funicular was missing does not keep it out
        self.assertEqual(self.names(world(({"name": "Alp"}, UP)), ["Standseilbahn Alp"], explained=["Standseilbahn Alp"]), (["Alp"], []))

    def test_one_the_config_already_draws_is_not_built_twice(self):
        w = world(({"name": "Metro Alpin"}, UP))
        self.assertEqual(self.names(w, ["Metro Alpin"], extra=[("Metro Alpin", [UP[0], UP[-1]])]), ([], []))
        # Les Arcs lists "Funiculaire"; the config draws it in two sections under other names
        halves = [("Express: lower", UP[:2]), ("Express: upper", UP[1:])]
        self.assertEqual(self.names(w, ["Funiculaire"], extra=halves), ([], []))

    def test_a_gondola_with_such_a_name_is_no_funicular(self):
        w = world(lifts=(("Funicamp", [(0, 0), (1000, 0)]),))
        self.assertEqual(self.names(w, ["TC Funicamp"]), ([], []))

    def test_far_away_or_closed_tracks_do_not_count(self):
        far = [(9000, 0), (9900, 0)]
        self.assertEqual(self.names(world(({"name": "Metro Alpin"}, far)), ["Metro Alpin"]), ([], []))
        self.assertEqual(self.names(world(({"name": "Funi", "disused": "yes"}, UP)), ["Funi"]), ([], ["Funi"]))

    def test_the_line_runs_from_end_to_end_with_its_tunnels_and_one_side_of_the_passing_loop(self):
        a, b, c, d, e = (0, 50), (300, 50), (500, 50), (900, 50), (400, 70)
        w = world(({"name": "Metro Alpin"}, [a, b]), ({"tunnel": "yes"}, [b, c]), ({}, [b, e, c]), ({"name": "Metro Alpin", "tunnel": "yes"}, [c, d]))
        got, _ = r.find(*w, ["Metro Alpin"])
        ids = [str(p) for p in (a, b, c, d)]
        self.assertIn(got[0]["ids"], (ids, ids[::-1]))
        self.assertEqual(got[0]["tunnels"], {frozenset((str(b), str(c))), frozenset((str(c), str(d)))})


@unittest.skipUnless(small.build_data, "numpy, rasterio, shapely and pyproj are needed")
class Build(small.Invented):
    """The whole build on a made-up resort: a funicular beside the chair, half of it underground, and a village shuttle."""
    RID = "zz-rail-lifts-test"

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        p = f"{cls.tmp.name}/map.osm"
        with open(p) as f:
            s = f.read()
        k, add = 1000, ""
        for wid, name, tunnel, pts in ((21, "Metro Alpin", False, [(1450, 40), (700, 40)]), (22, "Metro Alpin", True, [(700, 40), (50, 40)]),
                                       (23, "Village Shuttle", False, [(0, -300), (300, -300)])):
            refs = ""
            for x, y in pts:
                k += 0 if (wid, x) == (22, 700) else 1
                lon, lat = cls.at(x, y)
                add += "" if (wid, x) == (22, 700) else f'<node id="{k}" lon="{lon}" lat="{lat}"/>'
                refs += f'<nd ref="{k}"/>'
            add += f'<way id="{wid}">{refs}<tag k="railway" v="funicular"/><tag k="name" v="{name}"/>{"<tag k=%s v=%s/>" % (chr(34) + "tunnel" + chr(34), chr(34) + "yes" + chr(34)) if tunnel else ""}</way>'
        with open(p, "w") as f:
            f.write(s.replace("</osm>", add + "</osm>"))

    def made(self, lifts, **cfg):
        p = os.path.join(HERE, "official", f"{self.RID}.json")
        with open(p, "w") as f:
            json.dump({"source": "test", "runs": {}, "lifts": lifts}, f)
        self.addCleanup(lambda: os.path.exists(p) and os.remove(p))
        return self.build(id=self.RID, **cfg)

    def test_listed_is_built_uphill_only_with_its_tunnel(self):
        R, said = self.made(["Long Chair", "Metro Alpin"])
        self.assertEqual([l["name"] for l in R["lifts"]], ["Long Chair", "Metro Alpin"])
        m = R["lifts"][1]
        self.assertEqual((m["kind"], m["both"], m["len"], m["tunnel"]), ("funicular", False, 1400, [[0.0, 650.0]]))
        self.assertLess(m["bot"], m["top"])
        self.assertRegex(said, "funicular.*Metro Alpin")

    def test_not_listed_is_left_out(self):
        self.assertEqual([l["name"] for l in self.made(["Long Chair"])[0]["lifts"]], ["Long Chair"])

    def test_with_a_config_entry_it_is_there_once(self):
        x = [{"name": "Metro Alpin", "kind": "funicular", "rail": True, "pts": [self.at(50, 40), self.at(1450, 40)]}]
        R, _ = self.made(["Long Chair", "Metro Alpin"], extra_lifts=x)
        self.assertEqual([l["name"] for l in R["lifts"]], ["Long Chair", "Metro Alpin"])

    def test_carries_people_down_where_the_config_says_the_resort_says_so(self):
        R, _ = self.made(["Metro Alpin"], two_way_lifts=["Metro Alpin"])
        self.assertTrue(R["lifts"][1]["both"])

    def test_listed_but_not_mapped_is_said(self):
        self.assertTrue(re.search("not found.*Standseilbahn Alp", self.made(["Standseilbahn Alp"])[1]))


if __name__ == "__main__":
    unittest.main()
