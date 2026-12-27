#!/usr/bin/env python3
"""How many runs and lifts of a map the app shows: the two numbers on a mountain's card (#817).

usage: shown_counts.py <id...> | --all   put them right in public/data/index.json, from the maps on disk

The same count as on the card's picture (tools/mountain_cards.mjs): what is hidden on the map does not count, also when
it is hidden for one winter only. Runs are counted by name; a run off the resort's own map is drawn, so it counts.
"""
import json
import os
import sys


def of_map(r):
    """(runs, lifts) that the app shows of a finished map (resort.json)."""
    return len({t["name"] for t in r["trails"] if t["name"] and not t.get("hide")}), sum(not l.get("hide") for l in r["lifts"])


def main(args):
    data = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")
    with open(f"{data}/index.json", encoding="utf-8") as f:
        index = json.load(f)
    if not args or (args != ["--all"] and set(args) - {r["id"] for r in index}):
        sys.exit(__doc__)
    for r in index:
        p = f"{data}/{r['id']}/resort.json"
        if (args != ["--all"] and r["id"] not in args) or not os.path.exists(p):
            continue
        with open(p, encoding="utf-8") as f:
            now = of_map(json.load(f))
        if now != (r["trails"], r["lifts"]):
            print(f"{r['id']}: runs {r['trails']} -> {now[0]}, lifts {r['lifts']} -> {now[1]}")
            r["trails"], r["lifts"] = now
    with open(f"{data}/index.json", "w") as f:
        json.dump(index, f, indent=1)


if __name__ == "__main__":
    main(sys.argv[1:])
