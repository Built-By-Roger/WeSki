"""The numbers on a mountain's card are the runs and lifts the app shows (#817)."""
import json, os, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shown_counts  # noqa: E402

MAP = {"id": "hill", "name": "Hill", "region": "Vermont, USA", "tz": "America/New_York",
       "summary": {"top": 900, "base": 400, "trails": 4, "lifts": 3, "summit": [44, -72], "baseAt": [44, -72]},
       "sources": {}, "grid": {"nx": 11, "ny": 11, "cell": 10}, "parks": [],
       "proj": {"lon0": 0, "lat0": 0, "xm": 0, "ym": 0, "clon": [0] * 10, "clat": [0] * 10},
       "trails": [{"name": n, "top": 800, "pts": [0, 0, 5, 5], "slow": False, **o} for n, o in (
           ("Main Street", {}), ("Main Street", {}), (None, {}), ("Old Glade", {"hide": "closed for good"}),
           ("Side Door", {"unof": 1}), ("Bowl", {"hide": "for this winter only"}))],
       "lifts": [{"name": n, "kind": "chair", "top": 850, "pts": [0, 0, 5, 5], **o} for n, o in (
           ("Summit Quad", {}), (None, {}), ("Tube Tow", {"hide": "a lift for tubes"}))]}


class ShownCounts(unittest.TestCase):
    def test_hidden_runs_and_lifts_do_not_count(self):
        # one run per name; a run off the resort's own map is drawn (faded), so it counts, as on the card's picture
        self.assertEqual(shown_counts.of_map(MAP), (2, 2))

    def test_the_index_holds_the_shown_numbers(self):
        with tempfile.TemporaryDirectory() as d:
            os.mkdir(f"{d}/hill")
            with open(f"{d}/hill/resort.json", "w") as f:
                json.dump(MAP, f)
            subprocess.run([sys.executable, f"{HERE}/build_index.py", d], check=True, capture_output=True)
            with open(f"{d}/index.json") as f:
                row = json.load(f)[0]
        self.assertEqual((row["trails"], row["lifts"]), (2, 2))


if __name__ == "__main__":
    unittest.main()
