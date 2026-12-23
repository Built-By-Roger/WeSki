"""check_connections.py counts a ski join only when directions would send someone over it (#657)."""
import array
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_connections as C


def problems(height, terrain=True, backwards=False):
    """One lift, a run from its top, 100 m of open ground, a run on to its base; height(y) is the ground, y in metres
    down the hill (runs 0-400 and 500-900). backwards: the join is mapped from the lower run to the upper one."""
    cell, nx, ny = 10.0, 30, 101
    at = lambda y: [100, y, height(y)]
    nodes = [at(0), at(400), at(500), at(900)]
    line = lambda a, b: [100, nodes[a][1], 100, nodes[b][1]]
    edges = [dict(a=a, b=b, k=k, r=r, bi=False, len=abs(nodes[a][1] - nodes[b][1]), pts=line(a, b))
             for a, b, k, r in ((0, 1, "p", 0), (*((2, 1) if backwards else (1, 2)), "x", -1), (2, 3, "p", 1), (3, 0, "l", 0))]
    trails = [dict(id=i, name=n, d=1, len=400, pts=line(2 * i, 2 * i + 1)) for i, n in enumerate(("Upper", "Lower"))]
    R = dict(trails=trails, lifts=[dict(name="Chair")], pois=[], grid=dict(nx=nx, ny=ny, cell=cell, zmin=0),
             graph=dict(nodes=nodes, edges=edges))
    with tempfile.TemporaryDirectory() as d:
        os.mkdir(os.path.join(d, "fake"))
        json.dump(R, open(os.path.join(d, "fake", "resort.json"), "w"))
        if terrain:
            h = array.array("H", [round(height(j * cell) * 10) for j in range(ny) for _ in range(nx)])
            if sys.byteorder == "big":
                h.byteswap()
            open(os.path.join(d, "fake", "terrain.bin"), "wb").write(h.tobytes())
        return C.check("fake", d)[0]


def ground(ridge=0.0, drop=10.0):
    """900 m of hill with a `drop` over the 100 m join and a ridge of `ridge` metres in the middle of it."""
    def h(y):
        z = 1000 - 0.1 * min(y, 400) - drop * min(max(y - 400, 0), 100) / 100 - 0.1 * max(y - 500, 0)
        return z + ridge * max(0, 1 - abs(y - 450) / 50)
    return h


class Joins(unittest.TestCase):
    def test_a_join_directions_use_counts(self):
        out = problems(ground())
        self.assertEqual((out["dead_end"], out["unreachable"]), ([], []))

    def test_a_cliff_does_not(self):
        out = problems(ground(drop=90))
        self.assertEqual((out["dead_end"], out["unreachable"]), (["Upper"], ["Lower"]))

    def test_nor_does_a_high_ridge_between_two_level_ends(self):
        out = problems(ground(ridge=70))
        self.assertEqual((out["dead_end"], out["unreachable"]), (["Upper"], ["Lower"]))

    def test_a_climb_that_directions_walk_counts(self):
        self.assertEqual(problems(ground(ridge=15))["dead_end"], [])

    def test_a_hike_counts_though_it_climbs_more_than_a_route_should(self):
        self.assertEqual(problems(ground(ridge=33))["dead_end"], [])   # 28 m: directions go over it when nothing else leads on

    def test_the_way_back_over_a_join_is_judged_on_its_ground_too(self):
        self.assertEqual(problems(ground(drop=0), backwards=True)["dead_end"], [])
        self.assertEqual(problems(ground(drop=0, ridge=6), backwards=True)["dead_end"], [])
        self.assertEqual(problems(ground(drop=0, ridge=24), backwards=True)["dead_end"], ["Upper"])   # level ends, no way over

    def test_without_the_terrain_the_two_ends_are_judged(self):
        self.assertEqual(problems(ground(ridge=70), terrain=False)["dead_end"], [])
        self.assertEqual(problems(ground(drop=90), terrain=False)["dead_end"], ["Upper"])


if __name__ == "__main__":
    unittest.main()
