"""The photo reader of align_trails.py: stops at a refusal, asks once more after an error, never keeps a square with a hole.
No request leaves the machine: curl is replaced."""
import contextlib, io, os, subprocess, sys, tempfile, types, unittest
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def reader(cache, answers):
    """The part of the script above "which runs", for Jay Peak (its map is in git) with Austria's photo address."""
    f = f"{HERE}/align_trails.py"
    code = open(f).read().split("# ---------------------------------------------------------------- which runs")[0]
    old = sys.argv; sys.argv = [f, "jay-peak", "at", "--cache", cache]
    g = {"__file__": f, "__name__": "align"}
    try: exec(compile(code.replace("atexit.register(report_missing)", ""), f, "exec"), g)
    finally: sys.argv = old
    asked = []
    b = io.BytesIO(); Image.new("RGB", (256, 256), (200, 200, 200)).save(b, "JPEG")

    def run(cmd, **_):
        asked.append(cmd[-1]); code = answers(len(asked))
        return types.SimpleNamespace(returncode=28 if code == "000" else 0, stdout=b.getvalue() if code == "200" else b"", stderr=code.encode())
    g["subprocess"] = types.SimpleNamespace(run=run); g["time"] = types.SimpleNamespace(sleep=lambda s: None)
    return g, asked


class Photos(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(); self.addCleanup(t.cleanup); self.dir = t.name

    def test_refusal_stops_at_once(self):
        for code in ("401", "403", "429"):
            g, asked = reader(self.dir, lambda n: code if n == 3 else "200")
            with self.assertRaises(SystemExit) as e: g["cell"](1330, 4700)
            self.assertIn("REFUSED", str(e.exception)); self.assertEqual(len(asked), 3); self.assertEqual(os.listdir(self.dir), [])

    def test_one_more_try(self):
        for code in ("000", "503"):
            with tempfile.TemporaryDirectory() as d:
                g, asked = reader(d, lambda n: code if n == 2 else "200")
                self.assertIsNotNone(g["cell"](1330, 4700)); self.assertEqual(asked[1], asked[2]); self.assertEqual(g["missing"], {})
                self.assertEqual(len(os.listdir(d)), 1)

    def test_hole_is_reported_and_not_saved(self):
        g, asked = reader(self.dir, lambda n: "000" if n in (2, 3) else "200")
        self.assertIsNone(g["cell"](1330, 4700)); self.assertEqual(os.listdir(self.dir), [])
        out = io.StringIO()
        with contextlib.redirect_stdout(out): g["report_missing"]()
        self.assertIn("1 pictures did not arrive (000: 1)", out.getvalue())

    def test_old_square_with_a_hole_is_read_again(self):
        g, asked = reader(self.dir, lambda n: "200"); g["cell"](1330, 4700); n = len(asked)
        f = f"{self.dir}/{os.listdir(self.dir)[0]}"; im = Image.open(f); im.paste((0, 0, 0), (0, 0, 256, 256)); im.save(f)
        g["cells"].clear(); g["cell"](1330, 4700); self.assertEqual(len(asked), 2 * n)
        g["cells"].clear(); g["cell"](1330, 4700); self.assertEqual(len(asked), 2 * n)


if __name__ == "__main__":
    unittest.main()
