#!/usr/bin/env python3
"""Official trail ratings: fetch a resort's own published trail list, compare it with the built map.

  fetch    official_ratings.py fetch mtnpowder <resortId> <id>
  lifts    official_ratings.py lifts mtnpowder <resortId> <id>   (adds the lift list and areas only)
           Saves tools/official/<id>.json from the feed behind the resort's own trail report.
           (Alterra resorts: Steamboat 6, Winter Park 5, Mammoth 60, Sugarbush 70.)
           For any other resort, write tools/official/<id>.json by hand from the resort's
           trail map or trail report, in the same shape:
             {"source": "...", "fetched": "YYYY-MM-DD", "runs": {"Run name": 0..3}, "blue_black": ["Run name"]}
           Levels: 0 green circle, 1 blue square, 2 black diamond, 3 double black / extreme.
           European and Japanese resorts rate by piste colour instead: add "scheme": "colour" and give
           each run its colour class: 0 green, 1 blue, 2 red, 3 black, 4 ski route / freeride itinerary
           (Japan: 0 green, 2 red, 3 black). The map's level for directions follows from the colour.

           Resorts that number their runs instead of naming them (Saalbach, SkiWelt) add
           "numbers": {"30": 0, "121a": 3, ...}: a map run whose OpenStreetMap ref is that number, or
           whose name is the number ("107", "40 Zwölferkogel", "Skiroute 208"), takes that rating.

  fetch    official_ratings.py fetch intermaps <map> <id> [--oids=<first>-<last>]
           Every slope of an Intermaps piste map (winter.intermaps.com/<map>/data: number, name, colour), the
           data behind many Alpine resorts' own interactive maps. --oids keeps one resort of a regional map. Keeps same_as, not_runs, elsewhere, hide, map_names and not_same.

  check    official_ratings.py check <id>
           Compares public/data/<id>/resort.json with tools/official/<id>.json and lists every
           run whose rating differs, official runs missing from the map, and map runs the resort
           does not list.

tools/build_zones.py applies tools/official/<id>.json on every build: the resort's rating wins over
the map data. So a resort is only "rating-checked" once this file exists for it.
"""
import datetime
import json
import os
import re
import unicodedata
import sys
import unicodedata
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ICON = {"GreenCircle": 0, "BlueSquare": 1, "BlueBlackSquare": 1, "BlueBlueSquare": 1, "BlackDiamond": 2, "DoubleBlackDiamond": 3, "ExtremeTerrain": 3}
NAMES = ["green", "blue", "black", "double black"]
COLOURS = ["green", "blue", "red", "black", "ski route"]
# colour class -> difficulty level used by directions (matches build_data.py DIFF and build_zones.py EU_CLASS)
COLOUR_LEVEL = [0, 0, 1, 2, 3]
# difficulty level -> the easiest colour class a run of that level may be drawn in (black is right for both of the
# two hardest levels: Japan has no colour above it)
LEVEL_COLOUR = [0, 2, 3, 3]
# Letters kept when names are compared: Latin plus Greek, Cyrillic, Japanese kana and kanji, Hangul and half-width
# kana. With Latin only, every Japanese or Russian name came out empty and matched every other one (2026-12-15).
NOT_LETTER = r"[^a-z0-9\u0370-\u03ff\u0400-\u04ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uff66-\uff9f]"


def fold(name):
    """Full-width letters and digits (Ａ, １) as plain ones, lower case."""
    return unicodedata.normalize("NFKC", name or "").lower()


def unnumbered(name):
    """'21a Streif-Familienabfahrt' -> 'Streif-Familienabfahrt': lists that print a piste number before the name
    (SkiWelt). Names that are only a number, or a number and a short word, are left alone."""
    s = re.sub(r"^\s*\d+[a-z]?\s+(?:-\s+)?(?=\D{3})", "", name or "")
    # "L. Binder" / "U. Boomauger" (Sugarloaf's list) are Lower / Upper
    return re.sub(r"\b([LU])\.\s*", lambda m: "Lower " if m.group(1) == "L" else "Upper ", s)


def key(name):
    """Run names differ in small ways between sources: 'Arriba (Upper)' / 'Upper Arriba', & / and, apostrophes."""
    s = unicodedata.normalize("NFKC", unnumbered(name)).lower().replace("&", " and ").replace("’", "'").replace("'", "")
    # \w keeps Japanese, Cyrillic and accented letters: names written only in them used to collapse to an empty or
    # one-letter key and share a rating with unrelated runs.
    return " ".join(sorted(t for t in re.split(r"[\W_]+", s) if t and t not in ("the", "trail", "run")))


LIFT_WORDS = {"express", "chair", "chairlift", "lift", "gondola", "quad", "triple", "double", "high", "speed", "six",
              "eight", "pack", "detachable", "the", "to", "chondola", "cabriolet", "tbar", "t", "bar", "platter", "poma",
              "surface", "conveyor", "telemix", "and", "s"}
SURFACE_WORDS = ("carpet", "conveyor", "tow", "rope", "handle", "platter", "poma", "t-bar", "tbar", "j-bar", "wonder")


def _fold(name):
    """Lower case without accents ("Crête" -> "crete"); letters of other scripts (Cyrillic, Japanese) are kept."""
    s = unicodedata.normalize("NFKD", name.lower())
    return unicodedata.normalize("NFC", "".join(c for c in s if not unicodedata.combining(c)))


def lift_key(name):
    # letters of other scripts are kept: a lift list written in Cyrillic (Rosa Khutor) once gave every lift an empty
    # key, and a lift with an empty key was never reported missing
    s = re.sub(r"\(.*?\)", " ", _fold(name)).replace("-", "").replace("&", " and ").replace("'", "").replace("’", "")
    toks = [t for t in re.split(r"[\W_]+", s) if t and t not in LIFT_WORDS and not re.fullmatch(r"\d{1,2}|#\d+", t)]
    return " ".join(toks)


def missing_lifts(listed, on_map):
    """The resort's lifts with no lift of a matching name on the map. Names differ ("Summit Express" / "Summit
    Six", "Funitel" / "Gold Coast Funitel"), so words such as express, chair, quad and seat counts are ignored and
    one name may contain the other."""
    import difflib
    keys = [lift_key(m) for m in on_map]
    bare = {re.sub(r"[\W_]", "", _fold(m)) for m in on_map}
    out = []
    for n in listed:
        k = lift_key(n)
        if not k or re.sub(r"[\W_]", "", _fold(n)) in bare:
            continue
        hit = any(k == m or k.replace(" ", "") == m.replace(" ", "") or (m and (f" {k} " in f" {m} " or f" {m} " in f" {k} ")) or
                  difflib.SequenceMatcher(None, k, m).ratio() >= 0.8 for m in keys)
        if not hit:
            out.append(n)
    return out


def loose(name):
    """A looser form for a second try: no Upper / Lower / Middle, no spaces, no plural s. Never empty for a name with
    letters: a name made only of such words ("The Run") keeps them, so it does not share a rating with every other."""
    s = re.sub(r"\(.*?\)", " ", unicodedata.normalize("NFKC", unnumbered(name)).lower()).replace("&", "and").replace("’", "").replace("'", "")
    every = [t for t in re.split(r"[\W_]+", s) if t]
    toks = [t for t in every if t not in ("the", "trail", "run", "upper", "lower", "middle", "top", "bottom", "half")] or every
    return re.sub(r"s$", "", "".join(toks).replace("saint", "st"))


# The part of a run a name in brackets gives, in the languages of our mountains: "X (bas)" on a list is the lower part
# of X and must not rate "X (haut)" (#664). Only words in brackets count: "Obere X" outside them stays its own name,
# as loose() keeps it. English part words count anywhere, as before.
_PART_WORDS = {
    "upper": ("haut", "haute", "hauts", "hautes", "superieur", "superieure", "sup", "amont",              # French
              "ober", "obere", "oberer", "oberes", "oberen", "oben",                                      # German
              "alta", "alto", "alte", "alti", "superiore", "superiori", "superior",              # Italian, Spanish, Portuguese
              "boven", "bovenste", "ovre", "øvre", "øverste", "overst", "ylempi", "yla",            # Dutch, Nordic
              "gorna", "gorny", "horni", "horna", "zgornja", "felso"),                                    # Central Europe
    "lower": ("bas", "basse", "basses", "inferieur", "inferieure", "inf", "aval",
              "unter", "untere", "unterer", "unteres", "unteren", "unten",
              "bassa", "basso", "basse", "bassi", "inferiore", "inferiori", "inferior", "baja", "bajo", "baixa", "baixo",
              "beneden", "onder", "onderste", "nedre", "nederste", "alempi",
              "dolna", "dolny", "dolni", "spodnja"),
    "middle": ("milieu", "mittel", "mittlere", "mittlerer", "mittleres", "mitte", "media", "medio", "mezzo", "meio",
               "midden", "midtre", "mellersta", "mellanste", "srednia", "stredni", "srednja", "kozep"),
}
_PART = {w: k for k, ws in _PART_WORDS.items() for w in ws}
# words that may stand beside a part word in the brackets ("partie haute", "unterer Teil", "tratto alto")
_PART_FILL = {"part", "partie", "teil", "tratto", "parte", "tramo", "section", "troncon", "stuck", "abschnitt", "piste",
              "pista", "abfahrt", "de", "du", "la", "le", "der", "die", "das", "il", "lo", "el", "di", "da", "van", "het"}
_PART_CJK = {"上部": "upper", "上段": "upper", "下部": "lower", "下段": "lower", "中部": "middle", "中段": "middle"}


def _plain(s):
    """Lower case, accents off (supérieur -> superieur), full-width brackets as plain ones."""
    s = unicodedata.normalize("NFKD", unicodedata.normalize("NFKC", s or "").lower())
    return "".join(c for c in s if not unicodedata.combining(c))


def qual(name):
    """Upper / Lower / Middle / Top / Bottom part named in a run name, '' when none."""
    s = _plain(name)
    t = [w for w in re.split(r"[^a-z]+", s) if w in ("upper", "lower", "middle", "top", "bottom")]
    for inside in re.findall(r"\((.*?)\)", s):
        # only brackets that say nothing but the part: "(Alta Badia)" is a place, not the upper part
        words = [w for w in re.split(r"[\W_]+", inside) if w]
        if words and all(w in _PART or w in _PART_FILL for w in words):
            t += [_PART[w] for w in words if w in _PART]
        t += [v for k, v in _PART_CJK.items() if inside.strip() in (k, k + "コース")]
    return " ".join(sorted(set(t)))


def lookup(off):
    """Returns f(map run name) -> (level, is blue-black) or None, from an official list."""
    bb = set(off.get("blue_black", []))
    exact = {}
    for n, d in off["runs"].items():
        # the same name twice with different ratings (two numbered pistes of one name): the harder one
        if key(n) not in exact or d > exact[key(n)][0]:
            exact[key(n)] = (d, n in bb)
    groups = {}
    for n, d in off["runs"].items():
        groups.setdefault(loose(n), set()).add((d, n in bb))

    quals = {}
    for n in off["runs"]:
        quals.setdefault(loose(n), set()).add(qual(n))

    # "not_same": map run names that only look like a listed run (A-Basin's East Wall chutes "The Humbugs" against the
    # blue "Humbug" on the front side): never rated from the list.
    apart = {key(n) for n in off.get("not_same", [])}

    # "map_names": {map run name: listed name} for runs OpenStreetMap spells differently ("Penken Tappenalm" for
    # "14 Tappenalm"), each checked by hand; the map run takes the listed run's rating.
    alias = {key(m): o for m, o in off.get("map_names", {}).items()}

    def f(name):
        if key(name) in apart:
            return None
        if key(name) in alias:
            name = alias[key(name)]
        if key(name) in exact:
            return exact[key(name)]
        g = groups.get(loose(name))
        if not g or len(g) != 1:                                  # only when every variant agrees
            return None
        # "Lower X" alone on the resort's list must not rate a map run called "X" or "Upper X": the
        # upper part is often harder. A list entry with no Upper/Lower covers every part of the run,
        # and so do several parts that all have the same rating.
        q, mine = quals[loose(name)], qual(name)
        return next(iter(g)) if mine in q or "" in q or (mine == "" and len(q) > 1) else None
    return f


def number_of(name, ref=None):
    """The piste number a map run carries: its OSM ref, or a number at the start of its name."""
    if ref:
        return ref.strip().lower()
    m = re.match(r"^(?:(?:piste|skiroute|route)\s+)?(\d+[a-z]?)(?:\s|$)", (name or "").strip().lower())
    return m.group(1) if m else None


def by_number(off, name, ref=None):
    nums = off.get("numbers")
    n = number_of(name, ref) if nums else None
    if n is None:
        return None
    n = n.lstrip("0") or "0"
    for k, v in nums.items():
        if (k.lower().lstrip("0") or "0") == n:
            return (v, False)
    return None


def load(rid):
    p = f"{HERE}/official/{rid}.json"
    return json.load(open(p)) if os.path.exists(p) else None


def way_level(T, off):
    """"way_levels": {"<osm way id>": level} in a ratings file keeps a harder level (0-3) on one way while its colour
    stays the resort's (#650): on a colour list a black covers both groomed blacks (level 2) and ungroomed tree runs
    that OpenStreetMap rates expert (level 3), and directions read the level. Only ever raises T["d"]; returns True when
    it did. Each entry needs its reason in "way_levels_note"."""
    v = ((off or {}).get("way_levels") or {}).get(str(T.get("osm")))
    if v is None or int(v) <= T["d"]:
        return False
    T["d"] = int(v)
    T.pop("bb", None)
    return True


def check_way_levels(rid, trails, off):
    """Stop when a way in "way_levels" or "not_on_list" is not on the map: OpenStreetMap gives a run a new number when it
    is split or drawn again, and the run would lose its harder level or its text without a word."""
    for key in ("way_levels", "not_on_list"):
        gone = sorted(set((off or {}).get(key) or {}) - {str(T.get("osm")) for T in trails})
        if gone:
            sys.exit(f'{rid}: "{key}" in tools/official/{rid}.json names ways that are not on the map: {", ".join(gone)}. '
                     "Find the run's new number and enter it, or take the entry out if the run is gone")


def not_on_list(T, off):
    """Whether "not_on_list": {"<osm way id>": reason} in a ratings file names this way: the file rates it, but the
    resort's list does not name it, so the app keeps saying "not named on the resort's trail list"."""
    return str(T.get("osm")) in ((off or {}).get("not_on_list") or {})


def colour_at_least(c, d):
    """The colour class to draw a run of level d in: c, or harder where c is easier than the level. A resort list that
    gives levels sets d, while c comes from OpenStreetMap, so a run listed as intermediate could be drawn green."""
    return max(c, LEVEL_COLOUR[d])


def mark_unconfirmed(T, official):
    """Show a run as a guess when the ratings file lists its way under "unconfirmed" {way id: reason}: the resort's map
    does not settle it, so it keeps the harder reading without counting as checked. Returns whether it is listed."""
    if str(T.get("osm")) not in ((official or {}).get("unconfirmed") or {}):
        return False
    T.pop("ok", None)
    T["u"] = True
    return True


def rate_shared(T, hit, off, mapped):
    """Rate a stretch two runs share, drawn once with both names, from its second name's listed rating. The harder of
    the two counts. T is the run (changed in place), hit the rating (value, is blue-black), mapped the colour class of
    OpenStreetMap's own rating, None when it has none and T's level is a guess. A first name the list does not have
    keeps OpenStreetMap's rating where that is harder."""
    colour = off.get("scheme") == "colour"
    level = COLOUR_LEVEL[hit[0]] if colour else hit[0]
    if T.get("ok"):
        harder = level > T["d"] or level == T["d"] and (hit[0] > T.get("c", -1) if colour else hit[1] and not T.get("bb"))
    else:
        harder = mapped is None or level >= T["d"]
        if not harder and colour:
            T["c"] = colour_at_least(mapped, T["d"])
    if harder:
        T["d"] = level
        T.pop("bb", None)
        if colour:
            T["c"] = hit[0]
        elif hit[1]:
            T["bb"] = True
    T["ok"] = True


def check_scheme(rid, off, scheme):
    """Stop when the ratings file holds piste colours and the map is drawn with North American symbols: every red run
    would show as a blue square, every black one as a single diamond (Las Leñas, 2026-12-22)."""
    if off and off.get("scheme") == "colour" and scheme == "us":
        sys.exit(f"{rid}: tools/official/{rid}.json holds piste colours, but the map is drawn with North American "
                 f'symbols. Add "scheme": "eu" to tools/resorts/{rid}.json, or give the ratings file levels.')
    wl = (off or {}).get("way_levels") or {}
    if wl and not off.get("way_levels_note"):
        sys.exit(f'{rid}: "way_levels" in tools/official/{rid}.json needs "way_levels_note" with the reason')
    bad = [k for k, v in wl.items() if not str(k).isdigit() or v not in (0, 1, 2, 3)]
    if bad:
        sys.exit(f'{rid}: "way_levels" takes OpenStreetMap way ids and levels 0 to 3: {bad}')


def checked_mark(off, n):
    """The text that marks a built map as checked against the resort's list, None without a list or when the file says
    it covers only some runs ("partial": "<what was checked>")."""
    if not off or off.get("partial"):
        return None
    return f"{off['source']}, {off['fetched']}: {n} runs checked"


def intermaps_colour(p):
    """Colour class of an Intermaps slope popup: Swiss maps name the colour ('Skipiste (rot)'), Austrian ones the
    difficulty ('Pisten, mittel' / difficulty 'medium'). None when the entry says neither (night-skiing lines)."""
    s, d = (p.get("subtitle") or "").lower(), p.get("difficulty")
    if "skiroute" in s or "orange" in s or "gelb" in s or "freeride" in s:
        return 4                                   # ski routes; Swiss orange and yellow pistes are routes too
    for word, c in (("grün", 0), ("blau", 1), ("rot", 2), ("schwarz", 3)):
        if f"({word})" in s:
            return c
    return {"easy": 1, "medium": 2, "difficult": 3}.get(d)


def fetch_intermaps(imap, rid, oids=None):
    """Every slope of an Intermaps piste map (winter.intermaps.com/<map>/data, the data behind many Alpine resorts'
    own interactive maps) with number, name and colour, saved as tools/official/<id>.json (scheme colour). Names the
    resort gives to several numbered pieces of different colours ('2a Schaidberg' black, '2b Schaidberg' blue) are
    matched by number only, so one piece's colour never goes on another; numbers whose pieces differ in colour are
    matched by name only. Everything left out is said in the notes."""
    url = f"https://winter.intermaps.com/{imap}/data?lang=de"
    j = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "weski-build"}), timeout=60))
    pieces, skipped = [], []
    for s in j.get("slopes", []):
        p = s["popup"]
        if oids and not oids[0] <= int(p.get("oid") or 0) <= oids[1]:
            continue        # a regional map (Innsbruck): only this resort's slopes, by their id range
        title = re.sub(r"\s*\*+\s*$", "", (p.get("title") or "").strip())
        title = re.sub(r"^\d+[a-z]?\.\d+\s+", "", title)  # '9.1 Leckerplanabfahrt (unterer Teil)': a part, named
        c = intermaps_colour(p)
        num = (p.get("number") or "").strip().lower()
        m = re.match(r"^(\d+[a-z]?)(?:\s|$)", title.lower())
        if not re.fullmatch(r"\d+[a-z]?", num):
            num = m.group(1) if m else ""
        if c is None or not title:
            skipped.append(f"{title or num} ({p.get('subtitle')})")
            continue
        name = title if m or not num else f"{num} {title}"
        pieces.append((name, num, c))
    by_name, by_num = {}, {}
    for name, num, c in pieces:
        by_name.setdefault(key(name), set()).add((num, c))
        if num:
            by_num.setdefault(num, set()).add(c)
    runs, numbers, name_only, num_only = {}, {}, set(), set()
    for name, num, c in pieces:
        cols = {cc for _, cc in by_name[key(name)]}
        if len(cols) > 1 and num and all(n for n, _ in by_name[key(name)]) and key(name) != key(num):
            num_only.add(unnumbered(name))         # shared name, different colours: by number only
        else:
            runs[name] = max(c, runs.get(name, c))
        if num:
            if len(by_num[num]) > 1:
                name_only.add(num)
            else:
                numbers[num] = c
    srt = lambda k: (int(re.match(r"\d+", k).group()), k)
    out = {"source": f"Intermaps piste map data (winter.intermaps.com/{imap}/data?lang=de, the interactive map on the "
                     "resort's website): every slope with number, name and colour (ski routes stored as ski route)",
           "fetched": datetime.date.today().isoformat(), "scheme": "colour", "runs": dict(sorted(runs.items())),
           "blue_black": [], "numbers": {k: numbers[k] for k in sorted(numbers, key=srt)}}
    if num_only:
        out["runs_note"] = ("Names the resort gives to numbered pieces of different colours are matched by number only: "
                            + ", ".join(sorted(num_only)))
    if name_only:
        out["numbers_note"] = ("numbers whose pieces carry different colours are matched by name only: "
                               + ", ".join(sorted(name_only, key=srt)))
    if skipped:
        out["skipped_note"] = "Entries with no colour, left out: " + "; ".join(skipped)
    p = f"{HERE}/official/{rid}.json"
    if os.path.exists(p):
        old = json.load(open(p))
        out.update({k: v for k, v in old.items() if k not in out or k in ("same_as", "not_runs", "elsewhere", "hide", "map_names", "not_same")})
    json.dump(out, open(p, "w"), indent=1, ensure_ascii=False)
    open(p, "a").write("\n")
    print(f"{rid}: {len(runs)} runs, {len(numbers)} numbers; by number only: {len(num_only)}, by name only: "
          f"{len(name_only)}, left out: {len(skipped)}")


def fetch_mtnpowder(resort_id, rid):
    url = f"https://mtnpowder.com/feed?resortId={resort_id}"
    j = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "weski-build"}), timeout=60))
    runs, bb, skipped = {}, [], {}
    for a in j["MountainAreas"]:
        for t in a["Trails"]:
            if t.get("TrailIcon") in ICON:
                runs[t["Name"].strip()] = ICON[t["TrailIcon"]]
                if t["TrailIcon"] in ("BlueBlackSquare", "BlueBlueSquare"):
                    bb.append(t["Name"].strip())
            else:
                skipped[t.get("Difficulty")] = skipped.get(t.get("Difficulty"), 0) + 1
    out = {"source": f"{j['Name']} trail report (resort feed, mtnpowder.com resortId {resort_id})",
           "fetched": datetime.date.today().isoformat(), "runs": dict(sorted(runs.items())), "blue_black": sorted(bb)}
    json.dump(out, open(f"{HERE}/official/{rid}.json", "w"), indent=1, ensure_ascii=False)
    print(f"{rid}: {len(runs)} rated runs saved; not rated by the resort: {skipped}")
    fetch_mtnpowder_lifts(resort_id, rid, j)


def fetch_mtnpowder_lifts(resort_id, rid, j=None):
    """Add the resort's own lift list and its areas (area: run names) to tools/official/<id>.json, keeping
    everything else in the file. The pipeline's card compares them with the map: a lift or an area missing from
    the map means part of the resort is missing (Palisades' Sherwood bowl, 2026-11-21)."""
    if j is None:
        url = f"https://mtnpowder.com/feed?resortId={resort_id}"
        j = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "weski-build"}), timeout=60))
    p = f"{HERE}/official/{rid}.json"
    off = json.load(open(p))
    lifts, areas = [], {}
    for a in j["MountainAreas"]:
        lifts += [l["Name"].strip() for l in a.get("Lifts", []) if l.get("Name")]
        tr = [t["Name"].strip() for t in a.get("Trails", []) if t.get("Name")]
        if tr:
            areas[a["Name"].strip()] = tr
    off["lifts"] = sorted(set(lifts))
    off["areas"] = areas
    json.dump(off, open(p, "w"), indent=1, ensure_ascii=False)
    open(p, "a").write("\n")
    print(f"{rid}: {len(off['lifts'])} lifts and {len(areas)} areas from the resort feed")


def check(rid):
    off = load(rid)
    assert off, f"no tools/official/{rid}.json"
    R = json.load(open(f"{HERE}/../public/data/{rid}/resort.json"))
    find = lookup(off)
    colour = off.get("scheme") == "colour"
    names = COLOURS if colour else NAMES
    seen, diff, extra = set(), {}, set()
    for T in R["trails"]:
        for n in T.get("also") or []:   # a run drawn once on a stretch it shares with another (build_data)
            if find(n):
                seen.add(key(n))
                seen.add(loose(n))
        if not T["name"]:
            continue
        hit = find(T["name"]) or by_number(off, T["name"], T.get("ref"))
        if hit:
            seen.add(key(T["name"]))
            seen.add(loose(T["name"]))
            if T["name"] in off.get("map_names", {}):
                seen.add(key(off["map_names"][T["name"]]))
            n = number_of(T["name"], T.get("ref")) if off.get("numbers") and not find(T["name"]) else None
            for o in off["runs"] if n else ():     # matched by its number: the listed run of that number is on the map
                if number_of(o) == n:
                    seen.add(key(o))
            have = T.get("c", COLOURS.index("blue")) if colour else T["d"]
            # a stretch carrying a second name ("also") rightly takes the harder of the two ratings
            harder = max([hit[0]] + [find(n)[0] for n in T.get("also") or [] if find(n)])
            own = (off.get("way_ratings") or {}).get(str(T.get("osm")))   # rated on its own (build_zones)
            if own is not None:
                hit, harder = (own,), own
            if hit[0] != have and harder != have:
                diff[T["name"]] = (have, hit[0])
        else:
            extra.add(T["name"])
    missing = sorted(n for n in off["runs"] if key(n) not in seen and loose(n) not in seen)
    # entries the resort lists that are not a separate run to draw: the same run under a second name
    # ("same_as": {"Schoolmarm Family Ski Trail": "Schoolmarm"}) or not a ski run at all ("not_runs":
    # {"Gate 1": "backcountry access gate"}); each says why, so nothing is left out silently
    same, notr, away = off.get("same_as", {}), off.get("not_runs", {}), off.get("elsewhere", {})
    map_names = {T["name"] for T in R["trails"]}
    for a, b in same.items():
        assert b in map_names, f"same_as: no map run named {b!r}"
    missing = [n for n in missing if n not in same and n not in notr and n not in away]
    if off.get("numbers"):
        got = {number_of(T["name"]) for T in R["trails"] if T["name"]}
        got |= {(T.get("ref") or "").strip().lower() for T in R["trails"]}
        got = {g.lstrip("0") or "0" for g in got if g}
        named = {number_of(o) for o in off["runs"] if key(o) in seen or loose(o) in seen
                 or o in same or o in notr or o in away}
        lost = sorted((k for k in off["numbers"] if (k.lower().lstrip("0") or "0") not in got and k.lower() not in named
                       and k not in same and k not in notr and k not in away), key=lambda k: (int(re.match(r"\d*", k).group() or 10**6), k))
        print(f"  numbered runs on the resort's list: {len(off['numbers'])}, numbers not found on the map "
              f"({len(lost)}): {', '.join(lost)}")
    print(f"{rid}: {len(off['runs'])} official runs, {len(seen)} matched on the map, {len(diff)} with a different rating")
    for n, (a, b) in sorted(diff.items()):
        print(f"  [rating] {n}: map {names[a]}, resort {names[b]}")
    print(f"  official runs not on the map ({len(missing)}): {', '.join(missing)}")
    if same or notr or away:
        print(f"  listed but explained: {len(same)} other names for a run on the map, {len(notr)} not ski runs, "
              f"{len(away)} at a separate area outside this map")
    print(f"  map runs the resort does not list ({len(extra)}): {', '.join(sorted(extra))}")


if __name__ == "__main__":
    if sys.argv[1] == "fetch" and sys.argv[2] == "mtnpowder":
        fetch_mtnpowder(int(sys.argv[3]), sys.argv[4])
    elif sys.argv[1] == "lifts" and sys.argv[2] == "mtnpowder":
        fetch_mtnpowder_lifts(int(sys.argv[3]), sys.argv[4])
    elif sys.argv[1] == "fetch" and sys.argv[2] == "intermaps":
        r = next((a.split("=")[1] for a in sys.argv if a.startswith("--oids=")), None)
        fetch_intermaps(sys.argv[3], sys.argv[4], tuple(map(int, r.split("-"))) if r else None)
    elif sys.argv[1] == "check":
        check(sys.argv[2])
    else:
        sys.exit(__doc__)
