"""Run-name keys used to spot duplicate runs (tools/build_data.py _dkey).
Run: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_data import _dkey  # noqa: E402


class RunNameKeyTest(unittest.TestCase):
    def test_latin_spellings_meet(self):
        self.assertEqual(_dkey("Émile Allais"), _dkey("Emile Allais"))
        self.assertEqual(_dkey("Les Ours"), _dkey("Ours"))

    def test_other_scripts_stay_apart(self):
        # Zao Onsen, 2026-12-22: folded to ASCII, every Japanese name became "" and took one listed name
        names = ["竜山ゲレンデ", "大森ジャイアントコース", "高鳥コース", "Крутая", "Пологая"]
        keys = [_dkey(n) for n in names]
        self.assertTrue(all(keys))
        self.assertEqual(len(set(keys)), len(names))


if __name__ == "__main__":
    unittest.main()
