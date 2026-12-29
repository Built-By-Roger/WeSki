#!/usr/bin/env python3
"""Find mountains whose sources changed since their map was made, and rank them for a re-check. Docs: docs/MAP_FRESHNESS.md.

usage: python3 tools/freshness_detect.py run [--only id,id] [--slice K/N] [--state FILE] [--md FILE] [--json FILE]
                                             [--issue] [--skip osm,skimap,feeds,usage] [--limit-usage N]
       python3 tools/freshness_detect.py queue [--state FILE] [--md FILE]    rank again from the saved state only
       python3 tools/freshness_detect.py find-skimap [--only id,id]      look up skimap.org area ids that the records
                                             lack (by name, in the mountain's state or country) and write the sure ones

What it asks, for the mountains of today's slice (every mountain once in N days; N = 7 by default):
  osm      OpenStreetMap, only while an owner has switched it on (tools/osm_source.py; while it is off, what was seen
           before is kept and the queue says so): pistes and lifts in the mountain's box edited since the day of its
           last build (ways, or the points of their lines), and how many there are (fewer than the time before means
           some were deleted or lost their tags). One query per mountain, never asked twice; after a refusal the rest
           waits for another day. Its first look at a mountain only records the count.
  skimap   skimap.org's page of the ski area: a winter trail map newer than the one recorded (by year), or a map
           uploaded since the last look. robots.txt is read first (tools/resort_snapshot.py).
  usage    the app's own anonymous totals: /api/heat/<id> (ski days that helped the map) and /api/reports/<id> (map
           mistakes skiers reported since the last full check). Only to rank, and the reports as a reason.
And every day, for every mountain with one:
  feeds    the resort's mtnpowder feed: a run the feed rates harder than our list (a safety reason), a rating that
           changed since the last look, runs on the feed that are not on our list.
And from the freshness record alone (tools/freshness.py), no download:
  season   the recorded trail map is older than the current season once new maps usually appear (1 November in the
           north, 1 June in the south), or no trail map date is recorded; no full hand check yet.

State (what was seen, per mountain) is kept in --state (the workflow keeps it in the Actions cache). The queue is
ranked: safety first (a rating, skier reports), then new data (OpenStreetMap, a trail map, the feed's run list), then
the season and never-checked; inside each, by skier use, then by fame and size (tools/bulk/hand-check-priority.md).
--issue writes the queue into the one open GitHub issue labelled map-recheck (opens it if there is none), with
GITHUB_TOKEN and GITHUB_REPOSITORY. Every request is sent as weski-build. Nothing here changes a map.
"""
import argparse
import datetime
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import freshness as F  # noqa: E402
import osm_source  # noqa: E402
import resort_snapshot as RS  # noqa: E402
from skimap import parse_maps  # noqa: E402

UA = "weski-build"
APP = os.environ.get("APP_URL", "https://skiwithme.builtbyroger.app")
SOUTH = ("Australia", "New Zealand", "Chile", "Argentina", "South Africa", "Lesotho")
# captions of maps that are not the winter trail map (skimap.org also keeps summer, bike, parking and village maps)
NOT_WINTER = re.compile(r"summer|bike|biking|mtb|enduro|hik|walk|sommer|été|ete\b|estate|verano|wander|trail running|golf|"
                        r"parking|village (?:map|guide)|lodging|activit|\bart\b|nordic|cross[- ]country|\bxc\b|snowshoe|tubing|"
                        r"zip ?line|uphill|touring|ascent|trail network|master plan|grooming|webcam", re.I)
TIER = {"feed_harder": 0, "feed_changed": 0, "reports": 0, "osm": 1, "skimap": 1, "feed_new": 1, "season": 2}
TIER_NAME = ["safety", "new data", "season or never checked"]


def now_iso():
    return F.today()


# ------------------------------------------------------------------ network (replaced in the tests)
def http(url, data=None, timeout=180):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def polite(fn, tries=4, wait=30, sleep=time.sleep):
    """Run fn(); on 429/503/504 or a dropped connection wait longer each time. Raises the last error."""
    for k in range(tries):
        try:
            return fn()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 502, 503, 504) or k == tries - 1:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if k == tries - 1:
                raise
        sleep(wait * (2 ** k))


# ------------------------------------------------------------------ OpenStreetMap
def overpass_query(bbox, since):
    w, s, e, n = bbox
    return (f'[out:json][timeout:120][bbox:{s},{w},{n},{e}];'
            '(way["piste:type"];way["aerialway"];)->.a;'
            '.a out count;'
            f'way.a(newer:"{since}T00:00:00Z")->.w;'
            f'node(w.a)(newer:"{since}T00:00:00Z")->.n;'
            'way.a(bn.n)->.m;'
            '(.w;.m;);out tags;')


def parse_overpass(j):
    """(count of piste and lift ways, [{id, name, kind}] edited since)."""
    count, changed = None, []
    for el in j.get("elements", []):
        if el.get("type") == "count":
            count = int((el.get("tags") or {}).get("ways", 0))
        elif el.get("type") == "way":
            t = el.get("tags") or {}
            kind = "lift" if "aerialway" in t else "run"
            changed.append({"id": el["id"], "name": t.get("name") or t.get("piste:name") or "", "kind": kind})
    return count, changed


def check_osm(rid, rec, cfg, st, get=None, today=None):
    since = (rec.get("osm") or {}).get("built")
    bbox = (cfg or {}).get("osm_bbox")
    if not since or not bbox:
        return {"checked": today or now_iso(), "error": "no build date or no box"}
    count, changed = parse_overpass((get or osm_source.ask_json)(overpass_query(bbox, since)))
    prev = st.get("osm") or {}
    out = {"checked": today or now_iso(), "since": since, "count": count, "changed": changed[:200],
           "n_changed": len(changed)}
    # the count to compare with is the one seen while the build was still the same
    base = prev.get("base_count") if prev.get("since") == since else None
    out["base_count"] = base if base is not None else count
    return out


# ------------------------------------------------------------------ skimap.org
def winter_maps(maps):
    return [(int(y), m, c) for y, m, c in maps if not NOT_WINTER.search(c or "")]


def check_skimap(rid, rec, st, get=None, today=None):
    area = (rec.get("trail_map") or {}).get("skimap_area")
    if not area:
        return {"checked": today or now_iso(), "error": "no skimap.org area id recorded"}
    url = f"https://skimap.org/skiareas/view/{int(area)}"
    if get is None:
        body, _ = RS.fetch(url)
        html = body.decode("utf8", "replace")
    else:
        html = get(url)
    every = parse_maps(html)
    maps = winter_maps(every)
    prev = st.get("skimap") or {}
    seen = prev.get("seen")
    new_ids = list(prev.get("new") or []) + [{"id": m, "year": y, "found": today or now_iso()}
                                             for y, m, _ in maps if seen is not None and m not in seen]
    return {"checked": today or now_iso(), "area": area, "newest": newest_map(every),
            "maps": [list(m) for m in every[:60]],
            "seen": sorted({m for _, m, _ in maps} | set(seen or [])), "new": new_ids}


def newest_map(every):
    maps = winter_maps(every)
    best = max(maps, key=lambda x: (x[0], int(x[1]))) if maps else None
    return list(best) if best else None


# ------------------------------------------------------------------ resort feeds
def official_runs(rid):
    off = F.load_json(os.path.join(HERE, "official", f"{rid}.json"), {}) or {}
    runs = off.get("runs") if isinstance(off.get("runs"), dict) else {}
    known = {RS.name_key(n) for n in runs}
    for k in ("same_as", "confirm", "hide", "rename", "map_names", "not_same", "skipped", "missing"):
        v = off.get(k)
        if isinstance(v, dict):
            known |= {RS.name_key(n) for n in v} | {RS.name_key(str(x)) for x in v.values() if isinstance(x, str)}
        elif isinstance(v, list):
            known |= {RS.name_key(str(n)) for n in v}
    return {RS.name_key(n): (n, lv) for n, lv in runs.items() if isinstance(lv, int)}, known


def check_feed(rid, rec, st, take=None, today=None):
    ids = [f["id"] for f in rec.get("feed") or [] if f.get("kind") == "mtnpowder"]
    if not ids:
        return None
    take = take or (lambda arg: RS.take_mtnpowder(arg, None, RS.http_get))
    part = take("+".join(ids))
    ours, known = official_runs(rid)
    prev = (st.get("feed") or {}).get("ratings") or {}
    # a change is kept (with the day it was seen) until the stored list is read again after it
    changed = list((st.get("feed") or {}).get("changed") or [])
    by, names = {}, {}
    for r in part["runs"]:
        if r.get("rating") is not None:
            k = RS.name_key(r["name"])
            by.setdefault(k, set()).add(r["rating"])
            names.setdefault(k, r["name"])
    # two runs of one name (two areas) are compared as the set of their ratings; "harder" only when every one is
    ratings, harder, new = {k: sorted(v) for k, v in by.items()}, [], []
    for k, rs in ratings.items():
        if k in ours:
            name, lv = ours[k]
            if min(rs) > lv:
                harder.append({"run": name, "ours": lv, "feed": min(rs)})
        elif k not in known:
            new.append(names[k])
        if k in prev and prev[k] != rs:
            changed.append({"run": names[k], "was": prev[k], "now": rs, "found": today or now_iso()})
    return {"checked": today or now_iso(), "ids": ids, "ratings": ratings, "harder": harder, "changed": changed,
            "new": sorted(set(new)), "runs": len(part["runs"])}


# ------------------------------------------------------------------ the app's own totals
def check_usage(rid, rec, get=None, today=None):
    get = get or (lambda path: json.loads(polite(lambda: http(APP + path, timeout=30), tries=2, wait=5)))
    heat = get(f"/api/heat/{rid}") or {}
    reps = get(f"/api/reports/{rid}") or []
    after = (rec.get("hand_check") or {}).get("date") or ""
    def day(r):
        a = r.get("at")
        if isinstance(a, (int, float)):
            return datetime.datetime.fromtimestamp(a / 1000, datetime.UTC).date().isoformat()
        return str(a or "")[:10]
    newer = [r for r in reps if isinstance(r, dict) and day(r) > after]
    return {"checked": today or now_iso(), "days": int(heat.get("days") or 0), "reports": len(newer),
            "reports_all": len(reps)}


# ------------------------------------------------------------------ season
def season_start(today, south):
    """The start year of the season whose new maps should be out by today."""
    y, m = int(today[:4]), int(today[5:7])
    if south:
        return y if m >= 6 else y - 1
    return y if m >= 11 else y - 1


def map_start(tm):
    s = (tm or {}).get("season")
    if s:
        return int(s[:4])
    y = (tm or {}).get("year")
    return int(y) if y else None


# ------------------------------------------------------------------ reasons and ranking
def reasons(rec, st, region="", today=None):
    """[(kind, text)] why this mountain should be checked again, from its record and what the detectors saw."""
    today = today or now_iso()
    out = []
    built = (rec.get("osm") or {}).get("built") or ""
    last = (rec.get("hand_check") or {}).get("date") or ""
    fd = st.get("feed") or {}
    feed_read = max([f.get("read_on") or "" for f in rec.get("feed") or []] + [(rec.get("ratings") or {}).get("fetched") or ""])
    if fd and fd.get("checked", "") > feed_read:
        if fd.get("harder"):
            out.append(("feed_harder", "resort feed rates " + ", ".join(
                f"{h['run']} {h['feed']} (our list {h['ours']})" for h in fd["harder"][:4])
                + (f" and {len(fd['harder']) - 4} more" if len(fd["harder"]) > 4 else "") + " harder"))
        ch = [c for c in fd.get("changed") or [] if c.get("found", "") > feed_read]
        if ch:
            out.append(("feed_changed", "feed rating changed: " + ", ".join(
                f"{c['run']} {'/'.join(map(str, c['was']))}→{'/'.join(map(str, c['now']))}" for c in ch[:4])))
        if fd.get("new"):
            out.append(("feed_new", f"{len(fd['new'])} runs on the resort feed not on our list ("
                        + ", ".join(fd["new"][:3]) + (", ..." if len(fd["new"]) > 3 else "") + ")"))
    us = st.get("usage") or {}
    if us.get("reports"):
        out.append(("reports", f"{us['reports']} skier map reports since the last full check"))
    o = st.get("osm") or {}
    if o.get("since") and o.get("since") == built and o.get("count") is not None:
        n = o.get("n_changed") or 0
        if n:
            names = sorted({c["name"] for c in o.get("changed", []) if c.get("name")})
            lifts = sum(1 for c in o.get("changed", []) if c.get("kind") == "lift")
            out.append(("osm", f"OpenStreetMap: {n} pistes/lifts edited since the build of {built}"
                        + (f" ({lifts} lifts)" if lifts else "")
                        + (": " + ", ".join(names[:4]) + (", ..." if len(names) > 4 else "") if names else "")))
        if o.get("base_count") is not None and o["count"] < o["base_count"]:
            out.append(("osm", f"OpenStreetMap: {o['base_count'] - o['count']} pistes/lifts deleted or untagged since {built}"))
    tm = rec.get("trail_map") or {}
    rec_start = map_start(tm)
    sk = st.get("skimap") or {}
    nw = newest_map(sk["maps"]) if sk.get("maps") else sk.get("newest")   # the filter of today, on the list kept
    if nw and rec_start is not None and int(nw[0]) > rec_start and str(nw[1]) != str(tm.get("skimap_map") or ""):
        out.append(("skimap", f"newer trail map on skimap.org: {nw[0]} (map {nw[1]}{', ' + nw[2] if nw[2] else ''}); ours is {tm.get('season') or tm.get('year')}"))
    else:
        up = [x for x in sk.get("new") or [] if x.get("found", "") > (tm.get("read_on") or "")
              and (rec_start is None or int(x.get("year") or 0) >= rec_start)]
        if up:
            out.append(("skimap", "trail map uploaded to skimap.org since the last look: "
                        + ", ".join(f"map {x['id']} ({x['year']})" for x in up[:3])))
    south = any(c in region for c in SOUTH)
    want = season_start(today, south)
    bits = []
    if rec_start is None:
        bits.append("no trail map season recorded" + (f" (newest on skimap.org: {nw[0]}, map {nw[1]})" if nw else ""))
    elif rec_start < want and not any(k == "skimap" for k, _ in out):
        bits.append(f"trail map is {tm.get('season') or tm.get('year')}, the season is {want}-{(want + 1) % 100:02d}"
                    if not south else f"trail map is {tm.get('season') or tm.get('year')}, the season is {want}")
    if not last:
        bits.append("no full hand check yet")
    elif (rec.get("aerial") or {}).get("source") and not (rec.get("aerial") or {}).get("date"):
        bits.append("no aerial check yet")
    if bits:
        out.append(("season", "; ".join(bits)))
    return out


def fame_order():
    """{id: rank} from the order table in hand-check-priority.md, then by size (runs + 3 x lifts)."""
    rank = {}
    try:
        text = open(os.path.join(HERE, "bulk", "hand-check-priority.md")).read()
        for m in re.finditer(r"^\| (\d+) \| [^|]*\(`([^`]+)`\)", text, re.M):
            rank.setdefault(m.group(2), int(m.group(1)))
    except OSError:
        pass
    rest = sorted((e for e in F.index() if e["id"] not in rank), key=lambda e: -((e.get("trails") or 0) + 3 * (e.get("lifts") or 0)))
    for e in rest:
        rank[e["id"]] = len(rank) + 1
    return rank


def rank(recs, state, regions, fame, busy=None, today=None):
    rows = []
    for rid, rec in recs.items():
        rs = reasons(rec, state.get(rid) or {}, regions.get(rid, ""), today)
        if not rs:
            continue
        us = (state.get(rid) or {}).get("usage") or {}
        use = (us.get("days") or 0) + 10 * (us.get("reports") or 0)
        tier = min(TIER[k] for k, _ in rs)
        rows.append({"id": rid, "name": rec.get("name"), "tier": tier, "use": use, "fame": fame.get(rid, 99999),
                     "reasons": [t for _, t in sorted(rs, key=lambda x: TIER[x[0]])], "kinds": sorted({k for k, _ in rs}),
                     "last_check": (rec.get("hand_check") or {}).get("date"), "busy": (busy or {}).get(rid)})
    rows.sort(key=lambda r: (r["tier"], -r["use"], r["fame"], r["id"]))
    return rows


def esc(s):
    return str(s or "").replace("|", "/").replace("\n", " ")


def markdown(rows, state, today, top=100, note=""):
    by = {t: sum(1 for r in rows if r["tier"] == t) for t in range(3)}
    looked = {k: sum(1 for s in state.values() if (s.get(k) or {}).get("checked")) for k in ("osm", "skimap", "feed", "usage")}
    L = [f"# Map re-check queue ({today})", "",
         "Made by `tools/freshness_detect.py` (the \"Map freshness\" workflow). How to work it: `docs/MAP_FRESHNESS.md`. "
         "Take a mountain from the top that has no pull request beside it, read the \"Standing rules\" in "
         "`tools/bulk/hand-check-method.md` (new rules apply at once, without asking), run `python3 tools/recheck.py <id>`, "
         "and follow the checklist there. A mountain leaves the queue when its freshness record "
         "(`tools/freshness/<id>.json`) shows the newer build, trail map and full check.", "",
         f"**{len(rows)} mountains to check:** {by[0]} for safety (ratings, skier reports), {by[1]} with new data "
         f"(OpenStreetMap, trail map, feed), {by[2]} for the season or never fully checked.", "",
         f"Looked at so far: OpenStreetMap {looked['osm']}, skimap.org {looked['skimap']}, feeds {looked['feed']}, "
         f"skier totals {looked['usage']} mountains (each mountain once a week).", ""]
    if note:
        L += [note, ""]
    L += ["| # | Mountain | Why | Skier use | Last full check | Being checked |", "| --- | --- | --- | --- | --- | --- |"]
    for i, r in enumerate(rows[:top], 1):
        L.append(f"| {i} | {esc(r['name'])} (`{r['id']}`) | {esc(' · '.join(r['reasons']))} | {r['use'] or '-'} | "
                 f"{r['last_check'] or 'never'} | {r['busy'] or ''} |")
    if len(rows) > top:
        L += ["", f"...and {len(rows) - top} more (the full list is in the run's files, `recheck-queue.md`)."]
    return "\n".join(L) + "\n"


# ------------------------------------------------------------------ GitHub (the issue, and what is in progress)
def gh(method, path, body=None):
    tok, repo = os.environ.get("GITHUB_TOKEN"), os.environ.get("GITHUB_REPOSITORY")
    if not tok or not repo:
        raise SystemExit("GITHUB_TOKEN and GITHUB_REPOSITORY are needed")
    url = f"https://api.github.com/repos/{repo}{path}"
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json",
                                          "User-Agent": UA, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"null")


def busy_from_prs():
    """{id: "#123"} for mountains whose card or freshness record an open pull request changes."""
    out = {}
    try:
        for page in range(1, 4):
            prs = gh("GET", f"/pulls?state=open&per_page=100&page={page}")
            for pr in prs:
                for fp in range(1, 4):
                    files = gh("GET", f"/pulls/{pr['number']}/files?per_page=100&page={fp}")
                    for f in files:
                        m = re.match(r"tools/(?:cards|freshness)/([a-z0-9-]+)\.(?:md|json)$", f["filename"])
                        if m:
                            out.setdefault(m.group(1), f"#{pr['number']}")
                    if len(files) < 100:
                        break
            if len(prs) < 100:
                break
    except (urllib.error.URLError, SystemExit) as e:
        print(f"open pull requests not read: {e}", file=sys.stderr)
    return out


LABEL = "map-recheck"
TITLE = "Map re-check queue"


def write_issue(body):
    if len(body) > 60000:
        body = body[:60000] + "\n\n(cut: the full list is in the run's files)\n"
    try:
        gh("POST", "/labels", {"name": LABEL, "color": "0e8a16", "description": "Mountains whose sources changed: re-check queue (docs/MAP_FRESHNESS.md)"})
    except urllib.error.HTTPError:
        pass                                  # already there
    found = gh("GET", f"/issues?state=open&labels={LABEL}&per_page=10")
    if found:
        gh("PATCH", f"/issues/{found[0]['number']}", {"body": body, "title": TITLE})
        return found[0]["number"]
    return gh("POST", "/issues", {"title": TITLE, "body": body, "labels": [LABEL]})["number"]


# ------------------------------------------------------------------ skimap.org area ids the records lack
def squash(s):
    import unicodedata
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\b(ski|area|resort|mountain|mount|mt|the|station|de|ski-?gebiet|skigebiet|domaine|skiing)\b", " ", s)
    return " ".join(re.sub(r"[^a-z0-9]+", " ", s).split())


def pick_area(name, areas):
    """The one skimap.org area whose name is the mountain's, or None when unsure."""
    want = squash(name)
    exact = [i for i, n in areas if squash(n) == want]
    if len(set(exact)) == 1:
        return exact[0]
    words = set(want.split())
    near = [i for i, n in areas if words and words <= set(squash(n).split())]
    return near[0] if len(set(near)) == 1 else None


def find_skimap(recs, only=None, pause=2.0, page=None):
    import skimap as SK
    page = page or SK.page
    cache = {}

    def get(path):
        if path not in cache:
            cache[path] = page(path)
            time.sleep(pause)
        return cache[path]

    def regions(rid):
        return re.findall(r'regions/view/(\d+)">([^<]+)', get(f"/regions/view/{rid}"))

    top = {}
    for r in (187, 36, 1, 2, 3, 4):
        for i, n in regions(r):
            top.setdefault(n.strip().lower(), i)
    found = {}
    for e in F.index():
        rid = e["id"]
        if (only and rid not in only) or (recs[rid].get("trail_map") or {}).get("skimap_area"):
            continue
        parts = [x.strip() for x in (e.get("region") or "").split(",")]
        reg = next((top[p.lower()] for p in parts if p.lower() in top), None)
        if not reg:
            continue
        areas = re.findall(r'skiareas/view/(\d+)">([^<]+)<', get(f"/regions/view/{reg}"))
        if not areas:   # a country lists its areas under its regions
            for sub, _ in regions(reg)[:40]:
                areas += re.findall(r'skiareas/view/(\d+)">([^<]+)<', get(f"/regions/view/{sub}"))
        hit = pick_area(e["name"], areas)
        if hit:
            found[rid] = hit
    return found


# ------------------------------------------------------------------ the run
def in_slice(i, k, n):
    return i % n == k


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["run", "queue", "find-skimap"])
    ap.add_argument("--only")
    ap.add_argument("--slice", help="K/N: the mountains whose place in index.json is K modulo N (default: today's of 7)")
    ap.add_argument("--state", default=os.path.join("/tmp", "freshness-state.json"))
    ap.add_argument("--md")
    ap.add_argument("--json")
    ap.add_argument("--issue", action="store_true")
    ap.add_argument("--skip", default="")
    ap.add_argument("--pause", type=float, default=float(os.environ.get("FRESHNESS_PAUSE", "3")))
    ap.add_argument("--max-minutes", type=float, default=150)
    a = ap.parse_args(argv)
    today = now_iso()
    skip = set(filter(None, a.skip.split(",")))
    state = F.load_json(a.state, {}) or {}
    recs = F.records()
    idx = F.index()
    regions = {e["id"]: e.get("region", "") for e in idx}
    start = time.time()
    osm_off, refused = osm_source.off_reason(), ""
    if a.cmd == "find-skimap":
        found = find_skimap(recs, set(a.only.split(",")) if a.only else None, a.pause)
        d = F.DIR
        for rid, area in sorted(found.items()):
            rec = F.load_json(F.path_of(rid, d)) or recs[rid]
            rec.setdefault("trail_map", {})["skimap_area"] = area
            F.write(rec, d)
            print(f"{rid}: skimap.org area {area}")
        print(f"{len(found)} area ids written")
        return 0
    if a.cmd == "run":
        if a.only:
            todo = [x for x in a.only.split(",") if x in recs]
        else:
            k, n = (map(int, a.slice.split("/")) if a.slice else (datetime.date.fromisoformat(today).toordinal() % 7, 7))
            todo = [e["id"] for i, e in enumerate(idx) if in_slice(i, k, n)]
        print(f"{len(todo)} mountains in this run; feeds for every mountain that has one")
        osm_fail = 0
        if osm_off and "osm" not in skip:
            print(osm_off)
            skip.add("osm")
        for rid in todo:
            if (time.time() - start) / 60 > a.max_minutes:
                print("time limit reached: the rest waits for the next run")
                break
            st = state.setdefault(rid, {})
            cfg = F.load_json(os.path.join(HERE, "resorts", f"{rid}.json"), {})
            if "osm" not in skip and osm_fail < 5:
                try:
                    st["osm"] = check_osm(rid, recs[rid], cfg, st, today=today)
                    osm_fail = 0
                except osm_source.Refused as e:
                    refused = str(e)
                    print(f"{rid}: {refused}")
                    skip.add("osm")
                except (Exception, osm_source.OsmError) as e:   # noqa: BLE001 - one mountain's failure must not stop the run
                    osm_fail += 1
                    print(f"{rid}: OpenStreetMap not read ({type(e).__name__}: {str(e)[:120]})")
                time.sleep(a.pause)
            if "skimap" not in skip:
                try:
                    st["skimap"] = check_skimap(rid, recs[rid], st, today=today)
                except RS.Skipped as e:
                    print(f"{rid}: skimap.org skipped ({e})")
                except Exception as e:        # noqa: BLE001
                    print(f"{rid}: skimap.org not read ({type(e).__name__}: {str(e)[:120]})")
                time.sleep(a.pause)
            if "usage" not in skip:
                try:
                    st["usage"] = check_usage(rid, recs[rid], today=today)
                except Exception as e:        # noqa: BLE001
                    print(f"{rid}: skier totals not read ({type(e).__name__}: {str(e)[:120]})")
            line = ", ".join(f"{k} {'ok' if not (st.get(k) or {}).get('error') else st[k]['error']}" for k in ("osm", "skimap", "usage") if k in st and k not in skip)
            print(f"{rid}: {line}")
        if "feeds" not in skip:
            for rid, rec in recs.items():
                if a.only and rid not in todo:
                    continue
                try:
                    f = check_feed(rid, rec, state.get(rid) or {}, today=today)
                    if f:
                        state.setdefault(rid, {})["feed"] = f
                        print(f"{rid}: feed {f['runs']} runs, {len(f['harder'])} harder, {len(f['changed'])} changed, {len(f['new'])} new")
                except RS.Skipped as e:
                    print(f"{rid}: feed skipped ({e})")
                except Exception as e:        # noqa: BLE001
                    print(f"{rid}: feed not read ({type(e).__name__}: {str(e)[:120]})")
        os.makedirs(os.path.dirname(os.path.abspath(a.state)), exist_ok=True)
        with open(a.state, "w") as fh:
            json.dump(state, fh, ensure_ascii=False)
    busy = busy_from_prs() if a.issue else {}
    rows = rank(recs, state, regions, fame_order(), busy, today)
    note = ("**OpenStreetMap is not being checked for new edits:** its source waits for an owner's yes "
            "(`docs/MAP_FRESHNESS.md`). Edits found before that still count.") if osm_off else (
            f"**OpenStreetMap was not read for every mountain in this run.** {refused}" if refused else "")
    md = markdown(rows, state, today, note=note)
    if a.md:
        open(a.md, "w").write(markdown(rows, state, today, top=len(rows), note=note))
    if a.json:
        json.dump(rows, open(a.json, "w"), indent=1, ensure_ascii=False)
    if a.issue:
        print(f"queue written to issue #{write_issue(md)}")
    print("\n".join(md.splitlines()[:40]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
