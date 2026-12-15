#!/usr/bin/env python3
"""ratings_triage.py <id>...: for each resort, picks the newest skimap map (like ratings_pick.py), downloads it and
prints how many of the built map's run names appear in the map's own text layer. Only maps with a high share are
worth sending to a reader; numbered or image-only maps score near 0 and cannot be matched by name."""
import json, os, re, subprocess, sys, unicodedata
R = os.environ.get("RATINGS_WORK", "/tmp/weski-ratings")
def norm(s): return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()).strip()
for rid in sys.argv[1:]:
    pick = subprocess.run([sys.executable, "tools/bulk/ratings_pick.py", rid], capture_output=True, text=True).stdout.strip()
    f = [x.strip() for x in pick.split("|")]
    if len(f) < 4 or not f[2].isdigit(): print(rid, "| no map"); continue
    if not os.path.exists(f"public/data/{rid}/resort.json"): subprocess.run(["node", "tools/maps_r2.mjs", "pull", rid], capture_output=True)
    D = f"{R}/{rid}"; os.makedirs(D, exist_ok=True)
    raw = f"{D}/raw"
    if subprocess.run([sys.executable, "tools/skimap.py", "get", f[2], raw], capture_output=True).returncode: print(rid, "| get fail"); continue
    if open(raw, "rb").read(4) != b"%PDF": print(rid, f[2], "| image map (read by eye)"); continue
    txt = norm(subprocess.run(["pdftotext", "-layout", raw, "-"], capture_output=True, text=True).stdout)
    names = [n for n in (t.get("name") for t in json.load(open(f"public/data/{rid}/resort.json"))["trails"]) if n]
    names = sorted(set(names)); hit = sum(1 for n in names if norm(n) and f" {norm(n)} " in f" {txt} ")
    print(rid, f[2], "|", f[1], "|", f"{hit}/{len(names)} names in text", "|", f[3][:40])
