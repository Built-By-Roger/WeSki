"""An invented small resort, built with the real build_data.py: getting off a lift partway (config lift_unloading, #658).
python3 -m unittest discover -s tools -p 'test_*.py' (skipped where the map libraries are not installed, as in CI)"""
import contextlib
import io
import json
import os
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


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class SmallResort(unittest.TestCase):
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
        for wid, tags, pts in [(1, {"aerialway": "chair_lift", "name": "Long Chair"}, CHAIR),
                               *((w, {"piste:type": "downhill", "piste:difficulty": "easy", "name": n}, p) for w, (n, p) in RUNS.items())]:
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
                contextlib.redirect_stdout(io.StringIO()) as out:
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


if __name__ == "__main__":
    unittest.main()
