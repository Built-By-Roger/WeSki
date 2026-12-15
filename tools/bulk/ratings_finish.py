#!/usr/bin/env python3
"""finish.py <id> <source text>: notes.txt -> official json, with every run read EASIER than the current map
turned into '?' (left at the map's rating; listed for a closer look). Prints a short summary."""
import json, os, re, subprocess, sys
rid, source = sys.argv[1], sys.argv[2]
COL = ["--colour"] if "--colour" in sys.argv[3:] else []  # Europe / Japan: green, blue, red, black
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(os.environ.get("RATINGS_WORK", "/tmp/weski-ratings"), rid)
LV = {"green": 0, "blue": 1, "red": 2, "black": 3, "route": 4} if COL else {"green": 0, "blue": 1, "bb": 1.5, "black": 2, "double": 3}
R = json.load(open(f"{ROOT}/public/data/{rid}/resort.json"))
<<<<<<< HEAD
cur, curd = {}, {}
=======
cur = {}
>>>>>>> origin/main
for t in R["trails"]:
    if t.get("name") and isinstance(t.get("d"), (int, float)):
        k = t["name"].lower()
        v = t.get("c", 1) if COL else t["d"] + (0.5 if t.get("bb") else 0)
        cur[k] = max(cur.get(k, -1), v)
<<<<<<< HEAD
        curd[k] = max(curd.get(k, -1), t["d"])
# colour scheme: a run OpenStreetMap rates expert (level 3) is easier as a black (level 2) even though both are "black"
DL = [0, 0, 1, 2, 3]
out, easier = [], []
for line in [re.sub(r"\s+#.*$", "", l) if not l.lstrip().startswith("#") else l for l in open(f"{D}/notes.txt")]:
    m = re.match(r"^([^#|][^|]*?)\s*\|\s*(green|blue|bb|red|black|double|route)\s*$", line.strip(), re.I)
    if m and m.group(1).lower() in cur and (LV[m.group(2).lower()] < cur[m.group(1).lower()] or
                                            (COL and DL[LV[m.group(2).lower()]] < curd[m.group(1).lower()])):
=======
out, easier = [], []
for line in [re.sub(r"\s+#.*$", "", l) if not l.lstrip().startswith("#") else l for l in open(f"{D}/notes.txt")]:
    m = re.match(r"^([^#|][^|]*?)\s*\|\s*(green|blue|bb|red|black|double|route)\s*$", line.strip(), re.I)
    if m and m.group(1).lower() in cur and LV[m.group(2).lower()] < cur[m.group(1).lower()]:
>>>>>>> origin/main
        easier.append(f"{m.group(1)}: map {cur[m.group(1).lower()]} read {m.group(2)}")
        out.append(f"{m.group(1)} | ?\n# read {m.group(2)}, easier than the map: kept at the map's rating\n")
    else:
        out.append(line if line.endswith("\n") else line + "\n")
open(f"{D}/notes.final.txt", "w").write("".join(out))
p = subprocess.run([sys.executable, "tools/map_read.py", "notes", rid, f"{D}/notes.final.txt", "--source", source, *COL],
                   cwd=ROOT, capture_output=True, text=True)
# second pass: names the check matched loosely (spelling) and found easier than the map
RK = {"green": 0, "blue": 1, "blue-black": 1.5, "black": 2, "double black": 3}
c = subprocess.run([sys.executable, "tools/official_ratings.py", "check", rid], cwd=ROOT, capture_output=True, text=True).stdout
import difflib
fix = []
for m in re.finditer(r"\[rating\] (.+?): map ([a-z -]+), resort ([a-z -]+)", c):
    if m.group(2) in RK and m.group(3) in RK and not COL and RK[m.group(3)] < RK[m.group(2)]:
        fix.append(m.group(1))
if fix:
    lines = open(f"{D}/notes.final.txt").read().splitlines()
    names = [l.split("|")[0].strip() for l in lines]
    for f in fix:
        best = difflib.get_close_matches(f, names, 1, 0.5)
        if best:
            i = names.index(best[0]); lines[i] = f"{best[0]} | ?"; easier.append(f"{f} (as {best[0]}): read easier")
    open(f"{D}/notes.final.txt", "w").write("\n".join(lines) + "\n")
    p = subprocess.run([sys.executable, "tools/map_read.py", "notes", rid, f"{D}/notes.final.txt", "--source", source, *COL],
                       cwd=ROOT, capture_output=True, text=True)
print(p.stdout.strip().splitlines()[0] if p.stdout.strip() else p.stderr[-300:])
print("easier, held:", easier or "none")
