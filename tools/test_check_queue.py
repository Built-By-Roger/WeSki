"""Tests for tools/bulk/check_queue.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, unittest
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "bulk"))
import check_queue as cq  # noqa: E402

files = cq.load


def plan(**more):
    return {"splits": [], "easier": {}, "pins": {}, "names": {}, **more}


def before(official, q):
    """The problems found for a mountain with this ratings file, its map not downloaded."""
    def load(*path):
        return {"official": official, "resorts": {"id": "x"}}.get(path[1])
    with mock.patch.object(cq, "load", load):
        return cq.before("x", q)[0]


class HeldRuns(unittest.TestCase):
    def test_a_run_held_by_keep_live_may_be_pinned_at_that_colour(self):
        held = {"scheme": "colour", "keep_live": {"1": 3}}
        self.assertEqual(before(held, plan(pins={"1": 3})), [])
        self.assertEqual(len(before(held, plan(pins={"1": 2}))), 1)

    def test_keep_live_counts_only_with_resort_colours_as_in_the_build(self):
        self.assertEqual(len(before({"scheme": "eu", "keep_live": {"1": 3}}, plan(pins={"1": 3}))), 1)

    def test_a_pin_without_any_entry_is_found(self):
        self.assertEqual(len(before({"scheme": "colour"}, plan(pins={"1": 3}))), 1)


class TheQueueItself(unittest.TestCase):
    def test_every_plan_agrees_with_the_config_and_ratings_files(self):
        def load(*path):
            return None if path[0] == "public" else files(*path)
        with mock.patch.object(cq, "load", load):
            wrong = {rid: bad for rid, q in files("tools", "bulk", "rebuild-queue.json").items() if (bad := cq.before(rid, q)[0])}
        self.assertEqual(wrong, {})


if __name__ == "__main__":
    unittest.main()
