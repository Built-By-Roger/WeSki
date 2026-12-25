"""Tests for tools/switch_signs.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import switch_signs as s  # noqa: E402

US, OFF = {"scheme": "us"}, {"runs": {"A": 3}, "signs_note": "seen on the resort's map"}


def live(**more):
    return {"scheme": "jp", "summary": {"top": 9}, "trails": [
        {"name": "A", "d": 3, "c": 4, "ok": True}, {"name": None, "d": 1, "c": 2, "u": True}, {"name": "B", "d": 0}], **more}


class SwitchSigns(unittest.TestCase):
    def test_only_the_signs_go(self):
        R = live()
        new = s.switch(R)
        self.assertEqual(new, {"summary": {"top": 9}, "trails": [
            {"name": "A", "d": 3, "ok": True}, {"name": None, "d": 1, "u": True}, {"name": "B", "d": 0}]})
        self.assertEqual(R, live())

    def test_refused_without_the_resorts_own_signs(self):
        self.assertIsNone(s.why_not(live(), US, OFF))
        for R, cfg, off in ((live(scheme="us"), US, OFF), (live(), {}, OFF), (live(), {"scheme": "eu"}, OFF),
                            (live(), US, None), (live(), US, {**OFF, "scheme": "colour"}), (live(), US, {"runs": {}})):
            self.assertTrue(s.why_not(R, cfg, off))


if __name__ == "__main__":
    unittest.main()
