#!/usr/bin/env python3
"""A resort's own piste bulletin from Lumiplan -> notes.txt for ratings_finish.py (colour scheme).

usage: lumiplan_notes.py <id> <station>[,<station>...] [--sector <regex>] [--alias "<map name>=<bulletin name>;..."] [--list]

Reads https://bulletinv3.lumiplan.pro/bulletin.php?station=<station>&lang=fr, which lists every piste with its colour
(image DOWNHILL_SKIING_GREEN/BLUE/RED/BLACK) under a sector title. --sector keeps only the sectors whose title matches
(a bulletin can cover several of our maps: Queyras, Monts Jura). --list prints the sectors and stops.
Each piste is written under the spelling our map uses (matching ignores accents, case, punctuation and a leading
"le/la/les/l'/piste") and under the bulletin's own spelling. --alias gives pairs checked by hand where the two spell a
run differently (one map name may take several bulletin names: the harder colour counts). A name listed with two colours keeps the harder one.
"--from <file>" in place of the station reads "name | colour" lines taken from another typed list of the resort
(its website's piste status page), so the same matching is used.
Writes $RATINGS_WORK/<id>/notes.txt; then run ratings_finish.py <id> "<source>" --colour."""
import html, json, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COL = {"GREEN": "green", "BLUE": "blue", "RED": "red", "BLACK": "black"}
RANK = ["green", "blue", "red", "black"]
LIFT = {"CHAIRLIFT", "DETACHABLE_CHAIRLIFT", "SURFACE_LIFT", "MAGIC_CARPET", "GONDOLA", "CABLE_CAR", "FUNICULAR",
        "TRAM", "FUNITEL", "ROPE_TOW", "TELEMIX", "COMBINED_LIFT"}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return re.sub(r"^(piste |pista )?(les |le |la |l |el |els |los |las )?", "", s).strip() or s


def read(station):
    url = f"https://bulletinv3.lumiplan.pro/bulletin.php?station={station}&lang=fr"
    h = subprocess.run(["curl", "-sS", "--fail", "-A", "weski-build", url], capture_output=True, check=True).stdout
    h = h.decode("utf-8", "replace")
    out, sector = [], ""
    for m in re.finditer(r'class="bloc_title_text"[^>]*>\s*([^<]*)<|image/type/([A-Z_]+)\.svg" class="img_type"'
                         r'.*?<span class="nom">([^<]*)<', h, re.S):
        if m.group(1) is not None:
            sector = html.unescape(m.group(1)).strip() or sector
        else:
            out.append((sector, m.group(2), html.unescape(m.group(3)).strip()))
    return out


def main():
    a = sys.argv[1:]
    rid, stations = a[0], a[1].split(",")
    sect = re.compile(a[a.index("--sector") + 1], re.I) if "--sector" in a else None
    if stations == ["--from"]:
        stations = [a[2]]
        rows = [("", "DOWNHILL_SKIING_" + c.strip().upper(), n.strip()) for n, c in
                (l.rsplit("|", 1) for l in open(a[2], encoding="utf-8") if "|" in l)]
    else:
        rows = [r for s in stations for r in read(s)]
    if "--list" in a:
        seen = {}
        for s, t, n in rows:
            seen.setdefault(s, []).append(t)
        for s, ts in seen.items():
            print(f"{s!r}: {sum(1 for t in ts if t.startswith('DOWNHILL_SKIING_'))} pistes, {len(ts)} entries")
        return
    if sect:
        rows = [r for r in rows if sect.search(r[0])]
    R = json.load(open(f"{ROOT}/public/data/{rid}/resort.json"))
    ours = {}
    for t in R["trails"]:
        if t.get("name"):
            ours.setdefault(norm(t["name"]), set()).add(t["name"])
    pistes, lifts = {}, []
    for s, t, n in rows:
        if t.startswith("DOWNHILL_SKIING_") and t[16:] in COL and n:
            c = COL[t[16:]]
            k = norm(n)
            if k not in pistes or RANK.index(c) > RANK.index(pistes[k][1]):
                pistes[k] = (n, c)
        elif t in LIFT and n:
            lifts.append(n)
    lines, hit = [f"# typed list, {', '.join(stations)}" + (f", sectors /{sect.pattern}/" if sect else "")], 0
    for k, (n, c) in sorted(pistes.items()):
        names = set(ours.get(k, ())) | {n}
        hit += k in ours
        for nm in sorted(names):
            lines.append(f"{nm} | {c}")
    if "--alias" in a:
        for pair in a[a.index("--alias") + 1].split(";"):
            mine, theirs = [x.strip() for x in pair.split("=")]
            if norm(theirs) not in pistes or not any(mine in v for v in ours.values()):
                raise SystemExit(f"alias not found: {pair}")
            lines.append(f"{mine} | {pistes[norm(theirs)][1]}")
            hit += 1
    for l in sorted(set(lifts)):
        lines.append(f"Lift: {l}")
    d = os.path.join(os.environ.get("RATINGS_WORK", "/tmp/weski-ratings"), rid)
    os.makedirs(d, exist_ok=True)
    open(f"{d}/notes.txt", "w", encoding="utf-8").write("\n".join(lines) + "\n")
    miss = sorted(v[0] for k, v in pistes.items() if k not in ours)
    unl = sorted(n for k, v in ours.items() if k not in pistes for n in v)
    print(f"{rid}: bulletin {len(pistes)} pistes, {hit} on our map by name; our named runs {len(ours)}")
    print("  bulletin only:", "; ".join(miss) or "none")
    print("  our map only:", "; ".join(unl) or "none")


if __name__ == "__main__":
    main()
