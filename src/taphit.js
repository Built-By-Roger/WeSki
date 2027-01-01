/** Which marker a tap means when several lie under the finger. */
export const TAP_RANK = { friend: 3, me: 3, meet: 3, navpin: 2, pin: 1, probe: 1 };
/** The marker a tap at (sx, sy) lands on: people and the meeting point win over a pin or a place under the same
 *  finger, a pin over a place; among equals, the one tapped most squarely. */
export function pickHit(hits, sx, sy) {
  let best = null;
  for (const h of hits) {
    const d = Math.hypot(h.x - sx, h.y - sy), pr = TAP_RANK[h.ev.type] || 0;
    if (d < h.r && (!best || pr > best.pr || (pr === best.pr && d - h.r < best.s))) best = { h, s: d - h.r, pr };
  }
  return best && best.h;
}
