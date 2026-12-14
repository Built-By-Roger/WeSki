"""Compare a rebuilt map with the live one, run by run and lift by lift, before pushing it live.

    python3 -I tools/bulk/drift.py <new resort.json> <live resort.json>

Matches runs and lifts by OpenStreetMap id (then by name), and prints what was added, removed, renamed, re-rated or
changed length by more than 15 %, and the totals. Read-only. Get the live file with
curl -s https://skiwithme.cjmcg10.workers.dev/data/<id>/resort.json and the preview one with
node tools/preview/maps.mjs fetch <id>.
"""
import json
import sys

D = {0: "green", 1: "blue", 2: "black", 3: "double"}  # src/rating.js (Europe: blue, red, black, freeride)


def load(p):
    r = json.load(open(p))
    return r, r.get("summary", {})


def key(x):
    return x.get("osm") or ("name", x.get("name"))


def compare(kind, new, old, rate):
    a = {}
    for x in new:
        a.setdefault(key(x), []).append(x)
    b = {}
    for x in old:
        b.setdefault(key(x), []).append(x)
    out = []
    for k in sorted(set(a) | set(b), key=str):
        if k not in b:
            for x in a[k]:
                out.append(f"  + {kind} {x.get('name') or '(no name)'} {rate(x)} {x.get('len', 0)} m")
        elif k not in a:
            for x in b[k]:
                out.append(f"  - {kind} {x.get('name') or '(no name)'} {rate(x)} {x.get('len', 0)} m")
        else:
            x, y = a[k][0], b[k][0]
            notes = []
            if x.get("name") != y.get("name"):
                notes.append(f"name {y.get('name')!r} -> {x.get('name')!r}")
            if rate(x) != rate(y):
                notes.append(f"rating {rate(y)} -> {rate(x)}")
            lx, ly = sum(z.get("len", 0) for z in a[k]), sum(z.get("len", 0) for z in b[k])
            if ly and abs(lx - ly) / ly > 0.15 and abs(lx - ly) > 50:
                notes.append(f"length {ly} -> {lx} m")
            if notes:
                out.append(f"  ~ {kind} {x.get('name') or y.get('name') or '(no name)'}: " + "; ".join(notes))
    return out


new, sn = load(sys.argv[1])
old, so = load(sys.argv[2])
print(f"{new['id']}: runs {len(old['trails'])} -> {len(new['trails'])}, lifts {len(old['lifts'])} -> {len(new['lifts'])}, "
      f"ratings source {old['sources'].get('ratings')!r} -> {new['sources'].get('ratings')!r}")
lines = compare("run", new["trails"], old["trails"], lambda x: D.get(x.get("d"), x.get("d")))
lines += compare("lift", new["lifts"], old["lifts"], lambda x: x.get("kind"))
print("\n".join(lines) if lines else "  no differences in runs or lifts")
