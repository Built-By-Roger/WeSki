"""No text file in git holds a line left over from an unfinished merge."""
import os
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# put together here, so that this file does not match itself
MARKS = '^(' + '<' * 7 + '|' + '>' * 7 + ') '


class ConflictMarkers(unittest.TestCase):
    def test_no_merge_marks(self):
        # -I leaves out binary files; git grep ends with 1 when nothing is found
        r = subprocess.run(['git', 'grep', '-nIE', MARKS], cwd=ROOT, capture_output=True, text=True)
        self.assertIn(r.returncode, (0, 1), r.stderr)
        self.assertEqual(r.stdout, '', 'merge marks left in these lines')


if __name__ == '__main__':
    unittest.main()
