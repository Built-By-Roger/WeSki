#!/usr/bin/env python3
"""List every run that a plain rebuild would show easier than the live map does today.

usage: python3 tools/bulk/easier_at_rebuild.py [<id> ...] [--branch <git ref> ...] [--maps <folder>] [--json <file>]
         no id      every mountain with a ratings file
         --branch   use the ratings and config files as they will be once these branches are merged into this tree
         --maps     read the live maps from <folder>/<id>.json instead of the live site

A live map is often corrected in place (tools/correct_live.py), and a correction only raises a run. The next rebuild
starts from OpenStreetMap again, so a raised run stays raised only when the ratings file says so. This works out what
tools/build_zones.py would give each run, from the live map and the files alone, and prints four lists:
  easier          the ratings file gives an easier rating and no "changes" entry allows it
  allowed         the same, with a "changes" entry; its source is printed
  number only     only the piste number gives an easier rating. The build applies that unless OpenStreetMap itself has the
                  run harder, which cannot be seen here
  nothing holds   the live rating came from a ratings file or is held as a guess, but no entry gives it now: the run falls
                  back to OpenStreetMap's own rating, which cannot be seen here
It cannot see a run that was raised without any trace in the files. check_easier.py push still compares every rebuilt map.
Reads only, changes nothing.
"""
import concurrent.futures
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import check_easier  # noqa: E402
import correct_live  # noqa: E402
import official_ratings as o  # noqa: E402

SECOND = 20_000_000_000     # build_data.py: the second part of a cut way gets this plus the way's number
KINDS = ["easier", "allowed", "number only", "nothing holds"]


def git(*args):
    return subprocess.run(["git", "-C", ROOT, *args], capture_output=True, text=True, check=True).stdout


def merge3(base, a, b, path, clash):
    """Two edits of one JSON value put together. Where both changed the same value, a's stays and the place is noted."""
    if a == b or b == base:
        return a
    if a == base:
        return b
    if isinstance(a, dict) and isinstance(b, dict):
        was, no = base if isinstance(base, dict) else {}, object()
        out = {}
        for k in [*a, *(k for k in b if k not in a)]:
            x, y, z = a.get(k, no), b.get(k, no), was.get(k, no)
            v = merge3(z, x, y, f"{path}.{k}", clash)
            if v is not no:
                out[k] = v
        return out
    if isinstance(a, list) and isinstance(b, list):
        return a + [x for x in b if x not in a]
    clash.append(path)
    return a


class Files:
    """tools/official and tools/resorts of this tree, with what the branches changed put on top."""

    def __init__(self, branches):
        self.over, self.clash, self.by = {}, [], {}
        for ref in branches:
            for line in git("diff", "--raw", "--no-renames", "--abbrev=40", f"HEAD...{ref}", "--", "tools/official",
                            "tools/resorts").splitlines():
                info, path = line.split("\t")
                blob, status = info.split()[3], info.split()[4]
                if status == "D" or not path.endswith(".json"):
                    continue
                known = {x.split()[3] for x in git("log", "--format=", "--raw", "--abbrev=40", "HEAD", "origin/main", "--",
                                                   path).splitlines() if x.startswith(":")}
                if blob in known:
                    continue                    # an older state of a file that has moved on here
                base = git("merge-base", "HEAD", ref).strip()
                try:
                    old = json.loads(git("show", f"{base}:{path}"))
                except subprocess.CalledProcessError:
                    old = {}
                mine = self.over[path] if path in self.over else self.disk(path) or {}
                self.over[path] = merge3(old, mine, json.loads(git("show", blob)), path, self.clash)
                self.by.setdefault(path, []).append(ref.split("/")[-1])

    @staticmethod
    def disk(path):
        p = os.path.join(ROOT, path)
        return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None

    def get(self, kind, rid):
        path = f"tools/{kind}/{rid}.json"
        return self.over[path] if path in self.over else self.disk(path)


def rebuilt(T, off, cfg, find):
    """What a build gives the live run T: ("list" or "number" or None, resort's value, is blue-black)."""
    osm, colour = str(T.get("osm")), off.get("scheme") == "colour"
    v = (off.get("keep_live") or {}).get(osm) if colour else None
    if v is None:
        v = (off.get("way_ratings") or {}).get(osm)
    if v is not None:
        return "list", int(v), False
    name = (cfg.get("way_names") or {}).get(osm) or (cfg.get("rename") or {}).get(T.get("name"), T.get("name"))
    named = find(name) if name else None
    hits = [h for h in [named, *(find(n) for n in T.get("also") or [])] if h]
    if named:
        return ("list", *max(hits))
    other = {**off, "way_ratings": {}}
    number = correct_live.rating_for({**T, "name": None, "also": []}, other, find) or o.by_number(off, name, T.get("ref"))
    if number:
        return ("number", *max([number, *hits]))
    return ("number", *max(hits)) if hits else (None, None, False)


def look(rid, R, off, cfg):
    """[{kind, id, name, osm, len, old, new, why}] for one mountain."""
    find, colour, out = o.lookup(off), off.get("scheme") == "colour", []
    signs = colour and R.get("scheme", "us") != "us"    # the live map is drawn in colours
    drop = cfg.get("drop_ways") or {}
    have = {T.get("osm") for T in R["trails"]}
    guess = off.get("unconfirmed") or {}
    studio = cfg.get("studio_ratings") or {}
    for T in R["trails"]:
        osm = str(T.get("osm"))
        lowest = T["d"] == 0 and not T.get("c") and not T.get("bb")
        if T.get("hide") or T.get("own") or lowest or osm in drop or T.get("name") in studio:
            continue
        parts = [T]
        if osm in (cfg.get("split_ways") or {}) and SECOND + int(osm) not in have:      # not cut on the live map yet
            _, first, rest = cfg["split_ways"][osm]
            parts = [{**T, "name": first or T.get("name")}, {**T, "osm": SECOND + int(osm), "name": rest or T.get("name")}]
        for P in parts:
            how, v, bb = rebuilt(P, off, cfg, find)
            row = {"id": rid, "name": P.get("name") or "", "osm": P.get("osm"), "len": T["len"],
                   "old": [T["d"], T.get("c"), bool(T.get("bb"))], "new": v, "colour": colour, "why": None}
            if how is None:
                if T.get("ok") or osm in guess:
                    out.append({**row, "kind": "nothing holds", "why": "held as a guess" if osm in guess else None})
                continue
            level = o.COLOUR_LEVEL[v] if colour else v
            level = max(level, int((off.get("way_levels") or {}).get(str(P.get("osm")), 0)))    # kept under the resort's colour
            easier = level < T["d"] or signs and v < T.get("c", 0) or \
                not colour and level == T["d"] and bool(T.get("bb")) and not bb
            if not easier:
                continue
            if how == "number" and colour and level < T["d"] and not T.get("ok") and osm not in guess:
                continue                        # live shows OpenStreetMap's own, harder rating: the build keeps it
            Q = {**P, "d": level, "c": v if colour else None}
            why = check_easier.reason(T, Q, off)
            out.append({**row, "kind": "allowed" if why else "number only" if how == "number" else "easier", "why": why})
    return out


def main(argv):
    ids, opt, rest = [], {"--branch": [], "--maps": [], "--json": []}, iter(argv)
    for a in rest:
        if a in opt:
            opt[a].append(next(rest, ""))
        elif a.startswith("-"):
            sys.exit(__doc__)
        else:
            ids.append(a)
    files = Files(opt["--branch"])
    with open(os.path.join(ROOT, "public", "data", "index.json"), encoding="utf-8") as f:
        ids = ids or [e["id"] for e in json.load(f) if files.get("official", e["id"])]

    def one(rid):
        try:
            if opt["--maps"]:
                with open(os.path.join(opt["--maps"][0], f"{rid}.json"), encoding="utf-8") as f:
                    R = json.load(f)
            else:
                R = check_easier.fetch(check_easier.LIVE, rid)
            rows = look(rid, R, files.get("official", rid), files.get("resorts", rid))
        except Exception as e:                  # one map that cannot be read must not hide the others
            return rid, [], str(e)
        by = sorted({b for k in ("official", "resorts") for b in files.by.get(f"tools/{k}/{rid}.json", [])})
        return rid, [{**r, "branch": by} for r in rows], None
    rows, bad = [], 0
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        for rid, got, error in pool.map(one, ids):
            rows += got
            if error:
                bad += 1
                print(f"{rid}: NOT READ: {error}")
    for kind in KINDS:
        some = [r for r in rows if r["kind"] == kind]
        print(f"\n## {kind}: {len(some)} runs, {len({r['id'] for r in some})} mountains")
        for r in some:
            words = o.COLOURS if r["colour"] else o.NAMES
            print(f"{r['id']}: {r['name'] or 'unnamed'} ({r['osm']}, {r['len']} m): {correct_live.sign(r['old'])} -> "
                  f"{words[r['new']] if r['new'] is not None else 'OpenStreetMap'}"
                  + (f"  [{r['why'][:120]}]" if r["why"] else "") + (f"  ({', '.join(r['branch'])})" if r["branch"] else ""))
    for c in files.clash:
        print(f"two branches changed this differently, this tree's value used: {c}")
    print(f"\n{len(ids)} mountains, {bad} not read")
    if opt["--json"]:
        with open(opt["--json"][0], "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=1)
    return 1 if bad or any(r["kind"] in ("easier", "number only", "nothing holds") for r in rows) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
