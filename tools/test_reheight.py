"""Tests for tools/reheight.py: better heights under a built map, without touching what the resort says."""
import gzip
import json
import os
import struct
import subprocess
import sys
import tempfile
import unittest

import numpy as np
import rasterio
from rasterio.transform import from_origin

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fetch_dem
import reheight

PROJ = {"lon0": 10, "lat0": 47, "xm": 0, "ym": 0, "clon": [0, 1e-5] + [0] * 8, "clat": [0, 0, 1e-5] + [0] * 7}


def run(top_z, bot_z, length=1000, **more):
    """A run from the west edge to the east one, with the old ends given."""
    return {"osm": 1, "name": "Run", "d": 0, "len": length, "top": top_z, "bot": bot_z, "pts": [0, 100, 990, 100], **more}


def world(trails, scheme="eu", nodes=(), edges=()):
    return {"grid": {"nx": 101, "ny": 21, "cell": 10, "zmin": 0}, "proj": PROJ, "scheme": scheme, "summary": {"top": 1000, "base": 900, "trails": 1, "lifts": 1}, "trails": trails,
            "lifts": [{"osm": 2, "name": "Lift", "kind": "chair", "top": 1000, "bot": 900, "pts": [1000, 100, 0, 100]}],
            "graph": {"nodes": [list(n) for n in nodes], "edges": list(edges)}}


def ramp(west, east):
    return np.tile(np.linspace(west, east, 101), (21, 1))


class Levels(unittest.TestCase):
    def level(self, T, H, scheme="eu"):
        look = reheight.reheight(world([T], scheme), H)
        return T["d"], [x for x in look if "level" in x or "raised" in x]

    def test_ratings_from_the_resort_the_owner_and_the_map_data_stay(self):
        for mark in ({"ok": True}, {"own": True}, {}):
            T = run(1000, 990, c=1, **mark)
            self.assertEqual(self.level(T, ramp(1000, 500)), (0, []))
            self.assertEqual((T["c"], T["top"]), (1, 1000))

    def test_a_guess_gets_harder_with_the_slope_and_never_easier(self):
        T = run(1000, 990, u=True, c=1)
        d, look = self.level(T, ramp(1000, 500))
        self.assertEqual((d, T["c"]), (3, 4))
        self.assertIn("harder now: 0 -> 3", look[0])
        T = run(1000, 500, u=True, d=3, c=4)
        d, look = self.level(T, ramp(1000, 990))
        self.assertEqual((d, T["c"]), (3, 4))
        self.assertIn("would be easier, kept: 3", look[0])

    def test_a_guess_that_came_from_another_piece_of_the_run_stays(self):
        self.assertEqual(self.level(run(1000, 990, u=True, d=2, c=3), ramp(1000, 500)), (2, []))

    def test_the_north_american_steepness_check_still_raises(self):
        T = run(1000, 990)
        d, look = self.level(T, ramp(1000, 300), "us")
        self.assertEqual((d, T["raised"]), (1, 35))
        self.assertEqual(len(look), 1)
        self.assertEqual(self.level(run(1000, 990, ok=True), ramp(1000, 300), "us"), (0, []))


class Measures(unittest.TestCase):
    def test_ends_nodes_and_summary_come_from_the_new_heights(self):
        R = world([run(1000, 900, ok=True)], nodes=[[0, 100, 5], [500, 100, 5]])
        self.assertEqual(reheight.reheight(R, ramp(1200, 1000)), [])
        self.assertEqual([n[2] for n in R["graph"]["nodes"]], [1200, 1100])
        self.assertEqual((R["trails"][0]["top"], R["trails"][0]["bot"]), (1200, 1002))
        self.assertEqual({k: R["summary"][k] for k in ("top", "base", "trails")}, {"top": 1200, "base": 1000, "trails": 1})
        self.assertEqual(R["summary"]["summit"], [47.001, 10.0])

    def test_what_now_runs_the_wrong_way_is_listed_not_turned(self):
        R = world([run(1000, 900, ok=True)], nodes=[[0, 100, 10], [500, 100, 0]], edges=[{"k": "c", "a": 0, "b": 1}])
        pts = list(R["trails"][0]["pts"])
        look = "\n".join(reheight.reheight(R, ramp(900, 1000)))
        for said in ("run climbs now", "lift goes down now", "join climbs now: 0 to 1, 50 m up"):
            self.assertIn(said, look)
        self.assertEqual(R["trails"][0]["pts"], pts)


class Pictures(unittest.TestCase):
    def test_the_shape_holds_what_the_grid_leaves_out(self):
        H = ramp(0, 100)
        x = (np.arange(200) + 0.5) * 5
        fine = np.tile(x * 0.1 + 10 * np.sin(x / 8), (40, 1))
        east, north = reheight.shape_of(fine, H, 10, 5)
        got = (east[20, 1:-1] - 128.0) * reheight.SHAPE_STEP
        want = np.gradient(10 * np.sin(x / 8), 5)[1:-1]
        self.assertLess(np.abs(got - want).max(), reheight.SHAPE_STEP)
        self.assertTrue((north == 128).all())
        fine[:] = np.nan
        self.assertTrue(all((a == 128).all() for a in reheight.shape_of(fine, H, 10, 5)))

    def test_new_heights_fade_in(self):
        have = np.ones((20, 40), bool)
        have[:, :10] = False
        w = reheight.cover_weight(have, 4)
        self.assertEqual(w[10, 8:16].tolist(), [0, 0, 0.25, 0.5, 0.75, 1, 1, 1])
        self.assertEqual(w[0, 39], 1)          # the map's own edge is no gap


class Whole(unittest.TestCase):
    """The command on a small map in UTM 32N, with heights for its west half in one file and all of it in another."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.map = f"{self.tmp.name}/map"
        os.mkdir(self.map)
        from pyproj import Transformer
        tf = Transformer.from_crs("EPSG:32632", "EPSG:4326", always_xy=True)
        self.x0, self.y0, lonlat = 600000, 5200000, lambda x, y: tf.transform(600000 + x, 5200000 + y)
        lon0, lat0 = lonlat(0, 0)
        dx, dy = lonlat(1, 0), lonlat(0, 1)
        P = {"lon0": lon0, "lat0": lat0, "xm": 0, "ym": 0, "clon": [0, dx[0] - lon0, dy[0] - lon0] + [0] * 7, "clat": [0, dx[1] - lat0, dy[1] - lat0] + [0] * 7}
        R = world([run(1000, 1000, ok=True)])
        R["grid"].update(nx=101, ny=61, zmin=1000)
        R.update(proj=P, sources={"terrain": "Copernicus", "terrainRes": 30})
        graph = R.pop("graph")
        graph.update(nodes=[[100, 100, 1000]], build="b1")
        for name, v in (("resort", R), ("graph", graph)):
            with open(f"{self.map}/{name}.json", "w") as f:
                json.dump(v, f)
        np.zeros((61, 101), "<u2").tofile(f"{self.map}/terrain.bin")
        with open(f"{self.map}/canopy.z8", "wb") as f:
            f.write(b"trees")
        self.dem("half.tif", 500, 1100)
        self.dem("all.tif", 1100, 1300)

    def dem(self, name, width, z):
        with rasterio.open(f"{self.tmp.name}/{name}", "w", driver="GTiff", width=width // 5 + 20, height=180, count=1, dtype="float32", crs="EPSG:32632",
                           transform=from_origin(self.x0 - 100, self.y0 + 750, 5, 5), nodata=-9999) as d:
            d.write(np.full((180, width // 5 + 20), z, "float32"), 1)

    def cmd(self, out, *dems):
        return subprocess.run([sys.executable, f"{HERE}/reheight.py", self.map, out, *[f"{self.tmp.name}/{d}" for d in dems], "--source", "Laser", "--res", "5"],
                              capture_output=True, text=True)

    def read(self, out):
        with open(f"{out}/resort.json") as f:
            R = json.load(f)
        return R, np.fromfile(f"{out}/terrain.bin", "<u2").reshape(61, 101) / 10 + R["grid"]["zmin"]

    def test_the_first_file_wins_and_the_next_fills_its_gaps(self):
        out = f"{self.tmp.name}/new"
        r = self.cmd(out, "half.tif", "all.tif")
        self.assertEqual(r.returncode, 0, r.stderr)
        R, H = self.read(out)
        self.assertEqual((H[30, 5], H[30, 95]), (1100, 1300))
        self.assertEqual((R["sources"]["terrain"], R["sources"]["terrainRes"], R["shape"]), ("Laser (5 m)", 5, 1))
        self.assertNotIn("graph", R)
        with open(f"{out}/graph.json") as f:
            self.assertEqual(json.load(f), {"nodes": [[100, 100, 1100]], "edges": [], "build": "b1"})
        with open(f"{out}/canopy.z8", "rb") as f:
            self.assertEqual(f.read(), b"trees")
        with gzip.open(f"{out}/shape.z8") as f:
            b = f.read()
        nx, ny, px = struct.unpack("<IIf", b[4:16])
        self.assertEqual((b[:4], nx, ny, px, len(b)), (b"SWF1", 125, 75, 8, 16 + 2 * 125 * 75))

    def test_ground_without_new_heights_keeps_the_old_and_the_coarse_note(self):
        out = f"{self.tmp.name}/new"
        self.assertEqual(self.cmd(out, "half.tif").returncode, 0)
        R, H = self.read(out)
        self.assertEqual((H[30, 5], H[30, 95], R["sources"]["terrainRes"]), (1100, 1000, 30))
        self.assertRegex(R["sources"]["terrain"], r"^Laser \(5 m, 5\d% of the map\); Copernicus$")
        self.assertLess(np.abs(np.diff(H[30])).max(), 20)       # no step of 100 m where they meet

    def test_the_old_map_is_never_overwritten(self):
        r = self.cmd(self.map, "all.tif")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("write to a new folder", r.stderr)


class Sources(unittest.TestCase):
    def test_bev_tiles_cover_the_box(self):
        names = [u.rsplit("RES50000m", 1)[1] for u in fetch_dem.bev_tiles(12.55, 47.30, 12.75, 47.45)]
        self.assertEqual(names, ["N2650000E4500000.tif", "N2700000E4500000.tif"])      # as in tools/resorts/saalbach.json

    def test_bev_is_not_read_without_its_permission(self):
        env = {k: v for k, v in os.environ.items() if k not in ("BEV_OK", "WESKI_OFFLINE")}
        r = subprocess.run([sys.executable, f"{HERE}/fetch_dem.py", "austria", "/dev/null", "10", "47", "10.1", "47.1"], env=env, capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("Ask BEV first", r.stderr)

    def test_a_box_is_put_together_from_pieces_the_right_way_up(self):
        from rasterio.io import MemoryFile
        asked = []

        def answer(url):
            x0, y0, x1, y1, w, h = map(float, url.split(","))
            asked.append(url)
            w, h = int(w), int(h)
            north = y1 - (np.arange(h) + 0.5) * (y1 - y0) / h
            a = np.repeat((north - 6700000)[:, None], w, 1).astype("float32")
            a[:, 0] = 0
            with MemoryFile() as m:
                with m.open(driver="GTiff", width=w, height=h, count=1, dtype="float32", crs="EPSG:25833", transform=from_origin(x0, y1, 2, 2)) as d:
                    d.write(a, 1)
                return m.read()
        out, real = f"{tempfile.mkdtemp()}/a.tif", fetch_dem.get
        fetch_dem.get = answer
        try:
            fetch_dem.windows(out, 8.50, 60.84, 8.51, 60.85, 25833, "{},{},{},{},{},{}", chunk=300, empty=0)
        finally:
            fetch_dem.get = real
        self.assertGreater(len(asked), 1)
        with rasterio.open(out) as s:
            a = s.read(1)
            for row in (0, a.shape[0] // 2, a.shape[0] - 1):
                self.assertAlmostEqual(a[row, 50], s.xy(row, 50)[1] - 6700000, delta=0.5)
            self.assertEqual(a[5, 0], s.nodata)


if __name__ == "__main__":
    unittest.main()
