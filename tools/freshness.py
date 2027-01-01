#!/usr/bin/env python3
"""The freshness record: for every mountain, each source its map was made from and when. Docs: docs/MAP_FRESHNESS.md.

usage: python3 tools/freshness.py seed                    write a record for every mountain that has none
       python3 tools/freshness.py sync [<id> ...]         bring records up to date from the repository (dates only move forward)
       python3 tools/freshness.py show <id>               print one record
       python3 tools/freshness.py set <id> key=value ...  record a source by hand, for example
             trail_map.season=2026-27 trail_map.url=https://... trail_map.read_on=2026-12-20
             aerial.date=2026-12-20 aerial.source=naip hand_check.date=2026-12-20 hand_check.note="#620"
             question+="Is Rob Roy open this season?"    (question-="..." removes one)
       python3 tools/freshness.py check                   every built mountain has a valid record (the tests run this)

One file per mountain, tools/freshness/<id>.json, so sessions working on different mountains never touch the same
file. Fields (a date is YYYY-MM-DD, null when not known):
  trail_map   the resort's own trail map the ratings and runs were read from: season ("2026-27"), or year when the
              map gives only one, source (what it was), url, skimap_area (skimap.org ski area id), skimap_map
              (skimap.org map id, when read from there), read_on
  feed        the resort's own run list or feed: [{kind, id, read_on}] (mtnpowder today)
  ratings     tools/official/<id>.json: source and fetched
  osm         built: the day of the OpenStreetMap data in the last build (the score card's "Built" date)
  terrain     source: the terrain survey (from the resort config)
  aerial      date and source (naip, swiss, ign, at, gsi) of the last aerial-photo check, null if never
  hand_check  date and note of the last full hand check (tools/bulk/hand-check-method.md), null if never
  questions   what is still open and only the owner can decide
`sync` reads the repository (official json, resort config, score card, the checklist row) and moves a section
forward only when the repository has a newer date; what a session typed with `set` is kept.
"""
import datetime
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIR = os.environ.get("WESKI_FRESHNESS_DIR") or os.path.join(HERE, "freshness")   # the tests point it elsewhere
SECTIONS = ("trail_map", "feed", "ratings", "osm", "terrain", "aerial", "hand_check")
# a section's date field: sync replaces the section only when the repository's date is newer
DATE_OF = {"trail_map": "read_on", "ratings": "fetched", "osm": "built", "aerial": "date", "hand_check": "date"}
DATE = re.compile(r"^\d{4}-\d\d-\d\d$")


def today():
    return os.environ.get("WESKI_TODAY") or datetime.date.today().isoformat()


def load_json(p, default=None):
    try:
        with open(p) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


# ------------------------------------------------------------------ reading what the repository already says
def season_of(text):
    """(season "2025-26", start year) or (None, year) or (None, None) from a source line. A date (2026-12-14) is
    not a season; "2025-26" and "2025/26" are; a lone year is the year the map was printed."""
    text = text or ""
    for m in re.finditer(r"(?<!\d)(20\d\d)\s*[-–/]\s*(\d\d)(?![\d-])", text):
        a, b = int(m.group(1)), int(m.group(2))
        if b == (a + 1) % 100:
            return f"{a}-{b:02d}", a
    clean = re.sub(r"20\d\d-\d\d-\d\d", " ", text)
    ys = [int(y) for y in re.findall(r"(?<![\d.])(20\d\d|19\d\d)(?!\d)", clean)]
    return (None, max(ys)) if ys else (None, None)


def skimap_map_of(text):
    m = re.search(r"skimap\.org(?:/skimaps/view/|\s+map\s+|\s+)(\d{3,6})", text or "")
    return m.group(1) if m else None


def mtnpowder_ids(cfg, official, snapshot_sources):
    ids = []
    feed = (cfg or {}).get("ratings_feed") or {}
    if "mtnpowder" in feed:
        ids += [str(x) for x in (feed["mtnpowder"] if isinstance(feed["mtnpowder"], list) else [feed["mtnpowder"]])]
    m = re.search(r"mtnpowder\.com resortId (\d+(?:\s*(?:,|\+|and)\s*\d+)*)", (official or {}).get("source", ""))
    if m:
        ids += re.findall(r"\d+", m.group(1))
    for s in snapshot_sources or []:
        if s.startswith("mtnpowder:"):
            ids += s.split(":", 1)[1].split("+")
    return list(dict.fromkeys(ids))


AERIAL_SRC = {"USA": "naip", "Switzerland": "swiss", "France": "ign", "Austria": "at", "Japan": "gsi"}


def checklist_rows(path=None):
    """{mountain name: row text} from "Where each mountain stands" in docs/MOUNTAIN_CHECKLIST.md."""
    rows = {}
    try:
        text = open(path or os.path.join(ROOT, "docs", "MOUNTAIN_CHECKLIST.md")).read()
    except OSError:
        return rows
    part = text.split("## Where each mountain stands", 1)[-1]
    for line in part.splitlines():
        if line.startswith("| ") and not line.startswith(("| Mountain", "| ---")):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            name = re.sub(r"\s*\(`[^`]+`\)\s*$", "", cells[0])
            rows[name] = " | ".join(cells[1:])
    return rows


def done_table(path=None):
    """{mountain name: "Full check <date> ..." text} from the done table in tools/bulk/hand-check-priority.md, in
    the same words as a checklist row, so hand_check_of reads both."""
    out = {}
    try:
        text = open(path or os.path.join(HERE, "bulk", "hand-check-priority.md")).read()
    except OSError:
        return out
    part = text.split("## How the order was chosen", 1)[0]
    for line in part.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 3 and re.match(r"\d{4}-\d\d-\d\d", cells[1]):
            out[cells[0]] = f"Full check {cells[1][:10]} | {cells[1]} | {cells[2]}"
    return out


def clauses(text):
    """Split at | and at ; or '. ' outside brackets."""
    out, cur, depth = [], "", 0
    for i, ch in enumerate(text):
        depth += (ch == "(") - (ch == ")")
        if ch == "|" or (depth <= 0 and (ch == ";" or (ch == "." and text[i + 1:i + 2] == " "))):
            out.append(cur.strip(" ."))
            cur, depth = "", 0
        else:
            cur += ch
    return [c for c in out + [cur.strip(" .")] if c]


def hand_check_of(row):
    """(date, aerial done?, open questions) from a checklist row."""
    dates = re.findall(r"Full check (\d{4}-\d\d-\d\d)", row or "")
    if not dates:
        return None, False, []
    d = max(dates)
    tail = row[row.find("Full check " + d):]
    aerial = bool(re.search(r"aerial[- ](?:photo )?check (?:\([\w ]+\) )?(?:done|run\b)", tail, re.I)) and \
        not re.search(r"aerial[- ](?:photo )?check (?:\([\w ]+\) )?(?:is )?(?:still to do|not run|not finished|was cut off)", tail, re.I)
    qs = [q[-240:] for q in dict.fromkeys(c for c in clauses(tail) if re.search(r"\bowner to (?:look|decide)", c, re.I))]
    return d, aerial, qs


def derive(rid, entry, rows=None, snapshot_sources=None, done=None):
    """What the repository says about one mountain's sources today."""
    cfg = load_json(os.path.join(HERE, "resorts", f"{rid}.json"), {})
    off = load_json(os.path.join(HERE, "official", f"{rid}.json"))
    if not isinstance(off, dict):
        off = None
    card = ""
    try:
        card = open(os.path.join(HERE, "cards", f"{rid}.md")).read(600)
    except OSError:
        pass
    built = re.search(r"Built (\d{4}-\d\d-\d\d)", card)
    src = (off or {}).get("source", "")
    fetched = (off or {}).get("fetched") if DATE.match(str((off or {}).get("fetched", ""))) else None
    feeds = mtnpowder_ids(cfg, off, (snapshot_sources or {}).get(rid))
    is_feed = "mtnpowder" in src.lower() or "feed" in src.lower()
    season, year = (None, None) if is_feed else season_of(src)
    country = (entry.get("region") or "").split(",")[-1].strip()
    out = {
        "trail_map": {"season": season, "year": year if not season else None,
                      "source": None if is_feed or not src else src[:300],
                      "url": None, "skimap_area": str(((cfg.get("openskimap") or {}).get("skimap")) or "") or None,
                      "skimap_map": None if is_feed else skimap_map_of(src),
                      "read_on": None if is_feed or not src else fetched},
        "feed": [{"kind": "mtnpowder", "id": f, "read_on": fetched if is_feed else None} for f in feeds],
        "ratings": {"source": src[:300], "fetched": fetched} if off else None,
        "osm": {"built": built.group(1) if built else None},
        "terrain": {"source": cfg.get("terrain_source")},
        "aerial": {"date": None, "source": AERIAL_SRC.get(country)},
        "hand_check": {"date": None, "note": None},
        "questions": [],
    }
    rows = rows if rows is not None else checklist_rows()
    row = " ".join(x for x in (rows.get(entry.get("name")), rows.get(cfg.get("name")),
                                 (done or {}).get(entry.get("name"))) if x)
    d, aerial, qs = hand_check_of(row)
    if d:
        out["hand_check"] = {"date": d, "note": "docs/MOUNTAIN_CHECKLIST.md row"}
        if aerial:
            out["aerial"]["date"] = d
        out["questions"] = qs
    return out


# ------------------------------------------------------------------ the record
def new_record(rid, entry, derived):
    r = {"id": rid, "name": entry.get("name")}
    r.update(derived)
    r["made_by"] = f"tools/freshness.py seed {today()} (from tools/official, tools/resorts, tools/cards and docs/MOUNTAIN_CHECKLIST.md)"
    return r


def newer(a, b):
    """True when date a is after date b (None is older than any date)."""
    return bool(a) and (not b or a > b)


def merge(rec, derived):
    """Move each section forward when the repository's date is newer; fill what is empty; keep what was typed."""
    changed = []
    for s in SECTIONS:
        new, old = derived.get(s), rec.get(s)
        if s == "feed":
            by = {(f["kind"], f["id"]): f for f in (old or [])}
            for f in new or []:
                k = (f["kind"], f["id"])
                if k not in by:
                    by[k] = f
                    changed.append(s)
                elif newer(f.get("read_on"), by[k].get("read_on")):
                    by[k]["read_on"] = f["read_on"]
                    changed.append(s)
            rec[s] = list(by.values())
            continue
        if new is None:
            continue
        if old is None:
            rec[s] = new
            changed.append(s)
            continue
        k = DATE_OF.get(s)
        if k and newer(new.get(k), old.get(k)):
            # a newer source replaces the section, but a field the session typed and the repository does not know stays
            rec[s] = {**old, **{f: v for f, v in new.items() if v is not None or f == k}}
            changed.append(s)
        else:
            for f, v in new.items():
                if old.get(f) in (None, "") and v not in (None, ""):
                    old[f] = v
                    changed.append(s)
    for q in derived.get("questions") or []:
        if q not in rec.setdefault("questions", []):
            rec["questions"].append(q)
            changed.append("questions")
    return sorted(set(changed))


def path_of(rid, d=None):
    return os.path.join(d or DIR, f"{rid}.json")


def write(rec, d=None):
    os.makedirs(d or DIR, exist_ok=True)
    with open(path_of(rec["id"], d), "w") as f:
        json.dump(rec, f, indent=1, ensure_ascii=False)
        f.write("\n")


def index():
    return load_json(os.path.join(ROOT, "public", "data", "index.json"), [])


def records(d=None, sync=True):
    """{id: record} for every built mountain, brought up to date in memory (nothing written)."""
    rows, snaps, done = checklist_rows(), load_json(os.path.join(HERE, "official", "snapshot_sources.json"), {}), done_table()
    out = {}
    for e in index():
        rid = e["id"]
        rec = load_json(path_of(rid, d))
        der = derive(rid, e, rows, snaps, done) if (sync or rec is None) else None
        if rec is None:
            rec = new_record(rid, e, der)
        elif sync:
            merge(rec, der)
        out[rid] = rec
    return out


def validate(rec):
    errs = []
    for s in SECTIONS:
        if s not in rec:
            errs.append(f"missing {s}")
    for s, k in DATE_OF.items():
        v = (rec.get(s) or {}).get(k)
        if v is not None and not DATE.match(str(v)):
            errs.append(f"{s}.{k} is not a date: {v!r}")
    for f in rec.get("feed") or []:
        if f.get("read_on") is not None and not DATE.match(str(f["read_on"])):
            errs.append(f"feed {f.get('id')}: read_on is not a date")
    s = (rec.get("trail_map") or {}).get("season")
    if s is not None and not re.match(r"^\d{4}-\d\d$", str(s)):
        errs.append(f"trail_map.season should look like 2026-27: {s!r}")
    if not isinstance(rec.get("questions", []), list):
        errs.append("questions must be a list")
    return errs


def set_fields(rec, pairs):
    for p in pairs:
        if "+=" in p and p.split("+=")[0] == "question":
            q = p.split("+=", 1)[1]
            if q not in rec.setdefault("questions", []):
                rec["questions"].append(q)
            continue
        if "-=" in p and p.split("-=")[0] == "question":
            q = p.split("-=", 1)[1]
            rec["questions"] = [x for x in rec.get("questions", []) if x != q]
            continue
        k, _, v = p.partition("=")
        sec, _, field = k.partition(".")
        if sec not in SECTIONS or sec == "feed" or not field:
            raise SystemExit(f"cannot set {k!r}: use section.field with a section of {', '.join(s for s in SECTIONS if s != 'feed')}")
        val = None if v in ("", "null") else v
        if field in ("year",) and val is not None:
            val = int(val)
        if rec.get(sec) is None:
            rec[sec] = {}
        rec[sec][field] = val
    errs = validate(rec)
    if errs:
        raise SystemExit("; ".join(errs))
    return rec


def main(argv=None):
    a = list(sys.argv[1:] if argv is None else argv)
    cmd = a.pop(0) if a else ""
    d = DIR
    if cmd == "seed":
        made = 0
        for rid, rec in records(d).items():
            if not os.path.exists(path_of(rid, d)):
                write(rec, d)
                made += 1
        print(f"{made} records written to {os.path.relpath(d, ROOT)}")
    elif cmd == "sync":
        rows, snaps, done = checklist_rows(), load_json(os.path.join(HERE, "official", "snapshot_sources.json"), {}), done_table()
        n = 0
        entries = index()
        known = {e["id"] for e in entries}
        for rid in a:      # a mountain just built with --no-index is not in index.json yet: its config names it
            cfg = load_json(os.path.join(HERE, "resorts", f"{rid}.json"))
            if rid not in known and cfg:
                entries.append({"id": rid, "name": cfg.get("name"), "region": cfg.get("region")})
        for e in entries:
            if a and e["id"] not in a:
                continue
            rec = load_json(path_of(e["id"], d))
            der = derive(e["id"], e, rows, snaps, done)
            if rec is None:
                write(new_record(e["id"], e, der), d)
                print(f"{e['id']}: new record")
                n += 1
                continue
            ch = merge(rec, der)
            if ch:
                write(rec, d)
                print(f"{e['id']}: {', '.join(ch)}")
                n += 1
        print(f"{n} records changed")
    elif cmd == "show" and a:
        print(json.dumps(records(d).get(a[0]) or {}, indent=1, ensure_ascii=False))
    elif cmd == "set" and len(a) >= 2:
        rec = load_json(path_of(a[0], d))
        if rec is None:
            raise SystemExit(f"no record for {a[0]}: run `python3 tools/freshness.py sync {a[0]}` first")
        write(set_fields(rec, a[1:]), d)
        print(json.dumps(rec, indent=1, ensure_ascii=False))
    elif cmd == "check":
        bad, ids = 0, {e["id"] for e in index()}
        for rid in sorted(ids):
            rec = load_json(path_of(rid, d))
            errs = ["no record"] if rec is None else validate(rec)
            if errs:
                bad += 1
                print(f"{rid}: {'; '.join(errs)}")
        extra = sorted(f[:-5] for f in os.listdir(d) if f.endswith(".json") and f[:-5] not in ids) if os.path.isdir(d) else []
        for x in extra:
            print(f"{x}: record for a mountain that is not built")
        print(f"{len(ids) - bad} of {len(ids)} records valid" + (f", {len(extra)} extra" if extra else ""))
        return 1 if bad or extra else 0
    else:
        raise SystemExit(__doc__)
    return 0


if __name__ == "__main__":
    sys.exit(main())
