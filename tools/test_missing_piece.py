"""A missing piece drawn between two parts of a run stays at a rebuild: python3 -m unittest discover -s tools -p 'test_*.py'"""
import contextlib, io, os, sys, unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapely.geometry import LineString  # noqa: E402

# The libraries that read terrain and projections play no part here and are not installed in the checks.
with mock.patch.dict(sys.modules, {m: mock.MagicMock() for m in ("rasterio", "rasterio.enums", "rasterio.merge", "pyproj")}):
    import build_data as bd


def run(i, name, d, *pts, **more):
    return {"id": i, "osm": i, "name": name, "d": d, "len": round(LineString(pts).length), "top": 0, "bot": 0,
            "pts": [v for p in pts for v in p], "_line": LineString(pts), "_loop": False, **more}


class MissingPiece(unittest.TestCase):
    def kept(self, *others, **more):
        """Easy has a 40 m hole, filled by the piece; Hard runs through the hole 3 m beside it."""
        trails = [run(0, "Easy", 0, (0, 300), (0, 240)), run(1, "Easy", 0, (0, 200), (0, 0)), run(2, "Hard", 2, (3, 300), (3, 0)),
                  run(3, "Easy", 0, (0, 240), (0, 200), traced=True, **more), *others]
        ways = [[f"{t['id']}_{k}" for k in range(2)] for t in trails]
        with contextlib.redirect_stdout(io.StringIO()):
            out, _ = bd.drop_duplicates(trails[1:] + trails[:1], ways[1:] + ways[:1], lambda x, y: 0, separate=[["Easy", "Hard"]])
        return {t["osm"]: (t["len"], t["d"]) for t in out}

    def test_a_piece_marked_as_one_is_no_copy_of_its_neighbours(self):
        self.assertEqual(self.kept(_piece=True)[3], (40, 0))

    def test_another_hand_drawn_run_still_is(self):
        self.assertNotIn(3, self.kept())

    def test_a_mapped_copy_of_a_neighbour_is_dropped_beside_a_marked_piece(self):
        copy = run(4, "Hard", 2, (5, 280), (5, 100))   # no mark: 2 m beside Hard all the way
        self.assertEqual(set(self.kept(copy, _piece=True)), {0, 1, 2, 3})


if __name__ == "__main__":
    unittest.main()
