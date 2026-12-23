#!/usr/bin/env python3
"""Merge the four hand-check branches into one local branch, without hand work (see merge-hand-checks.md).

usage: python3 tools/bulk/do_merge.py <new folder> [--branch <name>] [--no-fetch] [--main <ref>] [--data <folder>]
         <new folder>  where the merged tree goes, a new git worktree outside this one
         --branch      its branch (default local/hand-checks); must not exist yet
         --no-fetch    take the branches as they were last fetched
         --main        start from this local ref in place of origin/main (a rehearsal with other branches merged first)
         --data        a folder with the maps, one folder per mountain (live, with the waiting maps laid over): link them in
                       and run all the tests. Without it only the checks of the files and lint are run.

Starts from origin/main, merges the branches, settles the clashes, adds what the merge notes ask for and commits.
It stops, and leaves the folder to look at, when a file clashes that is not in SETTLED, when a branch has changed one of
those files since it was settled, or when a check fails. It never pushes. Remove it, with merge_sources.py, once the
merge is on main: the merged tree does not hold either.
"""
import collections
import json
import os
import re
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import on_lists  # noqa: E402

BRANCHES = ["ne2", "ne1", "ny", "aerial"]                       # in this order
SHORT = {b: f"origin/claude/hand-check-{b}" for b in BRANCHES} | {"main": "origin/main"}
ONCE = ["tools/bulk/merge_sources.py", "tools/bulk/do_merge.py", "tools/bulk/on_lists.py"]
START = time.time()

# The files that were looked at by hand: which side they take, and the versions (git blob) that were looked at, per branch.
# "-": the file was not there. A new version on any branch stops the merge until somebody has looked again.
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "do_merge.json"), encoding="utf-8") as f:
    SETTLED = json.load(f)

HELD = "held at the live rating, so that a rebuild cannot make it easier (easier-at-rebuild.md, 2026-12-23)"
NASSFELD = ("the resort's own piste list (nassfeld.at, 38 pistes, read 2026-12-22): 46, blue; and its ski panorama 2025-26: "
            "only the last 131 m, cut off as 20031112864, are red too")
HAPPO = ("the resort's 2026-27 trail map and its typed course guide (happo-one.jp, read 2026-12-22): black. The same sign as on "
         "live; only the inner level differs (3 on live, 2 for a black piste after a rebuild)")
# Entries easier in the merge than on one of the branches, with no entry under "changes": looked at by hand, and why they are right.
EASIER = {
    ("kitzski", "runs", "75 Zweitausender"): "the resort's own list has a red run and a ski route with the number 75; all four pieces stay ski "
                                             "routes under keep_live until it is settled which is which",
    ("skiwelt", "numbers", "61"): "the resort's own list (skimap.skiwelt.at): blue. The red piece 400864430 stays red under keep_live and the "
                                  "ski route 260943597 under way_ratings",
    ("skiwelt", "numbers", "102a"): "the resort's own list: 102 red, 102a blue, both called Sonnenlift. A rebuild takes the harder by name, so "
                                    "102a stays red as on live",
    ("nassfeld-mokrine", "way_ratings", "2031112864"): "the way number was a digit short; it is 20031112864, written by twelve()",
}
RATED = ("runs", "numbers", "way_ratings", "way_levels", "keep_live")

VICTORIA = ("Hemavan's own piste map, December 2026 (hemavan.nu/pistkartor): 16 Victoriafallet, red in the list and on the drawing; "
            "and the resort's news of December 2026 (hemavan.nu/2026/12/hemavan-vaxer-upptack-sasongens-nyheter/, read "
            "2026-12-23): \"Den två kilometer långa röda nedfarten Victoriafallet\", a new two-kilometre red run from Kungs. "
            "OpenStreetMap had a freeride route of this name there")


def stop(text):
    sys.exit(f"STOPPED after {time.time() - START:.0f} s: {text}")


def say(text):
    print(f"[{time.time() - START:4.0f} s] {text}", flush=True)


def run(*args, ok=False, cwd=None):
    r = subprocess.run(args, cwd=cwd or ROOT, capture_output=True, text=True)
    if r.returncode and not ok:
        stop(f"{' '.join(args)}\n{r.stdout[-3000:]}{r.stderr[-3000:]}")
    return r


def git(*args, ok=False):
    return run("git", *args, ok=ok).stdout


def blob(ref, path):
    return git("rev-parse", "-q", "--verify", f"{ref}:{path}", ok=True).strip()


def show(b, path):
    return git("show", f"{SHORT[b]}:{path}")


def write(path, text):
    with open(os.path.join(ROOT, path), "w", encoding="utf-8") as f:
        f.write(text)


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


def edit(rid, change):
    """Change tools/official/<id>.json in place, with the indent it has."""
    path = f"tools/official/{rid}.json"
    s = read(path)
    o, indent = json.loads(s), re.match(r"\{\n( +)", s)
    change(o)
    write(path, json.dumps(o, ensure_ascii=False, indent=len(indent[1]) if indent else None) + ("\n" if s.endswith("\n") else ""))


# --- the clashes ---

def zao(path):
    """aerial's file, plus what only ne2's has, plus ne1's three lines (888270048 is black there, so ne2's word on it goes)."""
    a, m, n = (json.loads(show(b, path)) for b in ("aerial", "ne2", "ne1"))
    for k, v in m.items():
        if k not in a:
            a[k] = v
    if set(m["way_ratings"]) & set(n["way_ratings"]):
        stop(f"{path}: ne1 and ne2 rate the same way")
    a["way_ratings"].update(n["way_ratings"])
    old = " 888270048 (Chuo slope,"
    if a["way_ratings_note"].count(old) != 1:
        stop(f"{path}: ne2's sentence on 888270048 was not found")
    a["way_ratings_note"] = a["way_ratings_note"].split(old)[0] + " " + n["way_ratings_note"]
    a["changes"] = a.get("changes", []) + n["changes"]
    write(path, json.dumps(a, ensure_ascii=False, indent=1) + "\n")


def snow_space(path):
    """ne1's file (it replaces Intermaps), plus aerial's two pieces of the Familienabfahrt."""
    o, b = json.loads(show("ne1", path)), json.loads(show("aerial", path))
    ways = ("1527793056", "120952383")
    for w in ways:
        o["way_ratings"][w] = b["way_ratings"][w]
        o.setdefault("unconfirmed", {})[w] = b["unconfirmed"][w]
    o["changes"] += [c for c in b["changes"] if any(w in str(c.get("way")) for w in ways)]
    write(path, json.dumps(o, ensure_ascii=False, indent=1) + "\n")


def boyne(path):
    """aerial's file (it adds a terrain park), with ne2's note, which says that the map has been rebuilt."""
    o = json.loads(show("aerial", path))
    o["note"] = json.loads(show("ne2", path))["note"]
    write(path, json.dumps(o, ensure_ascii=False, indent=1) + "\n")


def both(path):
    """The merge with every section of both sides kept."""
    if "<<<<<<< " in read(path):
        parts = [git("show", f":{n}:{path}", ok=True) for n in (2, 1, 3)]
        names = [os.path.join(ROOT, f".do_merge.{n}") for n in "abc"]
        for name, text in zip(names, parts):
            with open(name, "w", encoding="utf-8") as f:
                f.write(text)
        write(path, run("git", "merge-file", "--union", "-p", *names, ok=True).stdout)
        for name in names:
            os.remove(name)


def by_key(base, ours, theirs, at=""):
    """The merge of two versions of a ratings file, key by key. ValueError when both changed the same value differently."""
    out = {}
    for k in [*ours, *(k for k in theirs if k not in ours)]:
        b, o, t = (d.get(k) for d in (base, ours, theirs))
        if o == t or t == b:
            v = o
        elif o == b:
            v = t
        elif isinstance(o, dict) and isinstance(t, dict):
            v = by_key(b if isinstance(b, dict) else {}, o, t, f"{at}{k}.")
        elif k == "changes" and all(x in (o or []) or x in (t or []) for x in b or []):     # what either side added is kept, what one
            o, t, b = o or [], t or [], b or []                                         # side took out stays out: a permission taken back
            v = [x for x in o if x in t or x not in b] + [x for x in t if x not in o and x not in b] or None
        elif k.endswith("_note") and b is None:                             # both wrote a new note: one after the other
            v = f"{o.rstrip('.')}. {t}"
        else:
            raise ValueError(at + k)
        if v is not None:                       # None: one side took the key out
            out[k] = v
    return out


def join_ratings(path):
    """A clash in a ratings or config file where the branches wrote different keys: both kept. False when they really differ."""
    if not re.match(r"tools/(official|resorts)/[^/]+\.json$", path):
        return False
    base, ours, theirs = (json.loads(git("show", f":{n}:{path}", ok=True) or "{}") for n in (1, 2, 3))
    try:
        o = by_key(base, ours, theirs)
    except ValueError as e:
        say(f"{path}: both branches changed {e}")
        return False
    write(path, json.dumps(o, ensure_ascii=False, indent=1) + "\n")
    say(f"{path}: different keys on the branches, both kept")
    return True


RECIPES = {"zao": zao, "snow_space": snow_space, "boyne": boyne}


def check_versions():
    """Every hand-settled file is still the version that was looked at."""
    new = [f"{path} on {b}: {was} then, {blob(SHORT[b], path)[:10] or '-'} now" for path, s in SETTLED.items()
           for b, was in s.get("seen", {}).items() if (blob(SHORT[b], path)[:10] or "-") != was]
    if new:
        stop("changed since the clash was settled. Look again, then correct do_merge.json:\n  " + "\n  ".join(new))


def old_main(b, path):
    """The branch holds a version that main has had and has moved on from: the branch itself changed nothing in it."""
    was = blob(SHORT[b], path)
    commits = git("log", "--format=%H", SHORT["main"], "--", path).split()
    return was and any(blob(c, path) == was for c in commits[1:])


def merge(b):
    run("git", "merge", "--no-commit", "--no-ff", SHORT[b], ok=True)
    if not os.path.exists(git("rev-parse", "--git-path", "MERGE_HEAD").strip()):
        stop(f"{b}: git did not start the merge")
    clashes = git("diff", "--name-only", "--diff-filter=U").split()
    for path in [f for f in clashes if f not in SETTLED and old_main(b, f)]:
        write(path, git("show", f":2:{path}"))
        git("add", path)
        clashes.remove(path)
        say(f"{path}: {b} has an older version of main's, the newer one kept")
    joined = [f for f in clashes if f not in SETTLED and join_ratings(f)]
    strange = [f for f in clashes if f not in SETTLED and f not in joined]
    if strange:
        stop(f"{b}: a clash that is not known: {', '.join(strange)}")
    for path in clashes:
        if path in joined:
            pass
        elif SETTLED[path]["take"] == "both":
            both(path)
        else:                                   # a stand-in until all four are merged; settle() writes the real one
            write(path, git("show", f":2:{path}", ok=True) or git("show", f":3:{path}"))
        git("add", path)
    git("commit", "-q", "--no-verify", "-m", f"Merge claude/hand-check-{b}")
    say(f"{b} merged, {len(clashes) - len(joined)} known clashes")


def settle():
    for path, s in SETTLED.items():
        if s["take"] in RECIPES:
            RECIPES[s["take"]](path)
        elif s["take"] != "both":
            write(path, show(s["take"], path))


# --- what the merge notes ask for ---

def pins():
    """The table "nothing holds the live rating" of easier-at-rebuild.md, written into the ratings files."""
    rows = re.findall(r"^\| .*\(`([a-z0-9-]+)`\) \| \w+ \| (keep_live|way_ratings) \| (\d.*?) \|$",
                      read("tools/bulk/easier-at-rebuild.md"), re.M)
    n = 0
    for rid, key, text in rows:
        ways = {w: int(v) for w, v in (p.split(": ") for p in text.split(", "))}

        def put(o, key=key, ways=ways, rid=rid):
            if key == "keep_live" and o.get("scheme") != "colour":
                stop(f"{rid}: keep_live only works with piste colours")
            for w, v in ways.items():
                if o.get(key, {}).get(w, v) != v:
                    stop(f"{rid}: {key} already has {w} at {o[key][w]}, the table says {v}")
                o.setdefault(key, {})[w] = v
            note(o, key, ways)
        edit(rid, put)
        n += len(ways)
    if (len(rows), n) != (17, 71):
        stop(f"easier-at-rebuild.md: {n} pins on {len(rows)} mountains, 71 on 17 were expected")
    return n


def note(o, key, ways):
    text = f"{', '.join(ways)}: {HELD}"
    o[f"{key}_note"] = f"{o[f'{key}_note']} {text}" if o.get(f"{key}_note") else text


def hold(rid, way, colour):
    def put(o):
        o.setdefault("keep_live", {})[way] = colour
        note(o, "keep_live", {way: colour})
    edit(rid, put)


def twelve():
    """The twelve runs the ratings file has easier than live with no entry that allows it: an entry where the resort's
    source is in the file, else the live rating. Brandnertal's two get theirs from merge_sources.py."""
    hold("asarigawa-onsen", "506717450", 3)                     # Purple: no permission written down
    hold("obergurgl-hochgurgl", "20508236939", 3)               # black to blue is two levels, and there is one source

    def hemavan(o):
        c = next(c for c in o["changes"] if c.get("way") == "1359398194")
        c.update({"from": 4, "to": 2, "way": "1359398194, 1595134059", "source": VICTORIA})
        c["second_read"]["to"] = 2
    edit("hemavan", hemavan)

    def nassfeld(o):
        o["way_ratings"]["20031112864"] = o["way_ratings"].pop("2031112864")        # the number was a digit short
        o["changes"].append({"run": "Bobo-Skiweg Tressdorfer Alm", "way": "31112864", "from": 2, "to": 1, "source": NASSFELD,
                             "date": "2026-12-23", "method": "list and map; red on live only because the line is not cut yet"})
    edit("nassfeld-mokrine", nassfeld)

    def harghita(o):
        o["changes"] = [{"run": "Miklós", "way": "901088597", "from": 3, "to": 2, "source": o["source"], "date": "2026-12-23",
                         "method": "list and map agree and the name is unique; easier only at the next rebuild"}]
    edit("harghita", harghita)

    def happo(o):
        o.setdefault("changes", []).extend(
            {"run": name, "way": way, "from": 3, "to": 3, "source": HAPPO, "date": "2026-12-23", "method": "list and map"}
            for name, way in (("Urakuro", "454576762"), ("Kurobishi", "454576763"), ("Omusubi", "822608906"),
                              ("うさぎ新コース", "822608907")))
    edit("hakuba-happo-one", happo)


def doubles():
    """Second lines of a harder run, raised on the live map (double-lines-ne2.md): kept at that level."""
    for rid, ways, run in (("planai-hochwurzen", {"172672379": 3, "1009649559": 3}, "Skiweg zur Jagerabfahrt (1583795215, black)"),
                           ("rifflsee", {"133135169": 2}, "Rifflsee Talabfahrt (712552152, red)"),
                           ("whistler-blackcomb", {"1314954226": 2, "1314954228": 2, "1319372385": 2},
                            "Zudrell's, Wolverine Trees and Coyote Trees (black on the live map, not on the resort's list)")):
        def put(o, rid=rid, ways=ways, run=run):
            o.setdefault("way_ratings", {}).update(ways)
            text = f"{', '.join(ways)}: second line of {run}, matched by position (double-lines-ne2.md, 2026-12-23)"
            o["way_ratings_note"] = f"{o['way_ratings_note']} {text}" if o.get("way_ratings_note") else text
            if rid == "whistler-blackcomb":         # no list settles them: still marked as a guess
                o.setdefault("unconfirmed", {}).update(dict.fromkeys(ways, "second line of a glade the resort does not list"))
        edit(rid, put)


def raised():
    """Lines raised one level as a guess on the live maps, because the ground is far too steep for their colour
    (steep-missed-ne2.md): kept by a rebuild. The numbers are colours in a ratings file with colours, levels in the others."""
    why = "2026-12-23: far too steep for its colour on our terrain; no resort source read, so one level harder, as a guess (steep-missed-ne2.md)"
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "raised-ne2.json"), encoding="utf-8") as f:
        table = json.load(f)
    for rid, ways in table.items():
        def put(o, rid=rid, ways=ways):
            # all four branches are together here: a list read on any of them wins over the guess
            twice = [w for w, v in ways.items() if w in o.get("way_ratings", {}) or on_lists.rating(o, w, v["name"]) is not None]
            if twice:
                stop(f"{rid}: {twice} has a rating of its own by now. Look again, then correct raised-ne2.json")
            o.setdefault("way_ratings", {}).update({w: v["to"] for w, v in ways.items()})
            for w in set(ways) & set(o.get("keep_live", {})):       # an older pin at the level before the raise would win
                o["keep_live"][w] = max(o["keep_live"][w], ways[w]["to"])
            text = f"{', '.join(ways)}: {why}"
            o["way_ratings_note"] = f"{o['way_ratings_note']} {text}" if o.get("way_ratings_note") else text
            o.setdefault("unconfirmed", {}).update(dict.fromkeys(ways, "too steep for its colour; no resort source read yet"))
            o.setdefault("changes", []).extend({"run": v["name"], "way": w, "from": v["from"], "to": v["to"], "source": "our terrain",
                                                "date": "2026-12-23", "method": "steepness, as a guess"} for w, v in ways.items())
        edit(rid, put)
    return sum(map(len, table.values()))


def raised_partial():
    """The raised lines on mountains nobody has a list for (raised-partial-ne2.json: id -> the whole ratings file, marked
    "partial"). Only written when verify_exists.py leaves alone what a partial file does not name (issue #659,
    claude/partial-ratings); before that a rebuild would hide runs because of them. Until then the list stays in the tree."""
    path = "tools/bulk/raised-partial-ne2.json"
    files = json.loads(read(path))
    if 'O.get("partial")' not in read("tools/verify_exists.py"):
        return f"{len(files)} partial ratings files wait for issue #659, in {path}"
    for rid, o in files.items():
        to = f"tools/official/{rid}.json"
        if os.path.exists(os.path.join(ROOT, to)):
            stop(f"{rid} has a ratings file by now. Look whether it settles the raised line, then correct {path}")
        write(to, json.dumps(o, ensure_ascii=False, indent=1) + "\n")
    git("rm", "-q", path)
    return f"{len(files)} partial ratings files written"


def embergeralm():
    """The mountain loses its "checked" mark (controller, 2026-12-23). Its waiting map, without the ratings source, goes
    live with the merge: the test compares the two."""
    path = "public/data/index.json"
    s = read(path)
    new, n = re.subn(r'("id": "embergeralm",(?:(?!"id":)[\s\S])*?)"checked": true,', r'\1"checked": false,', s)
    if n != 1 or any(m.get("checked") for m in json.loads(new) if m["id"] == "embergeralm"):
        stop(f"{path}: Embergeralm's checked mark was not found")
    write(path, new)


def closed():
    """Whistler Bowl is closed in 2026-27 (whistler-bowl-ne2.md): a rebuild leaves its line and its outline out. Nothing to do
    when claude/whistler-bowl-closed is on main already. If it is not, the live map still shows the bowl, and the names its
    copy needs in tests/fixtures/connections/whistler-blackcomb.json come with that branch, not from here."""
    path = "tools/resorts/whistler-blackcomb.json"
    s = read(path)
    if "255941587" in json.loads(s).get("drop_ways", {}):
        return
    here = ' "area_buffer": 300,\n'
    if s.count(here) != 1:
        stop(f"{path}: the place for drop_ways was not found")
    why = "Whistler Bowl: the resort's 2026-27 map marks the whole bowl 'Closed for 2027'. Take this entry out when the bowl opens again"
    write(path, s.replace(here, f' "drop_ways": {{\n  "255941587": "{why}"\n }},\n{here}'))

    def put(o):
        for name in ("Whistler Bowl", "West Cirque"):
            o["hide"][name] = {"reason": "closed for 2026-27: inside the area the resort's map marks 'Closed for 2027'",
                               "sources": ["Whistler Blackcomb 2026-27 trail map (skimap 49838, page 2), read 2026-12-15",
                                           "OpenStreetMap: '(CLOSED FOR 2027)', access=no, read 2026-12-15"]}
        old = re.search(r"Whistler Bowl and West Cirque are named on the map .*? no other way to them\.", o["hide_note"])
        if not old:
            stop("whistler-blackcomb: the note on the closed bowl has changed")
        o["hide_note"] = o["hide_note"].replace(old[0], (
            "Whistler Bowl and West Cirque are named on the map, inside the closed area: hidden since 2026-12-23, although 20 runs lose "
            "their way in, because no way found is a smaller error than a way into a closed area. When the bowl opens again, take out "
            "both and the config's drop_ways entry."))
    edit("whistler-blackcomb", put)


# --- the checks ---

def tree(ref):
    return {path: info.split()[2] for info, path in (x.split("\t") for x in git("ls-tree", "-r", ref).splitlines())}


def check_one_sided():
    """A file only one branch changed must be that branch's file; one that several changed must not have lost anything
    git could not tell us about, so they are listed."""
    base = git("merge-base", *SHORT.values(), "--octopus").strip()
    old, now, trees = tree(base), tree("HEAD"), {b: tree(r) for b, r in SHORT.items()}
    versions = collections.defaultdict(set)
    for t in trees.values():
        for f in set(t) | set(old):
            if t.get(f) != old.get(f):
                versions[f].add(t.get(f))
    wrong = [f for f, v in versions.items() if len(v) == 1 and now.get(f) not in v and f not in SETTLED]
    wrong += [f for f in set(now) | set(old) if now.get(f) != old.get(f) and f not in versions]
    if wrong:
        stop(f"changed on one branch, but the merge has another version: {', '.join(sorted(wrong))}")
    say(f"{len(versions)} changed files; put together by git: "
        + ", ".join(sorted(f for f, v in versions.items() if len(v) > 1 and f not in SETTLED)))


def check_priority():
    path = "tools/bulk/hand-check-priority.md"
    lines = read(path).splitlines()
    have = set(lines)
    heads = [n for n, c in collections.Counter(x for x in lines if x.startswith("## ")).items() if c > 1]
    lost = [x for b in BRANCHES for x in set(show(b, path).splitlines()) - have if x.startswith("#")]
    if heads or lost or any(x.startswith(("<<<<<<<", ">>>>>>>")) for x in lines):
        stop(f"{path}: headings twice {heads}, headings lost {lost}")


def check_json():
    def once(pairs):
        twice = [k for k, n in collections.Counter(k for k, _ in pairs).items() if n > 1]
        if twice:
            raise ValueError(f"twice in one place: {twice}")
        return dict(pairs)
    for path in git("ls-files", "*.json").splitlines():
        if path.startswith(("tools/", "tests/")) or path == "public/data/index.json":
            try:
                json.loads(read(path), object_pairs_hook=once)
            except ValueError as e:
                stop(f"{path}: {e}")


def never_easier():
    """No rating may end up easier than on any of the four branches, unless "changes" allows that rating with a source, or EASIER
    says why. The same for a rating a branch added that got lost, and for a permission a branch took back that is there again."""
    said, bad = [], []
    files = sorted({f for b in BRANCHES for f in git("diff", "--name-only", SHORT["main"], SHORT[b], "--", "tools/official").split()})
    bases = {b: git("merge-base", SHORT["main"], SHORT[b]).strip() for b in BRANCHES}

    def load(ref, path):
        return json.loads(git("show", f"{ref}:{path}", ok=True) or "{}")

    def entries(o):
        return [c for c in o.get("changes") or [] if isinstance(c, dict)]          # an older file has a sentence there

    def flat(o):
        return {(k, n): v for k in RATED for n, v in (o.get(k) or {}).items() if isinstance(v, int)} if isinstance(o, dict) else {}
    for path in files:
        rid = path[len("tools/official/"):-len(".json")]
        if not os.path.exists(os.path.join(ROOT, path)):
            bad.append(f"{rid}: the file is gone")
            continue
        o = json.loads(read(path))
        now, allowed = flat(o), entries(o)
        held = [str(w) for w in o.get("keep_live") or {}]
        found = collections.defaultdict(list)
        for b in BRANCHES:
            theirs, base = load(SHORT[b], path), load(bases[b], path)
            for (k, n), v in flat(theirs).items():
                if now.get((k, n), v) < v:
                    found[k, n, v].append(b)
                elif (k, n) not in now and flat(base).get((k, n), -1) < v:
                    if k in ("way_ratings", "way_levels", "keep_live") and n not in held and max(
                            [now.get((x, n), -1) for x in ("way_ratings", "way_levels", "keep_live")]) < v:
                        why = EASIER.get((rid, k, n))
                        (said if why else bad).append(f"{rid}: {k} {n} = {v}, added on {b}, is not in the merge" + (f". {why}" if why else ""))
            if theirs:
                for c in allowed:
                    if c in entries(base) and c not in entries(theirs) and c.get("to", 9) < c.get("from", 0):
                        bad.append(f"{rid}: {c.get('run')} may become easier again ({c['from']} to {c['to']}), {b} had taken that back")
        for (k, n, v), who in found.items():
            to = now[k, n]
            why = next((c["source"] for c in allowed if c.get("to") == to and c.get("source") and (
                n in re.findall(r"\d+", str(c.get("way"))) if k.startswith(("way", "keep")) else
                re.match(rf"{re.escape(n)}(?!\w)", str(c.get("run"))) if k == "numbers" else
                re.sub(r"^\d+\w? ", "", str(c.get("run"))).lower() == re.sub(r"^\d+\w? ", "", n).lower())), None) or EASIER.get((rid, k, n))
            (said if why else bad).append(f"{rid}: {k} {n}: {v} on {'/'.join(who)}, {to} in the merge" + (f". {why[:200]}" if why else ""))
    for x in said:
        say("easier, allowed: " + x)
    if bad:
        stop("easier than on a branch, and nothing allows it:\n  " + "\n  ".join(bad))
    say(f"{len(files)} ratings files compared with all four branches: nothing easier without a source")


def rebuild_check(data):
    """easier_at_rebuild.py on the merged tree with the maps in data: no run on a map may get easier at its next rebuild."""
    fine = {"454570722": "Hakuba 47: the same black sign, only the inner level differs",
            "20087096654": "Mammoth's Main Park: the run-out below the cut of row 418, blue like Broadway",
            "1333776759": "Snow Ridge's South Park: the ridge above the cut of row 419, blue; the slope below stays black"}
    with tempfile.TemporaryDirectory() as tmp:
        for d in os.listdir(data):
            os.symlink(os.path.join(os.path.realpath(os.path.join(data, d)), "resort.json"), os.path.join(tmp, f"{d}.json"))
        out = run(sys.executable, "tools/bulk/easier_at_rebuild.py", "--maps", tmp, ok=True).stdout
    part = re.search(r"^## easier: .*?(?=^## )", out, re.M | re.S)
    if not part:
        stop("easier_at_rebuild.py gave no list:\n" + out[-600:])
    rows = [x for x in part[0].split("\n")[1:] if x.strip()]
    bad = [x for x in rows if not set(re.findall(r"\((\d+),", x)) & set(fine)]
    if bad:
        stop("a rebuild would make these easier:\n  " + "\n  ".join(bad))
    say(f"rebuild check: nothing easier without a source ({len(rows)} known), " + re.search(r"^## allowed: (.*)$", out, re.M)[1] + " allowed with one")


def link_maps(data):
    n = 0
    for d in sorted(os.listdir(data)):
        src, dst = os.path.join(os.path.abspath(data), d), os.path.join(ROOT, "public/data", d)
        if os.path.exists(os.path.join(src, "resort.json")) and not os.path.exists(dst):
            os.symlink(src, dst)
            n += 1
    say(f"{n} maps linked in")


def main(argv):
    global ROOT
    opt, args, rest = {"--branch": "local/hand-checks", "--data": None, "--main": None}, [], iter(argv)
    fetch = "--no-fetch" not in argv
    for a in rest:
        if a in opt:
            opt[a] = next(rest, None)
        elif a.startswith("-") and a != "--no-fetch":
            sys.exit(__doc__)
        elif a != "--no-fetch":
            args.append(a)
    if len(args) != 1:
        sys.exit(__doc__)
    ROOT = here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    if fetch:
        for ref in SHORT.values():
            git("fetch", "-q", "origin", f"+refs/heads/{ref[7:]}:refs/remotes/{ref}")
    if opt["--main"]:
        SHORT["main"] = opt["--main"]
    say("tips: " + ", ".join(f"{b} {git('rev-parse', '--short=9', r).strip()}" for b, r in SHORT.items()))
    check_versions()
    git("worktree", "add", "-q", "-b", opt["--branch"], os.path.abspath(args[0]), SHORT["main"])
    ROOT = os.path.abspath(args[0])
    for b in BRANCHES:
        merge(b)
    settle()
    check_priority()
    git("add", "-A")
    git("commit", "-q", "--no-verify", "-m", "Settle the clashes of the hand-check branches")
    check_one_sided()
    run(sys.executable, "tools/bulk/merge_sources.py")
    twelve()
    doubles()
    closed()
    embergeralm()
    say(f"merge_sources.py run, {raised()} raised lines, {pins()} pins and the twelve open runs written")
    say(raised_partial())
    never_easier()
    git("rm", "-q", "--ignore-unmatch", *ONCE, "tools/bulk/do_merge.json", "tools/bulk/raised-ne2.json")
    check_json()
    git("add", "-A")
    git("commit", "-q", "--no-verify", "-m", "Ratings that a rebuild must not make easier, and their sources")
    if not os.path.exists(os.path.join(ROOT, "node_modules")):
        os.symlink(os.path.join(here, "node_modules"), os.path.join(ROOT, "node_modules"))
    run("npm", "run", "lint")
    say("lint clean")
    if opt["--data"]:
        rebuild_check(opt["--data"])
        link_maps(opt["--data"])
        r = run("npx", "vitest", "run", ok=True)
        text = re.sub(r"\x1b\[[0-9;]*m", "", r.stdout + r.stderr)      # the failed ones are named on stderr
        say("tests: " + "; ".join(x.strip() for x in re.findall(r"^ *(?:Test Files|Tests) .*$", text, re.M)))
        if r.returncode:
            stop("tests failed:\n" + "\n".join(sorted(set(re.findall(r"^ *FAIL .*$", text, re.M)))[:60]))
    say(f"done: {ROOT}, branch {opt['--branch']}, {git('rev-parse', '--short=9', 'HEAD').strip()}. Nothing was pushed")


if __name__ == "__main__":
    main(sys.argv[1:])
