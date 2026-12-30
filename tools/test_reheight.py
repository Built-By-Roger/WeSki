"""Tests for tools/reheight.py: better heights under a built map, without touching what the resort says."""
import gzip
import json
import os
import struct
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

import numpy as np
import shapely.ops  # noqa: F401  (loaded before the stand-ins below, which take back what is loaded under them)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    import pyproj  # noqa: F401
    import rasterio
    from rasterio.transform import from_origin
    import fetch_dem
    import reheight
except ImportError:      # as in Checks: only what reads or writes a GeoTIFF is skipped
    rasterio = None
    with mock.patch.dict(sys.modules, {m: mock.MagicMock() for m in (
            "rasterio", "rasterio.enums", "rasterio.io", "rasterio.merge", "rasterio.transform", "rasterio.vrt", "rasterio.warp", "pyproj")}):
        import fetch_dem
        import reheight
import pipeline
NEEDS = "rasterio and pyproj are needed"

PROJ = {"lon0": 10, "lat0": 47, "xm": 0, "ym": 0, "clon": [0, 1e-5] + [0] * 8, "clat": [0, 0, 1e-5] + [0] * 7}


def run(top_z, bot_z, length=1000, **more):
    """A run from the west edge to the east one, with the old ends given."""
    return {"osm": 1, "name": "Run", "d": 0, "len": length, "top": top_z, "bot": bot_z, "pts": [0, 100, 990, 100], **more}


def world(trails, scheme="eu", nodes=(), edges=()):
    return {"grid": {"nx": 101, "ny": 21, "cell": 10, "zmin": 0}, "proj": PROJ, "scheme": scheme, "summary": {"top": 1000, "base": 900, "trails": 1, "lifts": 1}, "trails": trails,
            "lifts": [{"osm": 2, "name": "Lift", "kind": "chair", "top": 1000, "bot": 900, "pts": [1000, 100, 0, 100]}],
            "graph": {"nodes": [list(n) for n in nodes], "edges": list(edges)}}


def join(a, b, pts, bi=False):
    """A ski join as a built map has it (Hemsedal's edge 629 to 4)."""
    return {"a": a, "b": b, "k": "x", "r": -1, "len": abs(pts[2] - pts[0]), "bi": bi, "pts": pts}


def ramp(west, east):
    return np.tile(np.linspace(west, east, 101), (21, 1))


class Levels(unittest.TestCase):
    def level(self, T, H, scheme="eu"):
        look = reheight.reheight(world([T], scheme), H, ramp(1000, 990))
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
        self.assertIn("guessed level harder now: 0 -> 3", look[0])
        T = run(1000, 500, u=True, d=3, c=4)
        d, look = self.level(T, ramp(1000, 990))
        self.assertEqual((d, T["c"]), (3, 4))
        self.assertIn("would be easier, kept: 3", look[0])

    def test_a_guess_that_came_from_another_piece_of_the_run_gets_harder_too(self):
        T = run(1000, 990, u=True, d=2, c=3)
        self.assertEqual((self.level(T, ramp(1000, 500))[0], T["c"]), (3, 4))
        self.assertEqual(self.level(run(1000, 990, u=True, d=2, c=3), ramp(1000, 800)), (2, []))

    def test_a_guess_already_raised_by_steepness_follows_the_slope(self):
        T = run(1000, 870, u=True, d=1, raised=30)               # 13% before, 50% now
        d, look = self.level(T, ramp(1000, 500), "us")
        self.assertEqual((d, "raised" in T), (3, False))
        self.assertIn("harder now: 1 -> 3", look[0])
        T = run(1000, 870, u=True, d=1, raised=30)               # as steep as its raised level by now: nothing to list
        self.assertEqual(self.level(T, ramp(1000, 800), "us"), (1, []))
        T = run(1000, 870, d=1, raised=30)                       # rated by OpenStreetMap and flatter now: stays raised
        d, look = self.level(T, ramp(1000, 990), "us")
        self.assertEqual((d, T["raised"]), (1, 30))
        self.assertIn("would be easier, kept: 1", look[0])

    def test_the_north_american_steepness_check_still_raises(self):
        T = run(1000, 990)
        d, look = self.level(T, ramp(1000, 300), "us")
        self.assertEqual((d, T["raised"]), (1, 35))
        self.assertEqual(len(look), 1)
        self.assertEqual(self.level(run(1000, 990, ok=True), ramp(1000, 300), "us"), (0, []))


class Measures(unittest.TestCase):
    def test_ends_nodes_and_summary_come_from_the_new_heights(self):
        R = world([run(1000, 900, ok=True)], nodes=[[0, 100, 5], [500, 100, 5]])
        self.assertEqual(reheight.reheight(R, ramp(1200, 1000), ramp(1000, 900)), [])
        self.assertEqual([n[2] for n in R["graph"]["nodes"]], [1200, 1100])
        self.assertEqual((R["trails"][0]["top"], R["trails"][0]["bot"]), (1200, 1002))
        self.assertEqual({k: R["summary"][k] for k in ("top", "base", "trails")}, {"top": 1200, "base": 1000, "trails": 1})
        self.assertEqual(R["summary"]["summit"], [47.001, 10.0])

    def test_what_now_runs_the_wrong_way_is_listed_not_turned(self):
        R = world([run(1000, 900, ok=True)], nodes=[[0, 100, 10], [500, 100, 0]], edges=[join(0, 1, [0, 100, 500, 100])])
        pts = list(R["trails"][0]["pts"])
        look = "\n".join(reheight.reheight(R, ramp(900, 1000), ramp(1000, 900)))
        for said in ("run climbs now", "lift goes down now", "50 m up over 500 m, directions never use it"):
            self.assertIn(said, look)
        self.assertEqual(R["trails"][0]["pts"], pts)

    def joins(self, H, *edges):
        R = self.R = world([run(1000, 900, ok=True)], nodes=[[0, 100, 1000], [500, 100, 950]], edges=edges)
        return [x for x in reheight.reheight(R, H, ramp(1000, 900)) if "join" in x]

    def test_the_map_is_marked_until_each_is_settled(self):
        E, P = join(0, 1, [0, 100, 500, 100]), {"a": 0, "b": 1, "k": "p", "r": 0, "len": 500, "bi": False, "pts": [0, 100, 500, 100]}
        self.joins(ramp(1000, 1040), E, P)
        want = [{"a": 0, "b": 1, "up": 20, "len": 500, "from": ["trail:#1", "trail:Run", "47.001,10.0"], "to": ["trail:#1", "trail:Run", "47.001,10.005"]}]
        self.assertEqual(self.R["climbing"], want)
        reheight.reheight(self.R, ramp(1000, 1040), ramp(1000, 1040))           # done again on the same heights: still marked
        self.assertEqual(self.R["climbing"], want)
        reheight.reheight(self.R, ramp(1000, 900), ramp(1000, 1040))
        self.assertNotIn("climbing", self.R)

    def test_joins_that_climb_are_listed_with_what_directions_do(self):
        E = join(0, 1, [0, 100, 500, 100])
        self.assertEqual(self.joins(ramp(1000, 1008), E), ["join climbs now: 47.001,10.0 -> 47.001,10.005, 4 m up over 500 m, directions still ski it"])
        self.assertEqual(self.joins(ramp(1000, 1040), E), ["join climbs now: 47.001,10.0 -> 47.001,10.005, 20 m up over 500 m, directions walk it"])
        self.assertEqual(self.joins(ramp(1000, 950), E), [])
        self.assertEqual(self.joins(ramp(1000, 1100), {**E, "k": "w"}), [])       # a walk may climb
        self.assertEqual(self.joins(ramp(1000, 1100), {**E, "bi": True}), [])     # skied both ways: one way is down
        hump = ramp(1000, 900)
        hump[:, 20:30] += 60                                                      # its ends still go down
        self.assertIn("directions never use it", self.joins(hump, E)[0])


class Directions(unittest.TestCase):
    def folder(self, R, graph=None):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        for name, v in (("resort", R), ("graph", graph)):
            if v is not None:
                with open(f"{d.name}/{name}.json", "w") as f:
                    json.dump(v, f)
        return d.name

    def test_a_map_without_directions_is_refused(self):
        for R, graph in (({}, None), ({}, {}), ({"graph": {}}, None), ({}, {"error": "locked"})):
            with self.assertRaisesRegex(SystemExit, "has no directions"):
                reheight.with_directions(self.folder(R, graph))

    def test_directions_beside_the_map_go_inside_it(self):
        G = {"nodes": [[1, 2, 3]], "edges": []}
        self.assertEqual(reheight.with_directions(self.folder({"id": "a", "build": "b1"}, {**G, "build": "b1"})), {"id": "a", "graph": G})
        self.assertEqual(reheight.with_directions(self.folder({"graph": G})), {"graph": G})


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


@unittest.skipUnless(rasterio, NEEDS)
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
        self.assertEqual(R["graph"], {"nodes": [[100, 100, 1100]], "edges": []})      # inside, where push looks for it
        self.assertFalse(os.path.exists(f"{out}/graph.json"))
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

    def test_heights_that_are_coarse_in_places_keep_the_coarse_note(self):
        with rasterio.open(f"{self.tmp.name}/all.tif", "r+") as f:
            f.update_tags(res=30)
        out = f"{self.tmp.name}/new"
        self.assertEqual(self.cmd(out, "all.tif").returncode, 0)
        self.assertEqual(self.read(out)[0]["sources"], {"terrain": "Laser (30 m)", "terrainRes": 30})

    def test_the_old_map_is_never_overwritten(self):
        r = self.cmd(self.map, "all.tif")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("write to a new folder", r.stderr)


class Sources(unittest.TestCase):
    def terrarium(self, sources):
        """What fetch_dem.py terrarium prints for one tile that names these sources."""
        import contextlib
        import io
        from PIL import Image
        png = io.BytesIO()
        Image.new("RGB", (256, 256), (132, 0, 0)).save(png, "PNG")

        def answer(url, said):
            said["x-amz-meta-x-imagery-sources"] = sources
            return png.getvalue()
        said = io.StringIO()
        with mock.patch.object(fetch_dem, "get", answer), tempfile.TemporaryDirectory() as d, contextlib.redirect_stdout(said):
            fetch_dem.terrarium(f"{d}/a.tif", 12.601, 47.301, 12.602, 47.302)
            with rasterio.open(f"{d}/a.tif") as f:
                print("tag", f.tags()["res"])
        return said.getvalue()

    @unittest.skipUnless(rasterio, NEEDS)
    def test_terrain_tiles_say_how_fine_they_are(self):
        for sources, res in (("austria/ogd-10m-at.tif", 10), ("austria/ogd-10m-at.tif, eudem/eudem_dem_5deg_n45e010.tif", 30), ("eudem/a.tif", 30)):
            said = self.terrarium(sources)
            self.assertIn(f"share {res}m 100.0\n", said)
            self.assertIn(f"tag {res}\n", said)

    def test_a_rebuild_on_terrain_tiles_credits_who_made_them(self):
        self.assertEqual([fetch_dem.tile_res(s) for s in ("kartverket/a.tif", "nzlinz/a.tif, nzlinz/b.tif", "srtm/a.tif", "", "austria/a.tif, eudem/b.tif")],
                         ["10m", "10m", "30m", "30m", "30m"])
        cfg = {"auto": True, "dem": {"source": "terrarium"}, "country": "Austria"}
        with tempfile.TemporaryDirectory() as root:
            os.makedirs(f"{root}/tools/resorts")
            with open(f"{root}/tools/resorts/x.json", "w") as f:
                json.dump(cfg, f)
            with mock.patch.object(pipeline, "ROOT", root), mock.patch.object(pipeline, "run", lambda *a: "share 10m 100.0\n"):
                pipeline.terrain("x", cfg, [12, 47, 13, 48], f"{root}/a.tif", {"terrain": True}, None)
        self.assertEqual(cfg["terrain_res"], 10)
        for who in ("geoland.at", "Kartverket", "LINZ", "10 m national model 100%"):
            self.assertIn(who, cfg["terrain_source"])

    @unittest.skipUnless(rasterio, NEEDS)
    def test_bev_tiles_cover_the_box(self):
        names = [u.rsplit("RES50000m", 1)[1] for u in fetch_dem.bev_tiles(12.55, 47.30, 12.75, 47.45)]
        self.assertEqual(names, ["N2650000E4500000.tif", "N2700000E4500000.tif"])      # as in tools/resorts/saalbach.json

    def test_bev_is_not_read_without_its_permission(self):
        env = {k: v for k, v in os.environ.items() if k != "BEV_OK"}
        box = [12.6, 47.3, 12.7, 47.4]
        with mock.patch.dict(os.environ, env, clear=True), mock.patch.object(fetch_dem.web, "open") as asked, \
                mock.patch.object(fetch_dem.rasterio, "open") as opened:
            for rid in ("saalbach", "skiwelt"):
                with open(f"{HERE}/resorts/{rid}.json") as f:
                    d = json.load(f)["dem"]
                with self.assertRaisesRegex(SystemExit, "Ask BEV first"):
                    fetch_dem.cog("/dev/null", *box, d["epsg"], d["urls"])
                with self.assertRaisesRegex(SystemExit, "Ask BEV first"):
                    fetch_dem.get(d["urls"][0])
                with self.assertRaisesRegex(SystemExit, "Ask BEV first"):
                    fetch_dem.get(d["urls"][0].replace("gv.at/", "gv.at./"))
            with mock.patch.object(fetch_dem, "bev_tiles", return_value=[d["urls"][0]]), self.assertRaisesRegex(SystemExit, "Ask BEV first"):
                fetch_dem.austria("/dev/null", *box)
            asked.assert_not_called()
            opened.assert_not_called()

    def test_bev_is_not_reached_through_a_redirect(self):
        import http.server
        import threading

        class Away(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(302)
                self.send_header("Location", "https://data.bev.gv.at/download/a.tif")
                self.end_headers()

            def log_message(self, *a):
                pass
        s = http.server.HTTPServer(("127.0.0.1", 0), Away)
        threading.Thread(target=s.serve_forever, daemon=True).start()
        self.addCleanup(s.server_close), self.addCleanup(s.shutdown)
        url = f"http://127.0.0.1:{s.server_port}/a.tif"
        env = {k: v for k, v in os.environ.items() if k != "BEV_OK"}
        with mock.patch.dict(os.environ, env, clear=True), mock.patch("socket.getaddrinfo", side_effect=lambda h, p, *a, **k: [(2, 1, 6, "", (h, p))] if h == "127.0.0.1" else self.fail(f"asked {h}")):
            for ask in (fetch_dem.get, fetch_dem.final):
                with self.assertRaisesRegex(SystemExit, "Ask BEV first"):
                    ask(url)

    @unittest.skipUnless(rasterio, NEEDS)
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
