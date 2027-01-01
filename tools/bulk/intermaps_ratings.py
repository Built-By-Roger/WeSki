#!/usr/bin/env python3
"""intermaps_ratings.py <id> <intermaps map> [--multi]
Writes tools/official/<id>.json from the typed data behind a resort's own interactive piste map
(winter.intermaps.com/<map>/data?lang=de): easy/blue = blue, medium/red = red, difficult/black = black,
very easy = green, ski routes = route. Slopes without a rating are left out. A slope whose subtitle names two
colours takes the harder one. Each slope is listed under its title and under the title without its leading number.
A name that appears twice with different ratings is kept at the harder rating, or with --multi (a map that covers
several resorts, so equal names can be different runs) left out. Runs the resort lists easier than our built map are
removed afterwards (kept at the map's rating). Prints the removed names."""
import json, re, subprocess, sys, urllib.request, datetime, os
rid, mp = sys.argv[1], sys.argv[2]
multi = "--multi" in sys.argv
req = urllib.request.Request(f"https://winter.intermaps.com/{mp}/data?lang=de", headers={"User-Agent": "weski-build"})
d = json.load(urllib.request.urlopen(req, timeout=60))
LV = {"very-easy": 0, "easy": 1, "medium": 2, "difficult": 3}
SUB = [("schwer", 3), ("schwarz", 3), ("mittel", 2), ("rot", 2), ("leicht", 1), ("blau", 1)]
seen = {}
def add(name, lv):
    seen.setdefault(name.strip(), []).append(lv)
nums = {}
for s in d["slopes"]:
    p = s["popup"]; title = p.get("title", "").strip()
    sub = s["subtitle"].lower()
    if sub.startswith(("skiroute", "ski route")): lv = 4   # "Skirouten" and the newer "Skiroute"
    else:
        lv = LV.get(p.get("difficulty"))
        for w, v in SUB:
            if w in sub and (lv is None or v > lv): lv = v
    if lv is None or not title: continue
    add(title, lv)
    short = re.sub(r"^(\d+[a-zA-Z]?|[A-Z])\s*[-.:]?\s+(?=\D)", "", title)
    if short != title and len(short) > 2: add(short, lv)
    num = (s.get("number") or "").strip()
    if num: nums.setdefault(num, []).append(lv)
runs = {}
for n, l in seen.items():
    if multi and len(set(l)) > 1: continue
    runs[n] = max(l)
out = {"source": f"interactive piste map of the resort (winter.intermaps.com/{mp})",
       "fetched": datetime.date.today().isoformat(), "scheme": "colour", "runs": dict(sorted(runs.items())), "blue_black": []}
nn = {n: max(l) for n, l in nums.items() if not (multi and len(set(l)) > 1)}
if nn and all(re.match(r"^\d+[a-zA-Z]?$", n) for n in nn): out["numbers"] = dict(sorted(nn.items()))
path = f"tools/official/{rid}.json"
json.dump(out, open(path, "w"), ensure_ascii=False, indent=1)
RK = {"green": 0, "blue": 1, "blue-black": 1.5, "red": 2, "black": 3, "double black": 3, "ski route": 4, "route": 4}
norm = lambda x: re.sub(r"\W+", "", x.lower())
removed = []
for _ in range(6):
    json.dump(out, open(path, "w"), ensure_ascii=False, indent=1)
    c = subprocess.run([sys.executable, "tools/official_ratings.py", "check", rid], capture_output=True, text=True).stdout
    bad = [m.group(1) for m in re.finditer(r"\[rating\] (.+?): map ([a-z -]+), resort ([a-z -]+)", c)
           if RK.get(m.group(2)) is not None and RK.get(m.group(3)) is not None and RK[m.group(3)] < RK[m.group(2)]]
    if not bad: break
    for b in bad:
        for k in list(out["runs"]):
            if norm(b) and (norm(k) == norm(b) or norm(b) in norm(k) or norm(k) in norm(b) and len(norm(k)) > 5):
                removed.append(k); del out["runs"][k]
json.dump(out, open(path, "w"), ensure_ascii=False, indent=1)
print(len(out["runs"]), "runs; removed (resort easier than map, kept at map's rating):", removed)
