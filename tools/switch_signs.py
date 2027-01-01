#!/usr/bin/env python3
"""Draw a live map with green circles, blue squares and black diamonds instead of piste colours, without a rebuild.

usage: node tools/maps_r2.mjs pull <id>                 start from the live copy
       python3 tools/switch_signs.py <id>               dry run: every run's sign before and after, writes nothing
       python3 tools/switch_signs.py <id> --write       change public/data/<id>/resort.json

A mountain drawn in piste colours whose own signs are the North American ones misleads: its blue squares show red and its
double diamonds plain black. tools/correct_live.py refuses this switch. This does what
tools/build_zones.py does for a "us" mountain: no "scheme" on the map and no colour class "c" on a run. No run's level
changes, so directions stay the same. A run the build's steepness check would raise is only listed.

Refused unless the resort was seen to use these signs: "scheme": "us" in tools/resorts/<id>.json, a ratings file by level
(not by colour), and in it "signs_note" with the map or list that shows them.
"""
import copy
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import official_ratings as o  # noqa: E402
import steepness  # noqa: E402

LEVELS = ["green circle", "blue square", "black diamond", "double black"]


def why_not(R, cfg, off):
    """The reason this map must not be switched, or None."""
    if R.get("scheme", "us") == "us":
        return "the map already has these signs"
    if cfg.get("scheme") != "us":
        return 'the config does not say "scheme": "us"'
    if not off or off.get("scheme") == "colour":
        return "no ratings file by level"
    if not off.get("signs_note"):
        return 'the ratings file has no "signs_note": where were the resort\'s signs seen?'


def switch(R):
    """A copy of R with the signs a "us" build gives it; everything else is untouched."""
    new = copy.deepcopy(R)
    new.pop("scheme", None)
    for T in new["trails"]:
        T.pop("c", None)
    return new


def would_raise(R, folder):
    """Runs a build would show one level harder, because nothing but the map data rates them and they are too steep."""
    H, out = steepness.heights(R, folder), []
    for T in R["trails"]:
        if not (T.get("ok") or T.get("glade") or T.get("len", 0) < 60 or T["d"] not in steepness.RAISE):
            a = steepness.pitch(T, H, R["grid"]["cell"])
            if a > steepness.RAISE[T["d"]]:
                out.append((T, round(a)))
    return out


def main(argv):
    ids = [a for a in argv if not a.startswith("--")]
    if not ids or set(argv) - set(ids) - {"--write"}:
        sys.exit(__doc__)
    for rid in ids:
        folder = f"{HERE}/../public/data/{rid}"
        with open(f"{folder}/resort.json") as f:
            R = json.load(f)
        with open(f"{HERE}/resorts/{rid}.json") as f:
            cfg = json.load(f)
        stop = why_not(R, cfg, o.load(rid))
        if stop:
            sys.exit(f"{rid}: {stop}")
        new = switch(R)
        print(f"\n## {rid}: signs {R['scheme']} -> us\n\n| Run | Sign before | Sign after |\n| --- | --- | --- |")
        for T in R["trails"]:
            c = T["c"] if T.get("c") is not None else T["d"] + 1        # as src/rating.js draws a run without "c"
            print(f"| {T['name'] or 'unnamed'} ({T.get('osm')}) | {o.COLOURS[c]} | {LEVELS[T['d']]} |")
        for T, a in would_raise(new, folder):
            print(f"a rebuild would raise it for its steepness ({a} degrees): {T['name'] or 'unnamed'} ({T.get('osm')})")
        if "--write" in argv:
            with open(f"{folder}/resort.json", "w") as f:
                json.dump(new, f, separators=(",", ":"), ensure_ascii=False)
        else:
            print("\ndry run: nothing written (--write changes public/data)")


if __name__ == "__main__":
    main(sys.argv[1:])
