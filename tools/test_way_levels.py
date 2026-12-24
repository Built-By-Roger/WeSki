"""#650: "way_levels" in a ratings file keeps a harder level under the resort's colour, at a rebuild and in
tools/correct_live.py. python3 -m unittest discover -s tools -p 'test_*.py'"""
import json, os, shutil, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import correct_live as cl  # noqa: E402
import official_ratings as o  # noqa: E402

RID = "zz-way-levels-test"


def put(path, data):
    with open(path, "w") as f:
        f.write(data if isinstance(data, str) else json.dumps(data))
NOTE = "tree runs the resort draws black; OpenStreetMap and the resort's page say expert"


def colour_list(**more):
    return {"source": "resort map", "fetched": "2026-12-23", "scheme": "colour",
            "runs": {"Tree Run": 3, "Groomed Black": 3}, **more}


class WayLevel(unittest.TestCase):
    def test_only_ever_raises(self):
        off = {"way_levels": {"7": 3}}
        T = {"osm": 7, "d": 2, "bb": True}
        self.assertTrue(o.way_level(T, off))
        self.assertEqual(T, {"osm": 7, "d": 3})
        T = {"osm": 7, "d": 3}
        self.assertFalse(o.way_level(T, {"way_levels": {"7": 1}}))
        self.assertEqual(T["d"], 3)
        self.assertFalse(o.way_level({"osm": 8, "d": 2}, off))
        self.assertFalse(o.way_level({"osm": 7, "d": 2}, None))

    def test_needs_a_note_and_real_levels(self):
        with self.assertRaises(SystemExit):
            o.check_scheme(RID, colour_list(way_levels={"7": 3}), "jp")
        with self.assertRaises(SystemExit):
            o.check_scheme(RID, colour_list(way_levels={"7": 5}, way_levels_note=NOTE), "jp")
        o.check_scheme(RID, colour_list(way_levels={"7": 3}, way_levels_note=NOTE), "jp")


class CorrectLive(unittest.TestCase):
    def live(self):
        return {"id": RID, "tz": "Asia/Tokyo", "scheme": "jp", "sources": {}, "areas": [],
                "trails": [{"id": 0, "name": "Tree Run", "d": 3, "c": 3, "osm": 1},
                           {"id": 1, "name": "Groomed Black", "d": 2, "c": 3, "osm": 2}],
                "graph": {"nodes": [[0, 0, 0]], "edges": []}}

    def test_the_kept_level_is_checked_not_refused(self):
        R = self.live()
        changes, refused = cl.correct(R, colour_list(way_levels={"1": 3}, way_levels_note=NOTE), {"scheme": "jp"})
        self.assertEqual(refused, [])
        self.assertEqual([(t["d"], t["c"], t.get("ok")) for t in R["trails"]], [(3, 3, True), (2, 3, True)])

    def test_without_it_the_list_would_lower_it_and_is_refused(self):
        R = self.live()
        _, refused = cl.correct(R, colour_list(), {"scheme": "jp"})
        self.assertEqual([r["osm"] for r in refused], [1])


    def test_a_way_that_is_no_longer_on_the_map_stops_it(self):
        with self.assertRaisesRegex(SystemExit, "way_levels.*99"):
            cl.correct(self.live(), colour_list(way_levels={"1": 3, "99": 3}, way_levels_note=NOTE), {"scheme": "jp"})


class Rebuild(unittest.TestCase):
    """build_zones.py on a made-up colour map: the list's black would give level 2, way_levels keeps 3."""
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.offp = os.path.join(HERE, "official", f"{RID}.json")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)
        if os.path.exists(self.offp):
            os.remove(self.offp)

    def build(self, off, fails=False):
        out = os.path.join(self.tmp, "data")
        os.makedirs(out, exist_ok=True)
        run = lambda i, name, x: {"id": i, "osm": i + 1, "name": name, "d": 1, "glade": i == 0, "len": 300,
                                  "top": 900, "bot": 600, "pts": [x, 100, x, 400]}
        R = {"id": RID, "name": "Test", "tz": "Asia/Tokyo", "sources": {}, "summary": {"top": 900, "base": 600},
             "proj": {"lon0": 138.0, "lat0": 36.0, "cx": [0] * 10, "cy": [0] * 10},
             "grid": {"nx": 11, "ny": 11, "cell": 100},
             "trails": [run(0, "Tree Run", 100), run(1, "Groomed Black", 300)], "lifts": [], "areas": [],
             "parks": [], "pois": [], "zones": [],
             "graph": {"nodes": [[100, 100, 900], [100, 400, 600], [300, 100, 900], [300, 400, 600]],
                       "edges": [{"a": 0, "b": 1, "k": "p", "r": 0}, {"a": 2, "b": 3, "k": "p", "r": 1}]}}
        put(os.path.join(out, "resort.json"), R)
        osm = os.path.join(self.tmp, "x.osm")
        put(osm, '<osm version="0.6">'
                             '<way id="1"><tag k="piste:type" v="downhill"/><tag k="piste:difficulty" v="expert"/></way>'
                             '<way id="2"><tag k="piste:type" v="downhill"/><tag k="piste:difficulty" v="advanced"/></way>'
                             '</osm>')
        cfg = os.path.join(self.tmp, "cfg.json")
        put(cfg, {"id": RID, "scheme": "jp"})
        if off is not None:
            put(self.offp, off)
        r = subprocess.run([sys.executable, os.path.join(HERE, "build_zones.py"), cfg, osm, out],
                           capture_output=True, text=True)
        if fails:
            self.assertNotEqual(r.returncode, 0)
            return r.stderr
        self.assertEqual(r.returncode, 0, r.stderr[-2000:])
        with open(os.path.join(out, "resort.json")) as f:
            return [(t["d"], t.get("c"), t.get("ok")) for t in json.load(f)["trails"]]

    def test_a_rebuild_keeps_the_harder_level_and_the_resorts_colour(self):
        self.assertEqual(self.build(colour_list(way_levels={"1": 3}, way_levels_note=NOTE)),
                         [(3, 3, True), (2, 3, True)])

    def test_a_way_that_is_no_longer_on_the_map_stops_the_build(self):
        said = self.build(colour_list(way_levels={"1": 3, "99": 3}, way_levels_note=NOTE), fails=True)
        self.assertRegex(said, "way_levels.*99")

    def test_an_expert_run_no_list_rates_is_black_with_the_hardest_level(self):
        """#651: OpenStreetMap's "expert" alone, in Japan: drawn black like "advanced", but warned about above black."""
        self.assertEqual(self.build(None), [(3, 3, None), (2, 3, None)])

    def test_without_it_the_list_lowers_the_tree_run(self):
        self.assertEqual(self.build(colour_list()), [(2, 3, True), (2, 3, True)])


if __name__ == "__main__":
    unittest.main()
