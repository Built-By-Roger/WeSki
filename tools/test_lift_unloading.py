"""An invented small resort, built with the real build_data.py: getting off a lift partway (config lift_unloading, #658).
python3 -m unittest discover -s tools -p 'test_*.py' (skipped where the map libraries are not installed, as in CI)"""
import contextlib
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import numpy as np
    import rasterio
    from pyproj import Transformer
    import build_data
except ImportError:
    build_data = None

E0, N0 = 500_000, 5_000_000
CHAIR = [(0, 0), (1500, 0)]
RUNS = {11: ("Front Side", [(1500, 10), (1400, -700), (300, -700), (20, -20)]),
        12: ("Middle Run", [(750, 5), (700, 350), (300, 350), (20, 20)])}   # starts at the middle of the chair


def height(x, y):
    """An even slope up to the east."""
    return 1000 + 0.3 * x


class Invented(unittest.TestCase):
    LIFTS = {1: ("Long Chair", "chair_lift", CHAIR)}
    RUNS = RUNS

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.tmp.cleanup)
        cls.ll = Transformer.from_crs("EPSG:32632", "EPSG:4326", always_xy=True).transform
        cell, x0, y1, n = 10, -2000, 2500, 600
        xs = x0 + (np.arange(n) + 0.5) * cell
        z = np.repeat(height(xs, 0)[None, :], n, axis=0).astype("float32")
        with rasterio.open(f"{cls.tmp.name}/dem.tif", "w", driver="GTiff", width=n, height=n, count=1, dtype="float32", crs="EPSG:32632",
                           nodata=-999999, transform=rasterio.transform.from_origin(E0 + x0, N0 + y1, cell, cell)) as f:
            f.write(z, 1)
        nodes, ways, k = [], [], 0
        for wid, tags, pts in [*((w, {"aerialway": k_, "name": n}, p) for w, (n, k_, p) in cls.LIFTS.items()),
                               *((w, {"piste:type": "downhill", "piste:difficulty": "easy", "name": n}, p) for w, (n, p) in cls.RUNS.items())]:
            refs = []
            for x, y in pts:
                k += 1
                lon, lat = cls.at(x, y)
                nodes.append(f'<node id="{k}" lon="{lon}" lat="{lat}"/>')
                refs.append(f'<nd ref="{k}"/>')
            ways.append(f'<way id="{wid}">{"".join(refs)}{"".join(f"""<tag k="{a}" v="{b}"/>""" for a, b in tags.items())}</way>')
        with open(f"{cls.tmp.name}/map.osm", "w") as f:
            f.write("<osm>" + "".join(nodes + ways) + "</osm>")

    @classmethod
    def at(cls, x, y):
        return list(cls.ll(E0 + x, N0 + y))

    def build(self, **extra):
        d = self.tmp.name
        with open(f"{d}/cfg.json", "w") as f:
            json.dump({"id": "invented-hill", "name": "Invented Hill", "region": "Nowhere", "tz": "Europe/Rome", "summary": "", **extra}, f)
        with mock.patch.object(sys, "argv", ["build_data.py", f"{d}/cfg.json", f"{d}/map.osm", f"{d}/out", f"{d}/dem.tif"]), \
                mock.patch.dict(os.environ, {"WESKI_OFFLINE": "1"}), contextlib.redirect_stdout(io.StringIO()) as out:
            build_data.main()
        with open(f"{d}/out/resort.json") as f:
            return json.load(f), out.getvalue()

    def unload(self, x=750, y=0, lift="1", **extra):
        return {"lift_unloading": {lift: {"at": self.at(x, y), "why": "test", **extra}}}

    @staticmethod
    def reached(R):
        """The runs whose start a lift leads to, on lifts and ski joins alone."""
        g, name = R["graph"], lambda e: R["trails"][e["r"]]["name"]
        seen = {e["b"] for e in g["edges"] if e["k"] == "l"}
        todo = list(seen)
        while todo:
            n = todo.pop()
            for e in g["edges"]:
                if e["k"] in "xp" and e["a"] == n and e["b"] not in seen:
                    seen.add(e["b"])
                    todo.append(e["b"])
        return {name(e) for e in g["edges"] if e["k"] == "p" and e["a"] in seen}


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class SmallResort(Invented):
    def test_a_lift_leads_to_the_run_at_the_middle_station(self):
        before, _ = self.build()
        after, said = self.build(**self.unload())
        self.assertEqual(self.reached(before), {"Front Side"})
        self.assertEqual(self.reached(after), {"Front Side", "Middle Run"})
        self.assertIn("lift unloading: Long Chair 750 m along, joined to Middle Run", said)
        rides = [e for e in after["graph"]["edges"] if e["k"] == "l"]
        self.assertEqual([(e.get("f"), e.get("off"), e["bi"], round(e["len"], -1)) for e in rides], [(None, None, False, 1500), (0.5, True, False, 750)])
        self.assertEqual(rides[0]["a"], rides[1]["a"])

    def test_a_map_without_the_key_has_no_trace_of_it(self):
        R, said = self.build()
        self.assertFalse([e for e in R["graph"]["edges"] if "off" in e or "f" in e])
        self.assertNotIn("unloading", said)

    def test_faults_in_the_config_stop_the_build(self):
        for cfg, text in ((self.unload(lift="2"), "not on the map: 2"),
                          (self.unload(y=100), "100 m from the lift line"),
                          (self.unload(x=10), "away from the stations"),
                          (self.unload(both=True), "one way only")):
            with self.assertRaises(SystemExit) as e:
                self.build(**cfg)
            self.assertIn(text, str(e.exception))


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class MovedStation(Invented):
    """Two lifts of one line whose middle station has moved (config lift_meeting, #728)."""
    LIFTS = {1: ("Lower Gondola", "gondola", [(0, 0), (500, 0), (1000, 0)]), 2: ("Upper Gondola", "gondola", [(1500, 0), (1000, 0)])}   # the upper one is drawn downhill
    RUNS = {11: ("Front Side", [(1500, 10), (1400, -700), (300, -700), (20, -20)]), 12: ("Station Run", [(1500, 20), (1300, 500), (700, 400), (600, 5)])}

    def move(self, x=600, y=0, lower="1", upper="2"):
        return {"lift_meeting": {lower: {"upper": upper, "at": self.at(x, y), "why": "test"}}}

    def ends(self, R):
        return {L["name"]: (round(L["pts"][0], -1) - round(R["lifts"][0]["pts"][0], -1), round(L["len"], -1), L["bot"], L["top"]) for L in R["lifts"]}

    def test_the_lifts_meet_at_the_new_station_and_a_run_ending_there_goes_on(self):
        before, _ = self.build()
        after, said = self.build(**self.move())
        self.assertEqual(self.ends(before), {"Lower Gondola": (0, 1000, 1000, 1300), "Upper Gondola": (1000, 500, 1300, 1450)})
        self.assertEqual(self.ends(after), {"Lower Gondola": (0, 600, 1000, 1180), "Upper Gondola": (600, 900, 1180, 1450)})
        self.assertIn("lift meeting: Lower Gondola and Upper Gondola now meet 600 m along, not 1000 m", said)
        g = after["graph"]
        low, up = ([e for e in g["edges"] if e["k"] == "l" and e["r"] == i] for i in (0, 1))
        self.assertEqual((len(low), len(up), low[0]["b"]), (1, 1, up[0]["a"]))
        end = next(e["b"] for e in g["edges"] if e["k"] == "p" and after["trails"][e["r"]]["name"] == "Station Run" and not any(
            o["k"] == "p" and o["a"] == e["b"] for o in g["edges"]))
        self.assertTrue(end == up[0]["a"] or any(e["a"] == end and e["b"] == up[0]["a"] for e in g["edges"]))

    def test_the_station_can_move_up_too(self):
        after, _ = self.build(**self.move(x=1200))
        self.assertEqual(self.ends(after), {"Lower Gondola": (0, 1200, 1000, 1360), "Upper Gondola": (1200, 300, 1360, 1450)})

    def test_faults_in_the_config_stop_the_build(self):
        for cfg, text in ((self.move(lower="7"), "not on the map: 7"), (self.move(upper="7"), "not on the map: 7"),
                          (self.move(y=100), "100 m from the line"), (self.move(x=5), "away from the outer stations"),
                          (self.move(upper="1"), "do not meet"), (self.move(lower="2", upper="1"), "is above")):
            with self.assertRaises(SystemExit) as e:
                self.build(**cfg)
            self.assertIn(text, str(e.exception))


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class DragLift(Invented):
    """Skiers let go of a drag lift before its end wheel, where the runs start ("end": true)."""
    LIFTS = {1: ("Glacier Drag", "platter", [(0, 0), (800, 0)]), 2: ("Upper Chair", "chair_lift", [(790, 40), (1500, 40)])}
    RUNS = {11: ("Left Run", [(740, 1), (600, 200), (300, 200), (10, 10)]), 12: ("Right Run", [(740, 1), (600, -200), (300, -200), (10, -10)]),
            13: ("High Run", [(1500, 45), (1300, 400), (780, 60)])}

    def let_go(self, x=740, y=0, lift="1", **extra):
        return self.unload(x, y, lift, end=True, **extra)

    @staticmethod
    def network(R):
        """The network by places, not by numbers: lifts and joins one by one, runs as whole lengths; and the named places."""
        g = R["graph"]
        at = lambda n: tuple(round(v) for v in g["nodes"][n][:2])
        runs = {}
        for e in g["edges"]:
            if e["k"] == "p":
                runs[e["r"]] = runs.get(e["r"], 0) + e["len"]
        return {"other": sorted((e["k"], e["r"], at(e["a"]), at(e["b"]), round(e["len"]), e["bi"], round(e.get("f", 1), 2)) for e in g["edges"] if e["k"] != "p"),
                "runs": {r: round(v) for r, v in runs.items()},
                "places": sorted((p["name"], round(p["x"]), round(p["y"]), at(p["n"])) for p in R["pois"]), "lifts": R["lifts"]}

    def test_the_ride_and_the_top_end_where_the_runs_start(self):
        before, _ = self.build()
        R, said = self.build(**self.let_go())
        self.assertIn("lift ride ends at the runs: Glacier Drag, 60 m before its end wheel", said)
        ride, = [e for e in R["graph"]["edges"] if e["k"] == "l" and e["r"] == 0]
        self.assertEqual((ride["f"], ride["bi"], "off" in ride, round(ride["len"])), (0.925, False, False, 740))
        first = [e for e in R["graph"]["edges"] if e["k"] == "p" and e["r"] == 0][0]
        self.assertEqual(ride["b"], first["a"])
        self.assertEqual([p["n"] for p in R["pois"] if p["name"] == "Glacier Drag (top)"], [ride["b"]])
        wheel = R["lifts"][0]["pts"][-2:]
        self.assertFalse([e for e in R["graph"]["edges"] for n in (e["a"], e["b"]) if np.hypot(*np.subtract(R["graph"]["nodes"][n][:2], wheel)) < 5])
        self.assertEqual(R["lifts"], before["lifts"])   # the drawn lift is the whole lift
        self.assertLessEqual({"Left Run", "Right Run"}, self.reached(R))

    def test_a_rebuild_gives_the_same_as_the_copy(self):
        """tools/lift_let_go.mjs on the map built without the setting = the map built with it."""
        d = self.tmp.name
        self.build()
        said = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "lift_let_go.mjs"), f"{d}/out", f"{d}/copy", "1"],
                              check=True, capture_output=True, text=True).stdout
        with open(f"{d}/copy/resort.json") as f:
            copy = json.load(f)
        entry = json.loads(said.splitlines()[-1])
        self.assertAlmostEqual(entry["lift_unloading"]["1"]["at"][0], self.at(740, 1)[0], 5)
        rebuilt, _ = self.build(**entry)   # with the very entry the tool prints
        self.assertEqual(self.network(copy), self.network(rebuilt))

    def test_faults_in_the_config_stop_the_build(self):
        for cfg, text in ((self.let_go(lift="2", x=1440, y=40), "only for a drag lift"),
                          (self.let_go(both=True), 'goes without "both"'),
                          (self.let_go(reach=50), 'goes without "both"'),
                          (self.let_go(y=30), "30 m from the lift line"),
                          (self.let_go(x=600), "200 m before its end"),
                          (self.let_go(x=795), "5 m before its end"),
                          (self.let_go(x=760), "no run starts within 6 m"),
                          (self.let_go(lift="9"), "not on the map: 9"),
                          ({**self.let_go(), "lift_boarding": {"1": {"at": self.at(400, 0)}}}, "also in lift_boarding")):
            with self.assertRaises(SystemExit) as e:
                self.build(**cfg)
            self.assertIn(text, str(e.exception))


if __name__ == "__main__":
    unittest.main()
