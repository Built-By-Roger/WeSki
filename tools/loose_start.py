"""Where to join a run whose top hangs loose: the way in that directions can really use.

Used by join_cut_off in tools/build_data.py and by tools/rejoin_starts.py (live maps). Until 2026-12-24 the nearest point won,
whatever the climb: 24 named runs hung on a walk that climbs over 25 m, which directions take only when nothing else is left,
while a point a little farther up led across or down to the same start.
"""
import math

SKI_MOST, WALK_MOST = 400, 250   # metres in a straight line
SKI_DETOUR = 250                 # a way on skis may be this much longer than the walk it replaces
SKI_DROP = 3                     # it starts at most this far below the top of the run
MOST_UP = 25                     # metres of climb: the normal uphill setting in src/routing.js
STEEPEST = 18                    # degrees, over the steepest 30 m
STEP, WINDOW = 5.0, 30.0         # measured like a join in src/routing.js
STATION = 10                     # metres: a line this close to a lift station crosses it


def measure(q, p, elev):
    """The ground on the straight line from q to p: (metres climbed, its steepest 30 m in degrees)."""
    total = math.dist(q, p)
    if total <= 0:
        return 0.0, 0.0
    n = max(1, math.ceil(total / STEP))
    z = [elev(q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n) for i in range(n + 1)]
    k = min(n, math.ceil(min(WINDOW, total) / (total / n) - 1e-6))
    steep = max(abs(z[i + k] - z[i]) for i in range(n + 1 - k)) / (k * total / n)
    return sum(max(0.0, b - a) for a, b in zip(z, z[1:])), math.degrees(math.atan(steep))


def _near(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)))
    return math.dist(p, (a[0] + t * dx, a[1] + t * dy))


def _cross(a, b, c, d):
    side = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return side(a, b, c) * side(a, b, d) < 0 and side(c, d, a) * side(c, d, b) < 0


def in_the_way(q, p, stations, barred):
    """What the line from q to p runs over: lift stations (not the one it starts or ends at) and barred lines."""
    hit = {("station", i) for i, s in enumerate(stations) if min(math.dist(s, q), math.dist(s, p)) > STATION and _near(s, q, p) <= STATION}
    return hit | {("barred", i) for i, L in enumerate(barred) if any(_cross(q, p, a, b) for a, b in zip(L, L[1:]))}


def pick(cands, top, elev, stations=(), barred=()):
    """cands: [(point, where, harder)], every point the lifts reach; harder: on a run harder than this one, so a skier who may
    use this run may not get there. Returns (how, metres, where) with how "ski", "walk" or None.

    First the ways directions can use: from no harder run, little climb, at most STEEPEST, over no lift station or barred line
    that the nearest way does not cross as well. Of those the shortest, on skis unless that is SKI_DETOUR longer. Without one: the nearest."""
    zt = elev(*top)
    near = sorted(((math.dist(q, top), i) for i, (q, *_) in enumerate(cands)))
    near = [(d, *cands[i]) for d, i in near if d <= SKI_MOST]

    def choose(ok):
        ski = next(((d, at) for d, q, at, hard in near if elev(*q) >= zt - SKI_DROP and ok("ski", q, hard)), None)
        walk = next(((d, at) for d, q, at, hard in near if d <= WALK_MOST and ok("walk", q, hard)), None)
        if ski and (not walk or ski[0] <= walk[0] + SKI_DETOUR):
            return "ski", *ski
        return ("walk", *walk) if walk else (None, 0, None)

    old = choose(lambda *_: True)
    if not old[0]:
        return old
    today = in_the_way(next(q for _, q, at, _ in near if at == old[2]), top, stations, barred)

    def usable(_, q, hard):
        if hard:
            return False
        up, steep = measure(q, top, elev)
        return up <= MOST_UP and steep <= STEEPEST and in_the_way(q, top, stations, barred) <= today
    new = choose(usable)
    return new if new[0] else old
