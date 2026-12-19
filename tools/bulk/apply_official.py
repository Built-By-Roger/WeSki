#!/usr/bin/env python3
"""Apply each resort's own rating list (tools/official/<id>.json) to its built map without rebuilding it: fresh
OpenStreetMap extract, build_zones.py, verify_exists.py. Writes a before/after summary per resort to OUT/<id>.json
(ratings made harder or easier, runs and lifts hidden). usage: apply_official.py <repo root> <OUT> <id> ..."""
import json, math, os, subprocess, sys, time

ROOT, ids, OUT = sys.argv[1], sys.argv[3:], sys.argv[2]
W = os.environ.get("APPLY_WORK", "/tmp/weski-apply")
os.makedirs(W, exist_ok=True); os.makedirs(OUT, exist_ok=True)
PY = sys.executable


def snap(rid):
    R = json.load(open(f"{ROOT}/public/data/{rid}/resort.json"))
    T = {f"{t.get('osm')}|{t.get('name')}": [t.get("d"), bool(t.get("hide")), t.get("ok")] for t in R["trails"]}
    L = {f"{l.get('osm')}|{l.get('name')}": bool(l.get("hide")) for l in R["lifts"]}
    return T, L, R["sources"].get("ratings")


def run(cmd, log):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    open(log, "a").write(f"$ {' '.join(cmd)}\n{p.stdout}\n{p.stderr}\n")
    if p.returncode:
        raise RuntimeError(f"{cmd[1] if len(cmd) > 1 else cmd[0]} exit {p.returncode}: {p.stderr.strip()[-300:]}")


for rid in ids:
    res = f"{OUT}/{rid}.json"
    if os.path.exists(res):
        continue
    log, t0 = f"{W}/{rid}.log", time.time()
    open(log, "w").close()
    try:
        if not os.path.exists(f"{ROOT}/public/data/{rid}/resort.json"):
            run(["node", "tools/maps_r2.mjs", "pull", rid], log)
        T0, L0, src0 = snap(rid)
        cfg = json.load(open(f"{ROOT}/tools/resorts/{rid}.json"))
        b = cfg["osm_bbox"]
        osm = f"{W}/{rid}.osm"
        if not os.path.exists(osm):
            span = max(b[2] - b[0], b[3] - b[1])
            run([PY, "tools/dev/osmget.py", osm, *map(str, b), str(max(2, math.ceil(span / 0.04)))], log)
        run([PY, "tools/build_zones.py", f"tools/resorts/{rid}.json", osm, f"public/data/{rid}"], log)
        run([PY, "tools/verify_exists.py", rid, osm, "--list"], log)
        T1, L1, src1 = snap(rid)
        ch = {"harder": [], "easier": [], "hidden": [], "shown": [], "lifts_hidden": [], "lifts_shown": []}
        for k, (d, h, ok) in T1.items():
            if k not in T0:
                continue
            d0, h0, _ = T0[k]
            nm = k.split("|", 1)[1]
            if not h and d != d0:
                ch["harder" if (d if isinstance(d, (int, float)) else 9) > (d0 if isinstance(d0, (int, float)) else 9) else "easier"].append([nm, d0, d])
            if h and not h0:
                ch["hidden"].append(nm)
            if h0 and not h:
                ch["shown"].append(nm)
        for k, h in L1.items():
            if k in L0 and h != L0[k]:
                ch["lifts_hidden" if h else "lifts_shown"].append(k.split("|", 1)[1])
        out = {"id": rid, "ok": True, "src": src1, "src_before": src0, "secs": round(time.time() - t0),
               "runs_shown": [sum(1 for v in T0.values() if not v[1]), sum(1 for v in T1.values() if not v[1])],
               "lift_count": [sum(1 for v in L0.values() if not v), sum(1 for v in L1.values() if not v)],
               "listed": sum(1 for v in T1.values() if v[2] and not v[1]),
               "guess": sum(1 for v in T1.values() if v[0] == "u" and not v[1]), **ch}
    except Exception as e:
        out = {"id": rid, "ok": False, "err": str(e)[-400:]}
    json.dump(out, open(res, "w"), ensure_ascii=False)
    print(rid, "ok" if out["ok"] else "FAIL", flush=True)
