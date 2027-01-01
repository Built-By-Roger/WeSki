"""Finding easy runs whose top is only reached over a harder piece (tools/harder_way_in.py), on a made-up mountain.
python3 -m unittest discover -s tools -p 'test_*.py'"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harder_way_in as hw  # noqa: E402


def mountain(piece=100, other_way=False, shared=0, easy_len=600, hide=False):
    """A lift to node 1, a red run from there to node 2 (`piece` metres) and on to the valley, and a blue run from node 2."""
    trails = [{"id": 0, "osm": 10, "name": "Red", "d": 1, "len": piece + 700},
              {"id": 1, "osm": 11, "name": "Blue", "d": 0, "len": easy_len}]
    if hide:
        trails[0]["hide"] = 1
    edges = [{"a": 0, "b": 1, "k": "l", "r": 0, "len": 900},
             {"a": 1, "b": 2, "k": "p", "r": 0, "len": piece},
             {"a": 2, "b": 0, "k": "p", "r": 0, "len": 700}]
    if shared:      # the last metres of the blue run are also reached by an easy way
        edges += [{"a": 2, "b": 3, "k": "p", "r": 1, "len": easy_len - shared},
                  {"a": 3, "b": 0, "k": "p", "r": 1, "len": shared},
                  {"a": 1, "b": 3, "k": "x", "r": -1, "len": 20}]
    else:
        edges.append({"a": 2, "b": 0, "k": "p", "r": 1, "len": easy_len})
    if other_way:
        edges.append({"a": 2, "b": 1, "k": "w", "r": -1, "len": 40})
    return {"trails": trails, "graph": {"edges": edges}}


class HarderWayIn(unittest.TestCase):
    def test_a_short_harder_piece_before_an_easy_run_is_found(self):
        found = hw.find(mountain())
        self.assertEqual(len(found), 1)
        f = found[0]
        self.assertEqual((f["osm"], f["level"], f["harder"], f["shut_off"]), (11, 0, 100, 600))
        self.assertEqual(f["pieces"], [{"osm": 10, "name": "Red", "level": 1, "len": 100}])

    def test_not_when_an_easy_way_leads_there(self):
        self.assertEqual(hw.find(mountain(other_way=True)), [])     # a walk can be used both ways

    def test_not_when_the_harder_piece_is_long(self):
        self.assertEqual(hw.find(mountain(piece=hw.MOST_HARDER + 1)), [])

    def test_only_the_part_without_an_easy_way_counts(self):
        self.assertEqual(hw.find(mountain(shared=400))[0]["shut_off"], 200)
        self.assertEqual(hw.find(mountain(shared=600 - hw.LEAST_SHUT_OFF + 1)), [])

    def test_short_runs_and_hidden_lines_are_left_out(self):
        self.assertEqual(hw.find(mountain(easy_len=hw.LEAST_RUN - 1)), [])
        self.assertEqual(hw.find(mountain(hide=True)), [])          # nothing shown leads there: not this question


if __name__ == "__main__":
    unittest.main()
