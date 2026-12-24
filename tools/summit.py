"""The summit a mountain is shown with: the highest place a skier can reach on what the app shows (#812).

Hidden runs and lifts, and runs marked as not on the resort's map, do not count: they are often backcountry far above the
lifts. What is hidden for one winter only does count, so that its height comes back with it (ONE_WINTER, the same words
as docs/CLOSED_THIS_WINTER.md is checked for).
"""
import re

ONE_WINTER = re.compile(r"(only|for) (for )?(this|the) winter|winter( \(?20\d\d-\d\d\)?)? only|bring it back", re.I)


def counts(t):
    return not t.get("unof") and (not t.get("hide") or bool(ONE_WINTER.search(str(t["hide"]))))


def pick(trails, lifts):
    """(height, x, y) of the summit, from the runs and lifts of a map; None when nothing is shown."""
    lifts = [L for L in lifts if counts(L)]
    lifts = [L for L in lifts if L["kind"] not in ("carpet", "surface")] or lifts
    best = [(L["top"], L["pts"][-2], L["pts"][-1]) for L in lifts]
    # hike-to terrain can start above the highest lift; at the same height the lift's top is the place
    best += [(T["top"], T["pts"][0], T["pts"][1]) for T in trails if counts(T)]
    return max(best, key=lambda b: b[0], default=None)


def of_map(r):
    """(height, [lat, lon]) of the summit of a finished map (resort.json)."""
    best = pick(r["trails"], r["lifts"])
    if best is None:
        return r["summary"]["top"], r["summary"]["summit"]
    p = r["proj"]
    a, b = best[1] - p["xm"], best[2] - p["ym"]
    q = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
    return best[0], [round(p[o] + sum(c * w for c, w in zip(p[k], q)), 5) for o, k in (("lat0", "clat"), ("lon0", "clon"))]
