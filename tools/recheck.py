#!/usr/bin/env python3
"""Run every automatic step of a mountain's full check, in the fixed order of tools/bulk/hand-check-method.md, and
print a pass/fail summary. The judgement steps are listed at the end for the session to do by hand.

usage: python3 tools/recheck.py <id> [--work DIR] [--no-build] [--aerial] [--keep-osm] [--offline] [--json OUT]

  --no-build   do not rebuild: check the map on disk as it is (after a config change, rebuild first)
  --keep-osm   rebuild from the OpenStreetMap extract already in the work folder (default: download today's)
  --aerial     also run the aerial-photo check (tools/align_trails.py; 30 to 60 minutes on a big mountain)
  --offline    download nothing: rebuild with tools/pipeline.py --offline from the extract in the work folder, compare
               with the map on disk before the rebuild (not the live site's copy), and run the whole-resort check
               on <work>/whole/<id>.osm, or on the build's own extract when that is missing. Not with --aerial

It never uploads anything: the map stays on disk, nothing goes to R2. Statuses: PASS, FAIL (fix before the map can
count as checked), LOOK (a person must read the lines shown), SKIP (not run, with why), HAND (always a person's job).
Exit 1 when a step FAILs. Docs: docs/MAP_FRESHNESS.md and tools/bulk/hand-check-method.md.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import freshness as F  # noqa: E402

PY = sys.executable
UA = "weski-build"
LIVE = os.environ.get("APP_URL", "https://skiwithme.builtbyroger.app")


def sh(cmd, timeout=3600, env=None):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=timeout, env=env)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def tail(text, n=6):
    lines = [l for l in text.strip().splitlines() if l.strip()]
    return "\n".join(lines[-n:])


def load(p, default=None):
    return F.load_json(p, default)


# ------------------------------------------------------------------ comparing with the live map
def run_lengths(resort, shown_only=True):
    out = {}
    for t in resort.get("trails", []):
        if shown_only and (t.get("hidden") or t.get("ok") is False):
            continue
        n = t.get("name") or ""
        if n:
            out[n] = out.get(n, 0) + float(t.get("len") or 0)
    return out


def compare_live(new, old, limit_m=15):
    """Lines a person must explain: runs that appear, disappear or change length by more than limit_m, lifts and
    places that appear or disappear."""
    a, b = run_lengths(new), run_lengths(old)
    msgs = []
    for n in sorted(set(a) | set(b)):
        if n not in b:
            msgs.append(f"run new: {n} ({a[n]:.0f} m)")
        elif n not in a:
            msgs.append(f"run gone: {n} (was {b[n]:.0f} m)")
        elif abs(a[n] - b[n]) > limit_m:
            msgs.append(f"run length: {n} {b[n]:.0f} m -> {a[n]:.0f} m")
    la = {l.get("name") for l in new.get("lifts", []) if l.get("name")}
    lb = {l.get("name") for l in old.get("lifts", []) if l.get("name")}
    msgs += [f"lift new: {n}" for n in sorted(la - lb)] + [f"lift gone: {n}" for n in sorted(lb - la)]
    pa = {p.get("name") for p in new.get("pois", []) if p.get("name")}
    pb = {p.get("name") for p in old.get("pois", []) if p.get("name")}
    msgs += [f"place new: {n}" for n in sorted(pa - pb)] + [f"place gone: {n}" for n in sorted(pb - pa)]
    return msgs


def lifts_check(rid, resort):
    """Listed lifts not on the map and not explained (official json lifts, lifts_explained)."""
    from official_ratings import missing_lifts
    off = load(os.path.join(HERE, "official", f"{rid}.json"), {}) or {}
    listed = off.get("lifts") or []
    if not listed:
        return None, []
    on_map = [l.get("name") for l in resort.get("lifts", []) if l.get("name") and not l.get("hidden")]
    explained = set((off.get("lifts_explained") or {}).keys())
    return len(listed), [n for n in missing_lifts(listed, on_map) if n not in explained]


def places(resort):
    lifts = {l.get("name") for l in resort.get("lifts", [])}
    return sorted({p.get("name") for p in resort.get("pois", []) if p.get("name") and p.get("name") not in lifts
                   and not re.sub(r" \((?:base|top)\)$", "", p["name"]) in lifts})


# ------------------------------------------------------------------ the steps
class Report:
    def __init__(self, rid):
        self.rid, self.rows = rid, []

    def add(self, step, status, detail=""):
        self.rows.append({"step": step, "status": status, "detail": detail})
        print(f"[{status:4s}] {step}" + (("\n       " + detail.replace("\n", "\n       ")) if detail else ""), flush=True)

    def failed(self):
        return any(r["status"] == "FAIL" for r in self.rows)


def main(argv=None):
    a = list(sys.argv[1:] if argv is None else argv)
    if not a or a[0].startswith("-"):
        raise SystemExit(__doc__)
    rid = a[0]
    work = a[a.index("--work") + 1] if "--work" in a else os.environ.get("PIPE_WORK", "/tmp/weski-pipe")
    out_json = a[a.index("--json") + 1] if "--json" in a else None
    build, aerial, keep_osm = "--no-build" not in a, "--aerial" in a, "--keep-osm" in a
    offline = "--offline" in a
    if offline and aerial:
        raise SystemExit("--offline cannot be used with --aerial: the aerial photos are downloaded")
    if offline:
        keep_osm = True
        os.environ["WESKI_OFFLINE"] = "1"   # every step run below refuses to download (tools/pipeline.py --offline)
    data = os.path.join(ROOT, "public", "data", rid)
    cfg_p = os.path.join(HERE, "resorts", f"{rid}.json")
    cfg = load(cfg_p)
    if not cfg:
        raise SystemExit(f"no config tools/resorts/{rid}.json")
    rec = F.records().get(rid) or {}
    R = Report(rid)
    print(f"Full check of {rid}: automatic steps (tools/bulk/hand-check-method.md)\n")

    # 1. newest trail map first
    if offline:
        R.add("1 newest trail map", "SKIP", "--offline: skimap.org not read; look for the newest map on the resort's site")
    else:
        try:
            import freshness_detect as D
            sk = D.check_skimap(rid, rec, {})
            tm = rec.get("trail_map") or {}
            nw = sk.get("newest")
            have = tm.get("season") or tm.get("year")
            if sk.get("error"):
                R.add("1 newest trail map", "LOOK", f"{sk['error']}: find it with tools/skimap.py find, and on the resort's own site")
            else:
                msg = f"ours: {have or 'no season recorded'} ({tm.get('source') or 'no trail map recorded'})\n" \
                      f"newest winter map on skimap.org area {sk['area']}: {nw[0]} map {nw[1]} {nw[2]}" if nw else "skimap.org lists no winter map"
                newer = nw and (D.map_start(tm) is None or int(nw[0]) > D.map_start(tm))
                R.add("1 newest trail map", "LOOK" if newer else "PASS", msg + ("\nalso look on the resort's own site: it is often newer" if newer else ""))
        except Exception as e:     # noqa: BLE001
            R.add("1 newest trail map", "SKIP", f"skimap.org not read ({e}); look on the resort's site")

    # 2. no Map Studio pull request open for it
    code, txt = sh(["git", "ls-remote", "origin", f"refs/heads/studio/{rid}"], timeout=60)
    if code:
        R.add("2 no open Map Studio edit", "SKIP", tail(txt, 2))
    else:
        R.add("2 no open Map Studio edit", "FAIL" if txt.strip() else "PASS",
              "studio/<id> branch open: merge or close it first (CLAUDE.md)" if txt.strip() else "")

    # 3. the map on disk, and a copy of the live one
    if not os.path.exists(os.path.join(data, "resort.json")) and offline:
        R.add("3 map on disk", "FAIL", f"--offline: public/data/{rid}/resort.json is not on disk (node tools/maps_r2.mjs pull {rid})")
    elif not os.path.exists(os.path.join(data, "resort.json")):
        code, txt = sh(["node", "tools/maps_r2.mjs", "pull", rid], timeout=600)
        R.add("3 map on disk", "PASS" if code == 0 else "FAIL", tail(txt, 2))
    else:
        R.add("3 map on disk", "PASS")
    live_p = os.path.join(work, "live", rid, "resort.json")
    os.makedirs(os.path.dirname(live_p), exist_ok=True)
    if offline and os.path.exists(os.path.join(data, "resort.json")):   # the map on disk before this rebuild stands in
        shutil.copy(os.path.join(data, "resort.json"), live_p)
        R.add("3 copy of the live map", "LOOK", f"--offline: the map on disk before the rebuild, not the live site's ({live_p})")
    elif offline:
        live_p = None
    else:
        try:
            req = urllib.request.Request(f"{LIVE}/data/{rid}/resort.json", headers={"User-Agent": UA})
            open(live_p, "wb").write(urllib.request.urlopen(req, timeout=120).read())
            R.add("3 copy of the live map", "PASS", os.path.relpath(live_p, ROOT) if live_p.startswith(ROOT) else live_p)
        except Exception as e:     # noqa: BLE001
            live_p = None
            R.add("3 copy of the live map", "SKIP", f"not downloaded ({e}): a new mountain, or the site did not answer")

    # 4. rebuild with today's OpenStreetMap
    osm = os.path.join(work, f"{rid}.osm")
    if build:
        cmd = [PY, "tools/pipeline.py", rid, "--no-index", "--work", work] + (["--offline"] if offline else [] if keep_osm else ["--fresh-osm"])
        code, txt = sh(cmd, timeout=7200)
        R.add("4 rebuild with today's OpenStreetMap", "PASS" if code == 0 else "FAIL",
              tail(txt, 4) + f"\nlog: {work}/{rid}.log; card: tools/cards/{rid}.md")
    else:
        R.add("4 rebuild with today's OpenStreetMap", "SKIP", "--no-build")
    resort = load(os.path.join(data, "resort.json"), {}) or {}
    card = ""
    try:
        card = open(os.path.join(HERE, "cards", f"{rid}.md")).read()
    except OSError:
        pass
    looks = [l.strip("- ").replace("**", "") for l in card.splitlines() if l.startswith("- **LOOK")]
    R.add("4 score card", "LOOK" if looks else "PASS", "\n".join(looks[:12]))

    # 5. compare with the live map
    if live_p:
        msgs = compare_live(resort, load(live_p, {}) or {})
        R.add("5 compared with the live map", "LOOK" if msgs else "PASS",
              ("explain each line (hand-check-method.md step 2):\n" + "\n".join(msgs[:40]) +
               (f"\n...and {len(msgs) - 40} more" if len(msgs) > 40 else "")) if msgs else "no run, lift or place changed")
    else:
        R.add("5 compared with the live map", "SKIP", "no live copy")

    # 6. ratings against the resort's own list
    if os.path.exists(os.path.join(HERE, "official", f"{rid}.json")):
        code, txt = sh([PY, "tools/official_ratings.py", "check", rid])
        diff = re.search(r"(\d+) with a different rating", txt)
        bad = code != 0 or (diff and int(diff.group(1)) > 0)
        guess = re.search(r"(\d+) shown runs rated by guess", card)
        st = "FAIL" if bad else ("LOOK" if guess and int(guess.group(1)) > 0 else "PASS")
        R.add("6 ratings against the resort's list", st, tail(txt, 4) + (f"\ncard: {guess.group(0)}" if guess else ""))
    else:
        R.add("6 ratings against the resort's list", "FAIL", "no tools/official/<id>.json: ratings not checked (docs/TRAIL_RATINGS.md)")

    # 7. does it exist?
    if os.path.exists(osm):
        code, txt = sh([PY, "tools/verify_exists.py", rid, osm, "--list"])
        hits = [l for l in txt.splitlines() if re.search(r"run hidden|lift to review|run kept", l)]
        R.add("7 does it exist (verify_exists)", "FAIL" if code else ("LOOK" if hits else "PASS"), "\n".join(hits[:20]) or tail(txt, 2))
    else:
        R.add("7 does it exist (verify_exists)", "SKIP", f"no OpenStreetMap extract at {osm}: rebuild first")

    # 8. lifts
    n, missing = lifts_check(rid, resort)
    if n is None:
        R.add("8 lifts on the resort's list", "LOOK", "the official json has no \"lifts\": add the resort's lift list")
    else:
        R.add("8 lifts on the resort's list", "FAIL" if missing else "PASS",
              f"{n - len(missing)} of {n} on the map" + (f"; missing, not explained: {', '.join(missing)}" if missing else "")
              + "\ncheck the kinds by hand (chair, gondola, surface, carpet)")

    # 9. the whole resort
    whole = os.path.join(work, "whole", f"{rid}.osm")
    if offline and not os.path.exists(whole) and os.path.exists(osm):   # no wider extract: check against the build's own
        os.makedirs(os.path.dirname(whole), exist_ok=True)
        shutil.copy(osm, whole)
        R.add("9 whole resort: extract", "LOOK", "--offline: no wider extract, so lifts just outside the build's box are not seen")
    code, txt = sh([PY, "tools/whole_check.py", rid, "--work", os.path.join(work, "whole")], timeout=1800)
    R.add("9 whole resort (whole_check)", "PASS" if code == 0 and f"{rid}: ok" in txt else "FAIL", tail(txt, 4))

    # 10. joins and directions
    cj = os.path.join(work, f"{rid}.connections.json")
    code, txt = sh([PY, "tools/check_connections.py", rid, "--json", cj, "--quiet"])
    found = (load(cj, {}) or {}).get(rid) or {}
    allow = load(os.path.join(ROOT, "tests", "fixtures", "connections", f"{rid}.json"), {}) or {}
    fresh = [f"{k}: {p}" for k in ("unreachable", "dead_end", "outside_core", "lift_end", "uphill", "doubled")
             for p in found.get(k, []) if p not in (allow.get(k) or {})]
    longj = found.get("long_join", [])
    R.add("10 joins and directions (check_connections)", "FAIL" if code or fresh else ("LOOK" if longj else "PASS"),
          ("\n".join(fresh[:20]) if fresh else "nothing new against the allow-list")
          + (f"\nlong joins to look at: {len(longj)}" if longj else ""))

    # 11. runs that climb
    dj = os.path.join(work, f"{rid}.downhill.json")
    code, txt = sh(["node", "tools/check_downhill.mjs", rid, "--json", dj])
    climbs = load(dj, []) or []
    R.add("11 runs that climb (check_downhill)", "LOOK" if climbs else ("PASS" if code == 0 else "FAIL"),
          "\n".join(f"{c.get('name') or c.get('id')}: {c.get('climb', c.get('rise', '?'))} m" for c in climbs[:15]) if climbs else tail(txt, 1))

    # 12. the safety checks for hand fixes
    if live_p:
        code, txt = sh([PY, "tools/line_checks.py", "all", rid, "--before", live_p])
        R.add("12 line checks (height, hides, moves, order, ratings)", "PASS" if code == 0 else "FAIL", tail(txt, 8))
    else:
        R.add("12 line checks (height, hides, moves, order, ratings)", "SKIP", "no live copy to compare with")

    # 13. aerial photos
    src = (rec.get("aerial") or {}).get("source")
    if not src:
        R.add("13 aerial photos", "SKIP", "no aerial photo source for this country (docs/LINE_ACCURACY.md)")
    elif not aerial:
        R.add("13 aerial photos", "SKIP", f"run with --aerial (source {src}), or by hand: tools/align_trails.py {rid} {src} --only all --json <f> --debug <dir>")
    else:
        aj = os.path.join(work, f"{rid}.align.json")
        code, txt = sh([PY, "tools/align_trails.py", rid, src, "--only", "all", "--json", aj, "--debug", os.path.join(work, f"{rid}-align")], timeout=4 * 3600)
        R.add("13 aerial photos", "LOOK" if code == 0 else "FAIL", tail(txt, 6) + f"\nlook at the pictures in {work}/{rid}-align of runs off by more than 15 m")

    # 14. places
    pl = places(resort)
    R.add("14 places", "HAND", f"{len(pl)} places to read: " + ", ".join(pl[:60]) + (" ..." if len(pl) > 60 else ""))

    # summary
    print("\nSummary")
    for r in R.rows:
        print(f"  {r['status']:4s}  {r['step']}")
    print("\nBy hand (hand-check-method.md): explain every LOOK line; draw listed runs missing from OpenStreetMap from the"
          " trail map, aerial photos and terrain (extra_trails, marked approximate); read the places; settle questions"
          " with the evidence and leave only what cannot be decided for the owner; then the tests with only this map"
          f" on disk, the checklist row, and the freshness record (python3 tools/freshness.py set {rid} ...).")
    if out_json:
        json.dump({"id": rid, "steps": R.rows}, open(out_json, "w"), indent=1)
    return 1 if R.failed() else 0


if __name__ == "__main__":
    sys.exit(main())
