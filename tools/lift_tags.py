"""How the build reads a lift's OpenStreetMap tags (#662). Standard library only, so its test runs anywhere."""
import math
import re

STAND_IN = ("Lift", "Surface lift", "Magic carpet")   # what the build calls a lift that has no name on OpenStreetMap


def in_config(cfg, key, way, name):
    """Is this lift named in a config list (two_way_lifts, isolated_lifts), by its OpenStreetMap way number or its name?
    The number is the safe way: "Lift" means every lift without a name (it let skiers ride down two chairs at Biwako)."""
    return any(str(x) in (str(way), name) for x in cfg.get(key) or [])


def winter_oneway(t):
    """OpenStreetMap's conditional one-way tag says the lift runs one way in winter: "yes @ winter", "yes @ (Dec-Apr)"."""
    c = (t.get("oneway:conditional") or "").lower()
    return bool(re.search(r"\byes\s*@\s*\(?\s*(winter|dec|nov|jan)", c))


def summer_ride(t):
    """A summer toboggan run or alpine coaster drawn as a lift (Tegelberg, Hündle: Sommerrodelbahn), or a lift tagged as
    running in summer only: not a ski lift (#662)."""
    if "aerialway" not in t:
        return False
    return (t.get("attraction") in ("summer_toboggan", "alpine_coaster") or t.get("seasonal") == "summer"
            or bool(re.search(r"sommerrodel|summer toboggan|alpine ?(coaster|slide)|luge d'été", t.get("name") or "", re.I)))


# the most people one chair, cabin or T-bar of each kind can carry; more than that is a slip (often people per hour)
MOST_SEATS = {"chair": 10, "gondola": 40, "tram": 250, "train": 600, "funicular": 600, "surface": 4, "carpet": 4}


def lift_seats(kind, occupancy):
    """People per chair or cabin from OpenStreetMap's aerialway:occupancy, 0 when it is not known. Chairs and cabins on
    one rope ("6,8", "8/10") count as the smaller of the two, so a group is never told that it fits when it may not."""
    said = [int(n) for n in re.findall(r"\d+", occupancy or "")]
    if not said:
        return 0
    seats = said[0] if kind in ("tram", "train", "funicular") else min(said)   # "80+1" is 80 riders and an attendant
    return seats if seats <= MOST_SEATS.get(kind, 0) else 0


# normal speeds in m/s along the line, and the slowest and fastest a tagged ride time may come to (#816)
SPEED = {"tram": 8.0, "gondola": 5.0, "chair": 2.4, "carpet": 0.8, "surface": 2.5, "train": 6.0, "funicular": 8.0}
FASTEST = {"tram": 12.5, "gondola": 8.0, "chair": 7.0, "surface": 5.0, "rope": 12.0, "train": 12.5, "funicular": 12.5}
SLOWEST = 0.6
FAST_CHAIR = 5.0
FAST_NAME = re.compile(r"xpress|ekspress|\bexpres\b|\bhi(gh)?[- ]?speed\b|高速", re.I)   # a chair whose own name says that it is fast (#841)
WHOLE = {"gondola": (2.0, 6.3), "chair": (2.0, 6.1)}   # slowest and fastest for a lift put together from its pieces


def fits(kind, length, sec, style=None):
    """Can this lift take so many seconds for its length?"""
    return kind == "carpet" or SLOWEST <= length / sec <= FASTEST["rope" if style == "rope" else kind]


def seconds(kind, length, tag, style=None):
    """aerialway:duration is minutes, written 7, 7.5 or 8:30. With three parts it is hours, minutes and seconds, and so is
    "00:03" where the lift could not run that fast: a cable car of 1.9 km took 3 seconds. 0 when there is no time."""
    try:
        p = [float(x) for x in (tag or "0").split(":")]
    except ValueError:
        return 0
    if len(p) > 3:
        return 0
    if len(p) == 3:
        return p[0] * 3600 + p[1] * 60 + p[2]
    s = p[0] * 60 + (p[1] if len(p) == 2 else 0)
    return s * 60 if len(p) == 2 and s > 0 and not fits(kind, length, s, style) and fits(kind, length, s * 60, style) else s


def share_ride_time(lifts, meet=10):
    """A lift mapped in pieces often has the time of the whole ride on every piece. Pieces that follow each other, the top of
    one at the bottom of the next, with the same kind, time and name (numbers and the words for upper and lower apart; a
    gondola's pieces may be named after their stations) share it by length, but only where the whole then runs at a
    usual speed (WHOLE); if not, each piece keeps the time it has. Changes "dur"."""
    def base(n):
        return re.sub(r"\b([ivx]+|\d+|upper|lower)\b|\W", "", n.lower())

    def follow(p, q):
        return (p["dur"] > 0 and p["kind"] == q["kind"] and p["dur"] == q["dur"] and not (p.get("ours") or q.get("ours"))
                and (p["kind"] == "gondola" or base(p["name"]) == base(q["name"]))
                and min(math.dist(p["ends"][1], q["ends"][0]), math.dist(q["ends"][1], p["ends"][0])) <= meet)
    left = list(lifts)
    while left:
        group = [left.pop(0)]
        for g in group:
            more = [i for i, x in enumerate(left) if follow(g, x)]
            group += [left[i] for i in more]
            left = [x for i, x in enumerate(left) if i not in more]
        whole = sum(x["len"] for x in group)
        slowest, fastest = WHOLE.get(group[0]["kind"], (SLOWEST, 6.1))
        if len(group) > 1 and slowest <= whole / group[0]["dur"] <= fastest:
            for x in group:
                x["dur"] *= x["len"] / whole


def ride_times(lifts):
    """Sets "dur", the seconds a ride takes, on every lift: {name, kind, len, ends: (bottom, top), tag, seats, style, ours,
    detach}.
    A tagged time the lift cannot have is left out and it gets the normal speed of its kind. `ours`: the time stands in our own
    config, from the resort, and is never refused. Returns the warnings."""
    out = []
    for x in lifts:
        x["dur"] = seconds(x["kind"], x["len"], x.get("tag"), x.get("style"))
    share_ride_time(lifts)
    for x in lifts:
        if x["dur"] > 0 and (x.get("ours") or fits(x["kind"], x["len"], x["dur"], x.get("style"))):
            continue
        refused = x["dur"] > 0
        if refused:
            out.append(f"lift {x['name']}: a ride time of {x['tag']} would be {x['len'] / x['dur']:.2g} m/s over {x['len']:.0f} m, left out")
        # fast (#841): a chair OpenStreetMap or our config calls detachable, or named an express; else one with six or more seats that
        # has a time at all. detach False ("no" in the config) keeps a chair slow whatever its name says. The number of seats alone
        # says nothing: many quads are slow
        d = x.get("detach")
        fast = x["kind"] == "chair" and d is not False and (d or FAST_NAME.search(x["name"]) or refused and x.get("seats", 0) >= 6)
        x["dur"] = x["len"] / (FAST_CHAIR if fast else SPEED[x["kind"]])
    return out
