// Ski joins that climb since a map got better heights (tools/reheight.py marks them in resort.json as "climbing"). A push is
// live at once, so tools/maps_r2.mjs sends no map before a person has decided about each: "joins_kept" in
// tools/resorts/<id>.json keeps one, "drop_links" there and a new build take it out (docs/ADDING_MOUNTAINS.md).

import { existsSync, readFileSync } from 'node:fs';

/** The map as it may go live, without the mark. Throws while a marked join has no decision. */
export function settled({ climbing = [], ...R }, cfg = {}) {
  const open = [], keep = cfg.joins_kept || [];
  const fits = ([from, to], j) => j.from.includes(from) && j.to.includes(to);
  const good = keep.filter((k) => {
    const wrong = !Array.isArray(k) || k.length !== 3 || !k.every((v) => typeof v === 'string' && v.trim()) ? 'is not [from, to, why with the date]'
      : climbing.filter((j) => fits(k, j)).length > 1 ? 'means more than one join: name the ends by way number or place' : '';
    if (wrong) open.push(`joins_kept: ${JSON.stringify(k)} ${wrong}`);
    return !wrong;
  });
  for (const j of climbing.filter((x) => !good.some((k) => fits(k, x)))) {
    const dropped = (cfg.drop_links || []).some((k) => Array.isArray(k) && fits(k, j));
    open.push(`${j.from.join(' = ')} -> ${j.to.join(' = ')}, ${j.up} m up over ${j.len} m: ${dropped ? 'in drop_links but still on the map, build it again' : 'no decision'}`);
  }
  if (open.length) throw new Error(`not pushed, joins that climb now are not settled (docs/ADDING_MOUNTAINS.md, "Better heights under a built map"):\n  ${open.join('\n  ')}`);
  return R;
}

export function configOf(id) {
  const file = `tools/resorts/${id}.json`;
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
}

/** The map for the preview: any may go there, but only an unsettled one keeps its mark, which stops Map Studio's Publish (worker/studio.js). */
export function forPreview(R, cfg) {
  try { return settled(R, cfg); } catch { return R; }
}
