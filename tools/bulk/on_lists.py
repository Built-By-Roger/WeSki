#!/usr/bin/env python3
"""What do the ratings files on main and on all four hand-check branches say about a run? Use it before a rating is changed:
a list read on another branch does not show in your own folder (four runs were raised wrongly that way, 2026-12-23).

usage: python3 tools/bulk/on_lists.py <id>:<way>[:<name on our map>] ... [--no-fetch]

Prints per branch the rating the list gives by name, by number or by way, and every sentence that mentions the way. Exit code 1
when a list rates one of the runs. "no file" on every branch: nobody has read a list. An unnamed run can still be settled by
place: that is written per way in "way_ratings" (source and date: the file's own, or "way_sources"), as a guess in
"unconfirmed", or in "keep_live" when nothing settles it."""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import official_ratings  # noqa: E402

REFS = ["main"] + [f"claude/hand-check-{b}" for b in ("ne2", "ne1", "ny", "aerial")]


def rating(o, way, name):
    """The rating a ratings file gives a run, None when it does not settle it: a way under "unconfirmed" is a guess, and one
    under "keep_live" was looked at and only keeps its live colour."""
    if name:
        hit = official_ratings.lookup(o)(name) or official_ratings.by_number(o, name)
        if hit:
            return hit[0]
    if any(way in (o.get(k) or {}) for k in ("unconfirmed", "keep_live")):
        return None
    if way in (o.get("way_ratings") or {}):
        return o["way_ratings"][way]
    hits = [official_ratings.by_number(o, n) for n in (o.get("ways") or {}).get(way, [])]
    return max((h[0] for h in hits if h), default=None)


def main(argv):
    if not [a for a in argv if ":" in a]:
        sys.exit(__doc__)
    if "--no-fetch" not in argv:
        for r in REFS:
            subprocess.run(["git", "fetch", "-q", "origin", f"+refs/heads/{r}:refs/remotes/origin/{r}"], check=True)
    found = 0
    for a in argv:
        if ":" not in a:
            continue
        rid, way, name = (a.split(":", 2) + [""])[:3]
        seen = {}
        for r in REFS:
            p = subprocess.run(["git", "show", f"origin/{r}:tools/official/{rid}.json"], capture_output=True, text=True)
            seen.setdefault(p.stdout if not p.returncode else "", []).append(r.rsplit("-", 1)[-1])
        print(f"{rid} {way} {name}")
        for text, where in seen.items():
            if not text:
                print(f"  {', '.join(where)}: no file")
                continue
            o = json.loads(text)
            v = rating(o, way, name)
            found += v is not None
            print(f"  {', '.join(where)}: {'not settled' if v is None else f'RATED {v}'} (scheme {o.get('scheme', 'levels')}, "
                  f"{len(o.get('runs', {}))} runs listed{', partial' if o.get('partial') else ''}); {o.get('source', '')[:140]}")
            for k in ("unconfirmed", "keep_live"):
                if way in (o.get(k) or {}):
                    print(f"      {k}: {o[k][way]}")
            for m in re.findall(rf'[^.;"]*\b{re.escape(way)}\b[^.;"]*', text):
                if m.strip() != way:
                    print(f"      {m.strip()}")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
