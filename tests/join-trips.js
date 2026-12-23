const CAP = 25, SAVES = 30, EASIER = 50;   // TOLERANCE.normal.cap, JOIN_SAVES and EASIER_CLIMB in src/routing.js

/**
 * The rules for ski joins (#657) on a real map, checked against directions as they were before: every open join as good as
 * gentle ground. Used by resort-maps.js, which has each mountain's router at hand. Returns the trips that break a rule:
 *   - there is a way exactly when there was one;
 *   - the way before is not both quicker and clearly easier (runs and joins count alike, each at its own level);
 *   - every metre above the limit, on a run, a join or a walk that drops, is in the warning;
 *   - the way climbs no more than the skier asked for when the way before did not, unless it climbs 50 m at most and is
 *     clearly easier than the way before.
 * The trips, 3 to 12 as the mountain has more lifts (all maps together stay under half a minute), are spread over all
 * pairs of a lift's top and another lift's bottom.
 */
export function brokenJoinTrips(router) {
  const before = Object.create(router), flat = { d: 0, fall: 0, rise: 0, up: 0, down: 0, runs: 0, near: true };
  before.leg = (e, rev, len, opts) => {
    const m = router.leg(e, rev, len, opts);
    return e.k === 'x' && m ? router.leg({ ...e, join: flat }, rev, len, opts) : m;
  };
  before._describe = (parts, opts) => router._describe(parts, opts);   // but told as it really is
  const lifts = router.edges.filter((e) => e.k === 'l'), n = lifts.length, count = Math.min(n * n, Math.max(3, Math.min(12, n >> 1))), broken = [];
  for (let i = 0; i < count; i++) {
    const p = Math.floor((i * n * n) / count), from = lifts[Math.floor(p / n)], to = lifts[p % n], opts = { maxDiff: i % 3, closed: new Set() };
    const a = router.route({ node: from.b }, { node: to.a }, opts), b = before.route({ node: from.b }, { node: to.a }, opts);
    const name = (e) => router.resort.lifts[e.r].name, trip = `${name(from)} -> ${name(to)} (limit ${opts.maxDiff})`;
    if (a.ok !== b.ok) broken.push(`${trip}: ${b.ok ? 'a way' : 'no way'} before, ${a.ok ? 'a way' : 'no way'} now`);
    if (!a.ok || !b.ok) continue;
    const said = a.over.reduce((sum, s) => sum + s.dist, 0);
    if (b.climb <= Math.max(CAP, a.climb) && b.time <= a.time && a.hard.every((m, k) => b.hard[k] <= m + 1) && a.hard.some((m, k) => m - b.hard[k] > SAVES + 2)) {
      broken.push(`${trip}: harder than need be, ${b.hard.map(Math.round)} -> ${a.hard.map(Math.round)}`);
    }
    if (a.hard[0] - said > 2) broken.push(`${trip}: ${Math.round(a.hard[0])} m above the limit, ${Math.round(said)} m of it in the warning`);
    const easier = a.climb <= EASIER + 1 && a.hard.every((m, k) => m <= b.hard[k] + 1) && a.hard.some((m, k) => b.hard[k] - m >= SAVES);
    if (a.climb > CAP + 1 && b.climb <= CAP && !easier) broken.push(`${trip}: climbs ${Math.round(a.climb)} m, ${Math.round(b.climb)} m before`);
  }
  return broken;
}
