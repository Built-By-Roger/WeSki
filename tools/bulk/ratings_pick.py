import json, re, subprocess, sys
BAD = re.compile(r"summer|bike|uphill|hik|plan|propos|base area|lodge|rv |snowmobile|nordic|cross|parking|village|community|course|scramble|replacement|alignment|access|master|construction|lift line|rental|clubhouse", re.I)
for rid in sys.argv[1:]:
    c = json.load(open(f"tools/resorts/{rid}.json"))
    parts = [x.strip() for x in c.get("region", "").split(",")]
    st = parts[0]
    nm = c["name"]
    words = nm.replace("(", " ").split()
    area = None
    for q, st in [(q, s) for s in dict.fromkeys([parts[0], parts[-1]]) for q in (" ".join(words[:2]), words[0])]:
        out = subprocess.run([sys.executable, "tools/skimap.py", "find", st, q], capture_output=True, text=True).stdout.strip().splitlines()
        if out and re.match(r"^\d+ ", out[0]):
            area = out[0]; break
    if not area:
        print(rid, "| no area"); continue
    aid = area.split()[0]
    maps = subprocess.run([sys.executable, "tools/skimap.py", "maps", aid], capture_output=True, text=True).stdout.splitlines()
    good = [m for m in maps if not BAD.search(m)]
    pick = good[0].split()[1] if good else None
    print(rid, "|", area, "|", pick, "|", (good[0] if good else "none")[:60], "| of", len(maps))
