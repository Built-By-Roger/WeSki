/**
 * The rule for ski joins (#657) on a real map: a join may add ground above a skier's limit, but it never sends them down
 * more metres of harder runs than before. Used by resort-maps.js, which has each mountain's router at hand.
 * Returns the trips that break it. The trips, 3 to 12 as the mountain has more lifts (all maps together stay under half a
 * minute), are spread over all pairs of a lift's top and another lift's bottom.
 */
export function harderThanBefore(router) {
  // directions as they were before #657, over the joins that are still open: every join is as good as gentle ground
  const before = Object.create(router), flat = { d: 0, up: 0, down: 0, runs: 0, near: true };
  before.leg = (e, rev, len, opts) => {
    const m = router.leg(e, rev, len, opts);
    return e.k === 'x' && m ? router.leg({ ...e, join: flat }, rev, len, opts) : m;
  };
  const lifts = router.edges.filter((e) => e.k === 'l'), n = lifts.length, count = Math.min(n * n, Math.max(3, Math.min(12, n >> 1))), worse = [];
  for (let i = 0; i < count; i++) {
    const p = Math.floor((i * n * n) / count), from = lifts[Math.floor(p / n)], to = lifts[p % n], opts = { maxDiff: i % 3, closed: new Set() };
    const a = router.route({ node: from.b }, { node: to.a }, opts), b = before.route({ node: from.b }, { node: to.a }, opts);
    const name = (e) => router.resort.lifts[e.r].name, trip = `${name(from)} -> ${name(to)} (limit ${opts.maxDiff})`;
    if (a.ok !== b.ok) worse.push(`${trip}: ${b.ok ? 'a way' : 'no way'} before, ${a.ok ? 'a way' : 'no way'} now`);
    // metres on runs above the limit, and above each harder level
    else if (a.ok && a.hard.some((m, k) => m > b.hard[k] + 2)) worse.push(`${trip}: ${b.hard.map(Math.round)} -> ${a.hard.map(Math.round)}`);
  }
  return worse;
}
