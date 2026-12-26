"""Addresses that no longer lead to the resort are not kept as its website."""
import glob
import json
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_forecast_catalog as b  # noqa: E402

ROOT = os.path.dirname(HERE)


class DeadWebsites(unittest.TestCase):
    def test_the_first_address_that_still_leads_to_the_resort_is_taken(self):
        self.assertIsNone(b.website_of({"websites": ["https://www.norwaymountain.com/"]}))
        self.assertEqual(b.website_of({"websites": ["https://www.norwaymountain.com/", "https://example.org/"]}), "https://example.org/")
        self.assertIsNone(b.website_of({"websites": None}))

    def test_no_stored_file_has_a_dead_address(self):
        found = []
        for path in glob.glob(os.path.join(ROOT, "public/forecast/detail/*.json")):
            with open(path, encoding="utf-8") as f:
                found += [k for k, v in json.load(f).items() if b.host_of(v.get("website")) in b.DEAD_WEBSITES]
        for path in glob.glob(os.path.join(ROOT, "tools/resorts/*.json")):
            with open(path, encoding="utf-8") as f:
                web = (json.load(f).get("openskimap") or {}).get("web")
            found += [os.path.basename(path)] if b.host_of(web) in b.DEAD_WEBSITES else []
        self.assertEqual(found, [])


if __name__ == "__main__":
    unittest.main()
