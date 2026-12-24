"""What a config hides for one winter only has a row in docs/CLOSED_THIS_WINTER.md, so that it comes back."""
import glob, json, os, re, unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONE_WINTER = re.compile(r"(only|for) (for )?(this|the) winter|winter( \(?20\d\d-\d\d\)?)? only|bring it back", re.I)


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


if __name__ == "__main__":
    unittest.main()
