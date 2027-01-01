#!/usr/bin/env python3
"""Runs we show green or blue that no resort list covers, steepest first: where to look on the resort's own map.

usage: git fetch origin claude/hand-check-ne1 claude/hand-check-ne2 claude/hand-check-ny claude/hand-check-aerial
       python3 tools/bulk/unlisted_runs.py [--maps=<dir>] [--branches=<b>,<b>] [<id> ...]

Such a run keeps OpenStreetMap's rating, which nobody has compared with the resort. The script reads tools/official/<id>.json
here and on every branch named, so that a run settled on another branch is not raised again. It decides nothing: how to
settle a line is in tools/bulk/unlisted-runs.md. Without ids it goes through every rating-checked map in the folder
(default public/data), the mountains with the most runs first.
"""
import json
import math
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
import official_ratings as o  # noqa: E402
import steepness  # noqa: E402

SHORTEST, FLATTEST = 100, 0.15      # metres; drop over the steepest 50 m
BRANCHES = [f"claude/hand-check-{s}" for s in ("ne1", "ne2", "ny", "aerial")]


def settled(T, off):
    """Whether this list says anything about the run: by name, by number, or by its way."""
    way = str(T.get("osm"))
    return bool(T.get("name") and o.lookup(off)(T["name"]) or o.by_number(off, T.get("name"), T.get("ref"))
                or any(way in (off.get(k) or {}) for k in ("way_ratings", "keep_live", "unconfirmed", "ways"))
                or any(isinstance(c, dict) and str(c.get("way")) == way for c in off.get("changes") or []))


def unlisted(R, H, lists):
    """[(run, drop over its steepest 50 m)] of the shown green and blue runs that none of the lists settles."""
    out = []
    for T in R["trails"]:
        easy = T["c"] <= 1 if T.get("c") is not None else T["d"] <= 1
        if T.get("hide") or not easy or T["len"] < SHORTEST or any(settled(T, off) for off in lists):
            continue
        s = math.tan(math.radians(steepness.pitch(T, H, R["grid"]["cell"], 50)))
        if s >= FLATTEST:
            out.append((T, s))
    return sorted(out, key=lambda r: -r[1])


def lists_of(rid, branches):
    """The mountain's ratings file here and on the other branches (those that have one)."""
    out = [o.load(rid)]
    for b in branches:
        r = subprocess.run(["git", "show", f"origin/{b}:tools/official/{rid}.json"], capture_output=True, cwd=HERE)
        if r.returncode == 0:
            out.append(json.loads(r.stdout))
    return [off for off in out if off]


def main(argv):
    opt = dict(a[2:].split("=", 1) for a in argv if a.startswith("--"))
    root = opt.get("maps", f"{HERE}/../../public/data")
    branches = [b for b in opt["branches"].split(",") if b] if "branches" in opt else BRANCHES
    for b in branches:
        if subprocess.run(["git", "rev-parse", "-q", "--verify", f"origin/{b}"], capture_output=True, cwd=HERE).returncode:
            sys.exit(f"origin/{b} is not here: git fetch origin {b}")
    with open(f"{HERE}/../../public/data/index.json") as f:
        index = {m["id"]: m for m in json.load(f)}
    ids = [a for a in argv if not a.startswith("--")] or sorted(
        (i for i in index if index[i].get("checked")), key=lambda i: -(index[i].get("trails") or 0))
    for rid in ids:
        if not os.path.exists(f"{root}/{rid}/terrain.bin"):
            continue
        with open(f"{root}/{rid}/resort.json") as f:
            R = json.load(f)
        rows = unlisted(R, steepness.heights(R, f"{root}/{rid}"), lists_of(rid, branches))
        if rows:
            print(f"\n## {R['name']} ({rid})")
            for T, s in rows:
                print(f"- {T.get('name') or 'unnamed'} (run {T['id']}, way {T['osm']}): "
                      f"{o.COLOURS[T['c']] if T.get('c') is not None else o.NAMES[T['d']]}, "
                      f"{T['len']} m, {T['top']} to {T['bot']} m, steepest {round(100 * s)} %")


if __name__ == "__main__":
    main(sys.argv[1:])
