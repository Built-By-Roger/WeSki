"""The watch app's translations: python3 -m unittest ios-beta/test_watch_l10n.py

Every tr("...") in the watch's Swift code must be in watch/strings.py with all nine translations, each keeping the
same {0}/{1} slots, and shared/L10n.swift must match what make_l10n.py writes from strings.py."""
import re
import sys
import unittest
from pathlib import Path

WATCH = Path(__file__).resolve().parent / "watch"
sys.path.insert(0, str(WATCH))
import make_l10n  # noqa: E402

ns = {}
exec((WATCH / "strings.py").read_text(encoding="utf-8"), ns)
LANGS, T = ns["LANGS"], ns["T"]


def swift_sources():
    return [p for part in ("app", "shared", "widget") for p in sorted((WATCH / part).glob("*.swift")) if p.name != "L10n.swift"]


def used_keys():
    keys = set()
    for p in swift_sources():
        for m in re.finditer(r'\btr\("((?:[^"\\]|\\.)*)"', p.read_text(encoding="utf-8")):
            keys.add(m.group(1).replace('\\"', '"').replace("\\\\", "\\"))
    return keys


class WatchTranslations(unittest.TestCase):
    def test_every_phrase_is_translated(self):
        missing = sorted(k for k in used_keys() if k not in T)
        self.assertEqual(missing, [], "add these to ios-beta/watch/strings.py, then run make_l10n.py")

    def test_no_unused_phrases(self):
        self.assertEqual(sorted(set(T) - used_keys()), [])

    def test_rows_complete_and_slots_kept(self):
        self.assertEqual(LANGS, ["es", "fr", "de", "it", "pt", "nl", "ja", "ko", "zh"])
        for en, row in T.items():
            self.assertEqual(len(row), len(LANGS), en)
            slots = sorted(re.findall(r"\{\d\}", en))
            for lang, x in zip(LANGS, row):
                self.assertTrue(x.strip(), f"{en!r} is empty in {lang}")
                self.assertEqual(sorted(re.findall(r"\{\d\}", x)), slots, f"{en!r} in {lang}: {x!r}")

    def test_swift_file_up_to_date(self):
        self.assertEqual((WATCH / "shared/L10n.swift").read_text(encoding="utf-8"), make_l10n.render(),
                         "run python3 ios-beta/watch/make_l10n.py")


if __name__ == "__main__":
    unittest.main()
