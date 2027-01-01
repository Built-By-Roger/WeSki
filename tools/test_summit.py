"""The summit shown is the highest place a skier can reach on what the app shows (#812)."""
import os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import summit  # noqa: E402

LIFT = {"kind": "chair", "top": 2000, "pts": [0, 0, 50, 60]}


def run(top, **over):
    return {"top": top, "pts": [7, 8, 9, 9], **over}


class Summit(unittest.TestCase):
    def test_hidden_for_good_and_not_on_the_map_do_not_count(self):
        runs = [run(3000, hide="hidden by hand: backcountry"), run(2500, unof=1), run(1900)]
        self.assertEqual(summit.pick(runs, [LIFT]), (2000, 50, 60))

    def test_a_shown_hike_above_the_lift_counts(self):
        self.assertEqual(summit.pick([run(2100)], [LIFT]), (2100, 7, 8))

    def test_closed_for_this_winter_only_keeps_its_height(self):
        for why in ("this winter (2026-27) only, bring it back afterwards: closed", "not running; only for this winter, comes back",
                    "closed in winter 2026-27. For this winter only"):
            self.assertEqual(summit.pick([run(2300, hide=why)], [LIFT])[0], 2300, why)
        self.assertEqual(summit.pick([run(2300, hide="no lift reaches this run this season")], [LIFT])[0], 2000)

    def test_a_hidden_lift_does_not_count(self):
        self.assertEqual(summit.pick([run(1900)], [LIFT, {**LIFT, "top": 2700, "hide": "a summer lift only"}])[0], 2000)

    def test_nothing_shown(self):
        self.assertIsNone(summit.pick([], []))


if __name__ == "__main__":
    unittest.main()
