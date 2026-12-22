#!/usr/bin/env python3
"""Save what a resort itself publishes today, so the map can be checked against it. Docs: docs/LINE_ACCURACY.md.

usage: python3 tools/resort_snapshot.py take <id> [--source KIND[:ARG]] ... [--permission "who, when"] [--out FILE]
       python3 tools/resort_snapshot.py sources          the kinds below, and which mountains have one set

Writes tools/official/<id>.snapshot.json: every run the resort shows (name, rating, open or closed, area, and
coordinates when the source gives them), its lifts, and where each fact came from. It never changes
tools/official/<id>.json (the list the build rates runs from): the snapshot is evidence to compare with
(tools/line_compare.py), not a second rating list.

Kinds (the sources of a mountain are listed in tools/official/snapshot_sources.json; --source overrides them):
  mtnpowder:<resortId>[+<resortId>]   the feed behind the resort's own trail report: name, rating, open/closed, area.
                                      No coordinates.
  les3vallees:<valley>[+<valley>]     the 3 Vallées live piste list (a typed list): name, colour, open/closed.
                                      Valleys as the page names them: Courchevel, Méribel, Les Menuires ... No coordinates.
  intermaps:<map>                     the data behind a resort's interactive piste map: name, number, colour, status.
  geojson:<file>                      a file the resort (or its map supplier) handed over: LineString features with
                                      properties name, difficulty, status, and "accuracy_m" on the collection. The
                                      only kind with surveyed coordinates today. "picture": true marks coordinates read
                                      off a trail-map picture: those are never used for distances, only for order.
  list                                no live source: the resort's list already in tools/official/<id>.json, as read
                                      on its `fetched` date (no open/closed, no coordinates). Always added last, so a
                                      run a live feed leaves out for the day is still in the snapshot.

Rules the tool keeps (CLAUDE.md "Safety rules"):
  - every request is sent as `weski-build`; a browser is never imitated;
  - the site's robots.txt is read first. A path it closes to automated clients is not fetched: the source is written
    down as "skipped" with the rule that closed it. --permission "<who allowed it, and when>" records a written
    permission from the site's owner and is the only way past a closed path;
  - a site that answers 401, 403 or 429 refuses automated clients: skipped, never retried another way;
  - a closed run is a run: status "closed" is recorded, nothing is dropped for being closed.
"""
import argparse
import datetime
import html
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
UA = "weski-build"
NA = ["green", "blue", "black", "double black"]
COLOUR = ["green", "blue", "red", "black", "ski route"]


class Skipped(Exception):
    """The source may not be read by an automated client (robots.txt, or the site refused)."""


# ------------------------------------------------------------------ robots.txt
def robots_rules(text, agent=UA):
    """[(allow, pattern)] of the group for `agent`, else of the `*` group. Follows the robots standard (RFC 9309):
    groups are matched by product name, `*` and `$` work in paths."""
    groups, cur, last_was_agent = [], None, False
    for line in text.splitlines():
        line = line.split("#", 1)[0].strip()
        if ":" not in line:
            continue
        k, v = (s.strip() for s in line.split(":", 1))
        k = k.lower()
        if k == "user-agent":
            if not last_was_agent:
                cur = {"agents": [], "rules": []}
                groups.append(cur)
            cur["agents"].append(v.lower())
            last_was_agent = True
        elif k in ("allow", "disallow") and cur is not None:
            last_was_agent = False
            if v:
                cur["rules"].append((k == "allow", v))
        else:
            last_was_agent = False
    mine = [g for g in groups if any(a != "*" and a in agent.lower() for a in g["agents"])]
    use = mine or [g for g in groups if "*" in g["agents"]]
    return [r for g in use for r in g["rules"]]


def robots_allows(text, path, agent=UA):
    """(allowed, rule that decided). The longest matching rule wins; allow wins a tie."""
    best = (True, None, -1)
    for allow, pat in robots_rules(text, agent):
        rx = "".join(".*" if c == "*" else re.escape(c) for c in pat.rstrip("$")) + ("$" if pat.endswith("$") else "")
        if re.match(rx, path) and (len(pat) > best[2] or (len(pat) == best[2] and allow)):
            best = (allow, ("Allow: " if allow else "Disallow: ") + pat, len(pat))
    return best[0], best[1]


def http_get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get("Content-Type", "")


_robots = {}


def check_robots(url, permission=None, get=http_get):
    """Text for the snapshot's `robots` field; raises Skipped when the path is closed and there is no permission."""
    u = urllib.parse.urlsplit(url)
    path = u.path + ("?" + u.query if u.query else "")
    if u.netloc not in _robots:
        try:
            body, ctype = get(f"{u.scheme}://{u.netloc}/robots.txt", 30)
            text = body.decode("utf8", "replace")
            # a site with no robots.txt often answers with its home page: that is not a rule
            _robots[u.netloc] = None if "<html" in text[:2000].lower() or "html" in ctype.lower() else text
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise Skipped(f"{u.netloc} answers {e.code} to its robots.txt: it refuses automated clients")
            _robots[u.netloc] = None
        except OSError as e:     # no answer at all is not a permission
            raise Skipped(f"{u.netloc} could not be reached for its robots.txt ({e})")
    text = _robots[u.netloc]
    if text is None:
        return "no robots.txt"
    ok, rule = robots_allows(text, path)
    if ok:
        return "allowed" + (f" ({rule})" if rule else "")
    if permission:
        return f"closed by robots.txt ({rule}); read with written permission: {permission}"
    raise Skipped(f"robots.txt of {u.netloc} closes this path to automated clients ({rule})")


def fetch(url, permission=None, get=http_get):
    """(body bytes, robots note). Skipped when the site does not allow automated clients."""
    note = check_robots(url, permission, get)
    try:
        return get(url)[0], note
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429):
            raise Skipped(f"{urllib.parse.urlsplit(url).netloc} answers {e.code}: it refuses automated clients")
        raise


# ------------------------------------------------------------------ the kinds
MTN_ICON = {"GreenCircle": 0, "BlueSquare": 1, "BlueBlackSquare": 1, "BlueBlueSquare": 1, "BlackDiamond": 2, "DoubleBlackDiamond": 3, "ExtremeTerrain": 3}


def status_word(s):
    s = (s or "").strip().lower()
    if not s or s in ("unknown", "--"):
        return "unknown"
    if "hors saison" in s or "season" in s:
        return "closed"                  # closed for the season is still a run the resort shows
    if s.startswith(("open", "ouvert", "geöffnet", "offen", "aperto", "groomed")):
        return "open"
    if s.startswith(("pr", "forecast", "expected", "delayed", "hold", "standby", "wind")):
        return "expected"                # announced for today, not open yet
    return "closed"


def parse_mtnpowder(j):
    runs, lifts = [], []
    for a in j.get("MountainAreas", []):
        for t in a.get("Trails", []):
            name = (t.get("Name") or "").strip()
            if not name:
                continue
            r = {"name": name, "rating": MTN_ICON.get(t.get("TrailIcon")), "status": status_word(t.get("StatusEnglish") or t.get("Status")),
                 "area": (a.get("Name") or "").strip()}
            if t.get("TrailIcon") in ("BlueBlackSquare", "BlueBlueSquare"):
                r["bb"] = True
            if t.get("Glades") == "Yes":
                r["glade"] = True
            if r["rating"] is None:
                r["unrated"] = t.get("Difficulty") or t.get("TrailIcon") or ""     # parks, uphill routes: kept, not rated
            runs.append(r)
        for l in a.get("Lifts", []):
            if (l.get("Name") or "").strip():
                lifts.append({"name": l["Name"].strip(), "status": status_word(l.get("StatusEnglish") or l.get("Status")),
                              "type": l.get("LiftType") or "", "area": (a.get("Name") or "").strip()})
    return runs, lifts


def take_mtnpowder(arg, permission, get):
    runs, lifts, urls, notes = [], [], [], []
    for rid in arg.split("+"):
        url = f"https://mtnpowder.com/feed?resortId={int(rid)}"
        body, note = fetch(url, permission, get)
        r, l = parse_mtnpowder(json.loads(body))
        runs += r
        lifts += l
        urls.append(url)
        notes.append(note)
    return {"scheme": "na", "runs": runs, "lifts": lifts, "url": " ".join(urls), "robots": notes[0],
            "what": "the feed behind the resort's own trail report (mtnpowder.com)", "coords": "none"}


L3V_COLOUR = {"#32a071": 0, "#00a0ff": 1, "#d71b0d": 2, "#000": 3, "#000000": 3}
L3V_URL = "https://www.les3vallees.com/fr/live/ouverture-des-pistes-et-remontees"


def parse_les3vallees(page, valleys):
    """Runs and lifts of the named valleys from the 3 Vallées live list. A run is an item with a coloured dot;
    an item without one is a lift."""
    want = {squash(v) for v in valleys}
    h = re.sub(r"<svg[^>]*>.*?</svg>", lambda m: "<dot %s>" % ((re.search(r'<circle[^>]*fill="([^"]+)"', m.group(0)) or [0, ""])[1]), page, flags=re.S)
    tok = re.compile(r'class="prl__state-action-name">\s*([^<]+?)\s*<'                       # valley heading
                     r'|class="prl__state-track-label">\s*(?:<dot ([^>]*)>)?\s*<span class="prl__state-track-label-name">\s*'
                     r'<span class="prl__state-track-label-container">\s*<span>([^<]*)</span>'  # item: dot colour, name
                     r'|class="tag tag--(\w+)">([^<]*)<')                                      # its status tag
    runs, lifts, valley, cur = [], [], None, None
    for m in tok.finditer(h):
        if m.group(1) is not None:
            valley, cur = html.unescape(m.group(1)).strip(), None
        elif m.group(3) is not None:
            cur = None
            if valley is None or squash(re.sub(r"^vall[ée]e (de |des |d')?", "", valley, flags=re.I)) not in want:
                continue
            name, col = html.unescape(m.group(3)).strip(), (m.group(2) or "").strip().lower()
            if not name:
                continue
            if col in L3V_COLOUR:
                cur = {"name": name, "rating": L3V_COLOUR[col], "status": "unknown", "area": valley}
                runs.append(cur)
            elif not col:
                cur = {"name": name.rstrip("."), "status": "unknown", "type": "", "area": valley}
                lifts.append(cur)
            else:                     # a dot in a colour that is not a piste colour (white: a play area or path)
                cur = {"name": name, "rating": None, "unrated": f"dot {col}", "status": "unknown", "area": valley}
                runs.append(cur)
        elif cur is not None and m.group(5).strip():
            cur["status"] = status_word(m.group(5))
            cur = None
    return runs, lifts


def squash(s):
    import unicodedata
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower())


def take_les3vallees(arg, permission, get):
    body, note = fetch(L3V_URL, permission, get)
    runs, lifts = parse_les3vallees(body.decode("utf8", "replace"), arg.split("+"))
    if not runs:
        raise ValueError(f"no runs found for {arg!r}: the valley names are the page's own (Courchevel, Méribel ...), or the page changed")
    return {"scheme": "colour", "runs": runs, "lifts": lifts, "url": L3V_URL, "robots": note,
            "what": "the 3 Vallées live piste list (typed list, one coloured dot per run)", "coords": "none"}


IM_LEVEL = {"very-easy": 0, "easy": 1, "medium": 2, "difficult": 3}
IM_WORDS = [("schwer", 3), ("schwarz", 3), ("mittel", 2), ("rot", 2), ("leicht", 1), ("blau", 1)]


def parse_intermaps(d):
    """As tools/bulk/intermaps_ratings.py reads it: the harder colour when the subtitle names two."""
    runs, lifts = [], []
    for s in d.get("slopes", []):
        p = s.get("popup", {})
        title, sub = (p.get("title") or "").strip(), (s.get("subtitle") or "").lower()
        if not title:
            continue
        lv = 4 if sub.startswith("skirouten") else IM_LEVEL.get(p.get("difficulty"))
        for w, v in IM_WORDS:
            if lv != 4 and w in sub and (lv is None or v > lv):
                lv = v
        r = {"name": title, "rating": lv, "status": status_word(s.get("status") or p.get("status"))}
        if (s.get("number") or "").strip():
            r["number"] = s["number"].strip()
        runs.append(r)
    for s in d.get("lifts", []):
        p = s.get("popup", {})
        if (p.get("title") or "").strip():
            lifts.append({"name": p["title"].strip(), "status": status_word(s.get("status") or p.get("status")), "type": (s.get("subtitle") or "")})
    return runs, lifts


def take_intermaps(arg, permission, get):
    url = f"https://winter.intermaps.com/{arg}/data?lang=de"
    body, note = fetch(url, permission, get)
    runs, lifts = parse_intermaps(json.loads(body))
    return {"scheme": "colour", "runs": runs, "lifts": lifts, "url": url, "robots": note,
            "what": "the data behind the resort's interactive piste map (Intermaps)", "coords": "none"}


GEO_DIFF = {"novice": 0, "easy": 1, "intermediate": 2, "advanced": 3, "expert": 3, "freeride": 4,
            "green": 0, "blue": 1, "red": 2, "black": 3, "route": 4}


def take_geojson(arg, permission, get):
    """A file from the resort. Coordinates are [lon, lat] (WGS 84), as GeoJSON says."""
    g = json.load(open(arg))
    runs = []
    for f in g.get("features", []):
        geo, p = f.get("geometry") or {}, f.get("properties") or {}
        if geo.get("type") not in ("LineString", "MultiLineString") or not p.get("name"):
            continue
        d = p.get("rating", p.get("difficulty"))
        parts = [geo["coordinates"]] if geo["type"] == "LineString" else geo["coordinates"]
        for part in parts:
            r = {"name": str(p["name"]).strip(), "rating": GEO_DIFF.get(d, d) if not isinstance(d, int) else d,
                 "status": status_word(p.get("status")), "coords": [[round(c[0], 6), round(c[1], 6)] for c in part]}
            if p.get("area"):
                r["area"] = p["area"]
            runs.append(r)
    picture = bool(g.get("picture"))
    return {"scheme": g.get("scheme", "colour"), "runs": runs, "lifts": [], "url": g.get("source", os.path.basename(arg)),
            "robots": "a file, nothing fetched",
            "what": g.get("what", "a file of run lines from the resort"),
            "coords": "picture" if picture else "surveyed", "accuracy_m": None if picture else g.get("accuracy_m", 15)}


def take_list(rid, official_dir):
    p = os.path.join(official_dir, f"{rid}.json")
    if not os.path.exists(p):
        raise ValueError(f"no tools/official/{rid}.json: the resort's list was never read for this mountain")
    off = json.load(open(p))
    bb = set(off.get("blue_black", []))
    runs = []
    for n, d in off.get("runs", {}).items():
        r = {"name": n, "rating": d, "status": "unknown"}
        if n in bb:
            r["bb"] = True
        runs.append(r)
    lifts = [{"name": n, "status": "unknown", "type": ""} for n in off.get("lifts", [])]
    return {"scheme": "colour" if off.get("scheme") == "colour" else "na", "runs": runs, "lifts": lifts,
            "url": f"tools/official/{rid}.json", "robots": "a file, nothing fetched", "read_on": off.get("fetched"),
            "what": "the resort's list as stored: " + (off.get("source") or "")[:300], "coords": "none"}


KINDS = {"mtnpowder": take_mtnpowder, "les3vallees": take_les3vallees, "intermaps": take_intermaps, "geojson": take_geojson}


# ------------------------------------------------------------------ putting a snapshot together
def name_key(n):
    return squash(re.sub(r"^\s*\d+[a-z]?\s+(?=\D{3})", "", n))


def merge(parts):
    """One list from several sources. The first source that names a run gives its rating, status and coordinates;
    a later source only adds what is missing (so the stored list fills in runs a live feed leaves out). Two runs of
    one name in the same source are both kept (two areas of a big resort can share a name)."""
    runs, lifts, seen, seen_l = [], [], {}, {}
    for i, p in enumerate(parts):
        mine = set()
        for r in p["runs"]:
            k = name_key(r["name"])
            if k in seen and k not in mine:
                old = seen[k]
                for f in ("rating", "coords", "area", "number"):
                    if old.get(f) is None and r.get(f) is not None:
                        old[f] = r[f]
                        old.setdefault("also_src", []).append(i)
                if old.get("status") == "unknown" and r.get("status") != "unknown":
                    old["status"] = r["status"]
                if r.get("rating") is not None and old.get("rating") is not None and r["rating"] != old["rating"] \
                        and p.get("scheme") == parts[old["src"]].get("scheme"):
                    old.setdefault("other_ratings", []).append({"src": i, "rating": r["rating"]})
                continue
            r = dict(r, src=i)
            runs.append(r)
            seen.setdefault(k, r)
            mine.add(k)
        for l in p["lifts"]:
            k = squash(l["name"])
            if k in seen_l:
                if seen_l[k]["status"] == "unknown":
                    seen_l[k]["status"] = l["status"]
                continue
            l = dict(l, src=i)
            lifts.append(l)
            seen_l[k] = l
    runs.sort(key=lambda r: (r["name"].lower(), r.get("area") or ""))
    lifts.sort(key=lambda l: l["name"].lower())
    return runs, lifts


def take(rid, sources, permission=None, get=http_get, official_dir=None, today=None):
    official_dir = official_dir or os.path.join(HERE, "official")
    parts, log = [], []
    for s in sources:
        kind, _, arg = s.partition(":")
        entry = {"kind": kind, "arg": arg}
        try:
            if kind == "list":
                p = take_list(rid, official_dir)
            elif kind in KINDS:
                p = KINDS[kind](arg, permission, get)
            else:
                raise ValueError(f"unknown kind {kind!r}")
            entry.update({k: p[k] for k in ("what", "url", "robots", "coords", "accuracy_m", "read_on", "scheme") if p.get(k) is not None})
            entry.update({"state": "read", "runs": len(p["runs"]), "lifts": len(p["lifts"])})
            p["scheme"] = p.get("scheme")
            parts.append(p)
        except Skipped as e:
            entry.update({"state": "skipped", "why": str(e)})
            parts.append({"runs": [], "lifts": []})
        except (OSError, ValueError, KeyError) as e:
            entry.update({"state": "failed", "why": f"{type(e).__name__}: {e}"[:300]})
            parts.append({"runs": [], "lifts": []})
        log.append(entry)
    runs, lifts = merge(parts)
    schemes = [p["scheme"] for p in parts if p.get("scheme")]
    return {"id": rid, "taken": today or datetime.date.today().isoformat(), "made_by": "tools/resort_snapshot.py",
            "scheme": schemes[0] if schemes else None,
            "ratings": "na: 0 green, 1 blue, 2 black, 3 double black; colour: 0 green, 1 blue, 2 red, 3 black, 4 ski route",
            "note": "What the resort itself showed on the day. A closed run is still a run. Coordinates marked "
                    "'picture' are not to scale: order and joins only, never distances.",
            "sources": log, "runs": runs, "lifts": lifts}


def default_sources(rid):
    p = os.path.join(HERE, "official", "snapshot_sources.json")
    table = json.load(open(p)) if os.path.exists(p) else {}
    return list(table.get(rid, [])) + ["list"]


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["take", "sources"])
    ap.add_argument("rid", nargs="?")
    ap.add_argument("--source", action="append")
    ap.add_argument("--permission")
    ap.add_argument("--out")
    a = ap.parse_args(argv)
    if a.cmd == "sources":
        p = os.path.join(HERE, "official", "snapshot_sources.json")
        table = json.load(open(p)) if os.path.exists(p) else {}
        print("kinds:", ", ".join(list(KINDS) + ["list"]))
        for rid, s in sorted(table.items()):
            if not rid.startswith("_"):
                print(f"  {rid}: {', '.join(s)}")
        return 0
    if not a.rid:
        ap.error("take needs a mountain id")
    srcs = a.source or default_sources(a.rid)
    if "list" not in srcs and os.path.exists(os.path.join(HERE, "official", f"{a.rid}.json")):
        srcs = srcs + ["list"]
    snap = take(a.rid, srcs, a.permission)
    out = a.out or os.path.join(HERE, "official", f"{a.rid}.snapshot.json")
    with open(out, "w") as f:
        json.dump(snap, f, indent=1, ensure_ascii=False)
        f.write("\n")
    st = {}
    for r in snap["runs"]:
        st[r["status"]] = st.get(r["status"], 0) + 1
    print(f"{a.rid}: {len(snap['runs'])} runs ({', '.join(f'{v} {k}' for k, v in sorted(st.items()))}), {len(snap['lifts'])} lifts, "
          f"{sum(1 for r in snap['runs'] if r.get('coords'))} with coordinates -> {os.path.relpath(out)}")
    for s in snap["sources"]:
        print(f"  {s['state']}: {s['kind']}{':' + s['arg'] if s['arg'] else ''}"
              + (f" ({s['runs']} runs; robots: {s['robots']})" if s["state"] == "read" else f": {s['why']}"))
    return 0 if any(s["state"] == "read" for s in snap["sources"]) else 1


if __name__ == "__main__":
    sys.exit(main())
