"""Tests for tools/pipeline.py --offline: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, subprocess, sys, tempfile, unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pipeline  # noqa: E402

PROJ = {"xm": 0, "ym": 0, "lon0": 10, "lat0": 45}
GRID = {"nx": 10, "ny": 10, "cell": 14.0, "zmin": 0, "zmax": 100}


def built():
    return {"proj": dict(PROJ), "grid": dict(GRID),
            "surround": {"nx": 5, "ny": 5, "cell": 140.0, "x0": -700.0, "y0": -700.0, "zmin": 3},
            "sources": {"osm": "old", "surround": "Terrarium", "landcover": "ESA WorldCover"},
            "lifts": [{"osm": 7, "name": "Summit Chair", "seats": 6, "cap": 2400, "bubble": True, "detach": True}],
            "buildings": [{"pts": [0, 0, 10, 0, 10, 10, 0, 10], "roofShape": "gabled", "levels": 2, "st": "lodge"},
                          {"pts": [100, 100, 110, 100, 110, 110], "st": "hut"}]}


def rebuilt():
    return {"proj": dict(PROJ), "grid": {**GRID, "zmax": 101}, "sources": {"osm": "new"},
            "lifts": [{"osm": 7, "name": "Summit Chair", "seats": 4}, {"osm": 8, "name": "New Lift", "seats": 2}],
            "buildings": [{"pts": [0.5, 0, 10.5, 0, 10.5, 10, 0.5, 10]}, {"pts": [300, 300, 310, 300, 310, 310]}]}


class CarryOffline(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        for f in ("surround.bin", "canopy.z8", "landcover.z8"):
            open(f"{self.dir}/{f}", "wb").close()

    def test_keeps_surround_and_details(self):
        R = pipeline.carry_offline(built(), rebuilt(), self.dir)
        self.assertEqual(R["surround"]["zmin"], 3)
        self.assertEqual(R["sources"], {"osm": "new", "surround": "Terrarium", "landcover": "ESA WorldCover"})
        self.assertEqual(R["lifts"][0], {"osm": 7, "name": "Summit Chair", "seats": 6, "cap": 2400, "bubble": True, "detach": True})
        self.assertEqual(R["lifts"][1], {"osm": 8, "name": "New Lift", "seats": 2})
        self.assertEqual(R["buildings"][0]["roofShape"], "gabled")
        self.assertEqual(R["buildings"][0]["st"], "lodge")
        self.assertNotIn("st", R["buildings"][1])     # a new building far from any old one gets no carried look

    def test_stops_when_the_frame_changed(self):
        for change in ({"grid": {**GRID, "nx": 11}}, {"proj": {**PROJ, "lon0": 10.1}}):
            with self.assertRaises(pipeline.StepFailed) as e:
                pipeline.carry_offline(built(), {**rebuilt(), **change}, self.dir)
            self.assertIn("frame changed", str(e.exception))

    def test_stops_when_a_file_is_missing(self):
        os.remove(f"{self.dir}/canopy.z8")
        with self.assertRaises(pipeline.StepFailed) as e:
            pipeline.carry_offline(built(), rebuilt(), self.dir)
        self.assertIn("canopy.z8 is missing", str(e.exception))


class Args(unittest.TestCase):
    def test_refuses_download_options(self):
        for x in ("--r2", "--fresh-osm", "--terrain"):
            with mock.patch.object(sys, "argv", ["pipeline.py", "jay-peak", "--offline", x]), self.assertRaises(SystemExit) as e:
                pipeline.args()
            self.assertIn(x, str(e.exception))

    def test_sets_the_flag_for_the_steps(self):
        with mock.patch.object(sys, "argv", ["pipeline.py", "jay-peak", "--offline"]), mock.patch.dict(os.environ, {}, clear=False):
            ids, opt = pipeline.args()
            self.assertEqual((ids, opt["offline"], os.environ.get("WESKI_OFFLINE")), (["jay-peak"], True, "1"))


class Guards(unittest.TestCase):
    def test_download_steps_refuse(self):
        # -S: without numpy, rasterio and the rest (as in CI): a step refuses before it loads them
        env = {**os.environ, "WESKI_OFFLINE": "1"}
        for f in ("dev/osmget.py", "enrich_osm.py", "fetch_names.py", "build_extras.py", "build_canopy.py", "build_landcover.py", "fetch_dem.py"):
            p = subprocess.run([sys.executable, "-S", f"{HERE}/{f}", "x"], env=env, capture_output=True, text=True, timeout=60)
            self.assertNotEqual(p.returncode, 0, f)
            self.assertIn("refused with --offline", p.stderr, f)


if __name__ == "__main__":
    unittest.main()
