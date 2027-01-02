"""What a config hides for one winter only has a row in docs/CLOSED_THIS_WINTER.md, so that it comes back."""
import glob, json, os, sys, unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from summit import ONE_WINTER  # noqa: E402


class ClosedThisWinter(unittest.TestCase):
    def test_every_one_is_on_the_list(self):
        listed = open(os.path.join(ROOT, "docs/CLOSED_THIS_WINTER.md"), encoding="utf-8").read()
        missing = []
        for p in glob.glob(os.path.join(ROOT, "tools/resorts/*.json")):
            with open(p, encoding="utf-8") as f:
                drops = json.load(f).get("drop_ways") or {}
            rid = os.path.basename(p)[:-5]
            if any(ONE_WINTER.search(str(v)) for v in drops.values()) and f"`{rid}`" not in listed:
                missing.append(rid)
        self.assertEqual(missing, [])

    def test_a_mountain_closed_for_the_winter_says_so_on_its_card(self):
        listed = open(os.path.join(ROOT, "docs/CLOSED_THIS_WINTER.md"), encoding="utf-8").read()
        want = {}
        for p in glob.glob(os.path.join(ROOT, "tools/resorts/*.json")):
            with open(p, encoding="utf-8") as f:
                cfg = json.load(f)
            if cfg.get("not_running"):
                want[os.path.basename(p)[:-5]] = cfg["not_running"]
                self.assertTrue(cfg.get("not_running_note"), p)
        with open(os.path.join(ROOT, "public/data/index.json"), encoding="utf-8") as f:
            got = {r["id"]: r["notRunning"] for r in json.load(f) if "notRunning" in r}
        self.assertEqual(got, want)
        self.assertEqual([i for i in want if f"`{i}`" not in listed], [])


if __name__ == "__main__":
    unittest.main()
