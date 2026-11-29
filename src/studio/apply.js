// Map Studio (docs/MAP_STUDIO.md): turn the owners' edits into the resort config keys the build already reads.
// Pure functions, unit tested (tests/studio.test.js), run in the "Map Studio" workflow by tools/studio_run.mjs.
//
// An edit is one change the owner made on the Studio page. Every edit names what it changes the way the build names
// it: an OpenStreetMap line by its way id ("osm"), a hand-drawn run or lift by its name ("traced"). Points are
// [lon, lat], top to bottom for runs and bottom to top for lifts, as everywhere in the configs.
//
//   {op: 'rating', name, d: 0-3, bb?: true}  or  {op: 'rating', name, c: 0-4}     studio_ratings
//   {op: 'rating', name, clear: true}                                               back to the build's own rating
//   {op: 'rename', osm, name}                                                       way_names (OpenStreetMap line)
//   {op: 'rename', traced, name, lift?: true}                                       the hand-drawn run or lift itself
//   {op: 'hide', osm, reason} / {op: 'show', osm, note} / {op: 'unhide', osm}       studio_hide_ways / studio_show_ways
//   {op: 'move', osm, name, pts, glade?, lift?: true, kind?}                         drop_ways + extra_trails/extra_lifts
//   {op: 'move', traced, pts, lift?: true}                                          new points for a hand-drawn line
//   {op: 'add_run', name, pts, glade?}                                              extra_trails
//   {op: 'add_lift', name, kind, pts: [bottom, top]}                                extra_lifts
//   {op: 'delete', traced, lift?: true}                                             removes a hand-drawn run or lift
//   {op: 'link', from, to, hike?: true}  /  {op: 'unlink', from, to}                links
//
// What it never does: touch the resort's own official list (tools/official/<id>.json), change a line the edit does
// not name, or keep an edit it cannot apply (each one comes back in `skipped` with the reason, for the status page).

export const US_LEVELS = ['green', 'blue', 'black', 'double black'];
export const COLOUR_CLASSES = ['green', 'blue', 'red', 'black', 'ski route'];
/** OpenStreetMap's aerialway values the build takes for a hand-drawn lift (tools/build_data.py LIFT_KINDS). */
export const LIFT_KINDS = ['chair_lift', 'gondola', 'cable_car', 'magic_carpet', 't-bar', 'platter', 'drag_lift', 'rope_tow', 'j-bar', 'mixed_lift'];
/** resort.json lift kinds back to an aerialway value, for a moved OpenStreetMap lift. */
export const KIND_TO_AERIALWAY = { chair: 'chair_lift', gondola: 'gondola', tram: 'cable_car', carpet: 'magic_carpet', surface: 't-bar' };
const MOVED = 'redrawn in the Map Studio (it replaces this OpenStreetMap line)';

const round = (p) => [Math.round(p[0] * 1e6) / 1e6, Math.round(p[1] * 1e6) / 1e6];
const okPts = (pts, min = 2) => Array.isArray(pts) && pts.length >= min && pts.every((p) => Array.isArray(p) && p.length >= 2
  && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90);
const cleanName = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
const wayId = (w) => (/^\d{1,12}$/.test(String(w)) ? String(w) : null);
const isEnd = (s) => /^trail:.+ \(bottom\)$/.test(s) || / \(top\)$/.test(s) || / \(base\)$/.test(s) || /^trail:.+/.test(s);

/** Apply a list of edits to a parsed resort config. Returns {cfg (a new object), applied: [...], skipped: [{edit, why}]}. */
export function applyEdits(config, edits, { stamp = new Date().toISOString().slice(0, 10), by = 'owner' } = {}) {
  const cfg = JSON.parse(JSON.stringify(config));
  const applied = [], skipped = [];
  const skip = (e, why) => skipped.push({ edit: e, why });
  const list = (k) => (cfg[k] ||= []);
  const dict = (k) => (cfg[k] ||= {});
  const note = `${stamp}, ${by}`;
  const findTraced = (name, lift) => list(lift ? 'extra_lifts' : 'extra_trails').findIndex((x) => x.name === name);

  for (const e of Array.isArray(edits) ? edits : []) {
    if (!e || typeof e !== 'object') { skip(e, 'not an edit'); continue; }
    switch (e.op) {
      case 'rating': {
        const name = cleanName(e.name);
        if (!name) { skip(e, 'a rating needs the run name'); break; }
        if (e.clear) { if (cfg.studio_ratings) delete cfg.studio_ratings[name]; applied.push(e); break; }
        if (Number.isInteger(e.c) && e.c >= 0 && e.c <= 4) dict('studio_ratings')[name] = { c: e.c };
        else if (Number.isInteger(e.d) && e.d >= 0 && e.d <= 3) dict('studio_ratings')[name] = e.bb && e.d === 1 ? { d: 1, bb: true } : { d: e.d };
        else { skip(e, 'the rating must be 0-3 (d) or a colour class 0-4 (c)'); break; }
        applied.push(e); break;
      }
      case 'rename': {
        const name = cleanName(e.name);
        if (!name) { skip(e, 'the new name is empty'); break; }
        if (e.traced != null) {
          const i = findTraced(e.traced, e.lift);
          if (i < 0) { skip(e, `no hand-drawn ${e.lift ? 'lift' : 'run'} called ${e.traced}`); break; }
          const arr = list(e.lift ? 'extra_lifts' : 'extra_trails');
          arr[i] = { ...arr[i], name };
          if (cfg.keep_traced) cfg.keep_traced = cfg.keep_traced.map((n) => (n === e.traced ? name : n));
          if (cfg.studio_ratings?.[e.traced] && !cfg.studio_ratings[name]) { cfg.studio_ratings[name] = cfg.studio_ratings[e.traced]; delete cfg.studio_ratings[e.traced]; }
        } else {
          const w = wayId(e.osm);
          if (!w) { skip(e, 'a rename needs the OpenStreetMap way id or the hand-drawn name'); break; }
          dict('way_names')[w] = name;
        }
        applied.push(e); break;
      }
      case 'hide': case 'show': case 'unhide': {
        const w = wayId(e.osm);
        if (!w) { skip(e, 'needs the OpenStreetMap way id (a hand-drawn line is deleted instead)'); break; }
        if (cfg.studio_hide_ways) delete cfg.studio_hide_ways[w];
        if (cfg.studio_show_ways) delete cfg.studio_show_ways[w];
        if (e.op === 'hide') dict('studio_hide_ways')[w] = `${cleanName(e.reason) || 'not a public run or lift'} (${note})`;
        if (e.op === 'show') dict('studio_show_ways')[w] = `${cleanName(e.note) || 'checked by the owner'} (${note})`;
        for (const k of ['studio_hide_ways', 'studio_show_ways']) if (cfg[k] && !Object.keys(cfg[k]).length) delete cfg[k];
        applied.push(e); break;
      }
      case 'move': {
        if (!okPts(e.pts)) { skip(e, 'a line needs at least two points'); break; }
        const pts = e.pts.map(round);
        if (e.traced != null) {
          const i = findTraced(e.traced, e.lift);
          if (i < 0) { skip(e, `no hand-drawn ${e.lift ? 'lift' : 'run'} called ${e.traced}`); break; }
          const arr = list(e.lift ? 'extra_lifts' : 'extra_trails');
          if (arr[i].rail) { skip(e, `${e.traced} follows a railway: its stations are moved in the config by hand`); break; }
          arr[i] = { ...arr[i], pts: e.lift ? [pts[0], pts[pts.length - 1]] : pts };
          applied.push(e); break;
        }
        const w = wayId(e.osm), name = cleanName(e.name);
        if (!w) { skip(e, 'a move needs the OpenStreetMap way id or the hand-drawn name'); break; }
        if (!name) { skip(e, 'give the run or lift a name before moving it (a hand-drawn line needs one)'); break; }
        if (list(e.lift ? 'extra_lifts' : 'extra_trails').some((x) => x.name === name)) { skip(e, `there is already a hand-drawn line called ${name}`); break; }
        dict('drop_ways')[w] = `${name}: ${MOVED}, ${note}`;
        if (e.lift) {
          const kind = LIFT_KINDS.includes(e.kind) ? e.kind : KIND_TO_AERIALWAY[e.kind] || 'chair_lift';
          list('extra_lifts').push({ name, kind, pts: [pts[0], pts[pts.length - 1]], why: `${MOVED}, way ${w}, ${note}` });
        } else {
          list('extra_trails').push({ name, pts, ...(e.glade ? { glade: true } : {}), why: `${MOVED}, way ${w}, ${note}` });
        }
        if (!list('keep_traced').includes(name)) cfg.keep_traced.push(name);
        applied.push(e); break;
      }
      case 'add_run': {
        const name = cleanName(e.name);
        if (!name || !okPts(e.pts)) { skip(e, 'a new run needs a name and at least two points'); break; }
        if (list('extra_trails').some((x) => x.name === name)) { skip(e, `there is already a hand-drawn run called ${name}`); break; }
        list('extra_trails').push({ name, pts: e.pts.map(round), ...(e.glade ? { glade: true } : {}), why: `drawn in the Map Studio, ${note}` });
        applied.push(e); break;
      }
      case 'add_lift': {
        const name = cleanName(e.name);
        if (!name || !okPts(e.pts)) { skip(e, 'a new lift needs a name, a bottom and a top'); break; }
        if (!LIFT_KINDS.includes(e.kind)) { skip(e, `unknown lift kind ${e.kind}`); break; }
        if (list('extra_lifts').some((x) => x.name === name)) { skip(e, `there is already a hand-drawn lift called ${name}`); break; }
        list('extra_lifts').push({ name, kind: e.kind, pts: [round(e.pts[0]), round(e.pts[e.pts.length - 1])], why: `drawn in the Map Studio, ${note}` });
        applied.push(e); break;
      }
      case 'delete': {
        const i = findTraced(e.traced, e.lift);
        if (i < 0) { skip(e, `no hand-drawn ${e.lift ? 'lift' : 'run'} called ${e.traced}`); break; }
        const [gone] = list(e.lift ? 'extra_lifts' : 'extra_trails').splice(i, 1);
        if (cfg.keep_traced) cfg.keep_traced = cfg.keep_traced.filter((n) => n !== gone.name);
        // a moved OpenStreetMap line comes back when its redrawn copy is deleted
        const m = /way (\d+)/.exec(gone.why || '');
        if (m && cfg.drop_ways?.[m[1]]?.includes('Map Studio')) delete cfg.drop_ways[m[1]];
        applied.push(e); break;
      }
      case 'link': case 'unlink': {
        const from = String(e.from || ''), to = String(e.to || '');
        if (!isEnd(from) || !isEnd(to) || from === to) { skip(e, 'a join goes from "trail:A (bottom)" or "<lift> (top)" to "trail:B" or "<lift> (base)"'); break; }
        const same = (l) => l[0] === from && l[1] === to;
        if (e.op === 'unlink') {
          const n = list('links').length;
          cfg.links = cfg.links.filter((l) => !same(l));
          if (cfg.links.length === n) { skip(e, 'no such join in the config'); break; }
        } else if (!list('links').some(same)) cfg.links.push(e.hike ? [from, to, 'hike'] : [from, to]);
        applied.push(e); break;
      }
      default: skip(e, `unknown edit ${e.op}`);
    }
  }
  for (const k of ['extra_trails', 'extra_lifts', 'keep_traced', 'links']) if (Array.isArray(cfg[k]) && !cfg[k].length) delete cfg[k];
  for (const k of ['studio_ratings', 'way_names', 'drop_ways']) if (cfg[k] && !Object.keys(cfg[k]).length) delete cfg[k];
  return { cfg, applied, skipped };
}

/** One plain line per edit, for the pull request and the status page. */
export function describeEdit(e) {
  const lv = (x) => (x.c != null ? COLOUR_CLASSES[x.c] : x.bb ? 'blue-black' : US_LEVELS[x.d]);
  switch (e?.op) {
    case 'rating': return e.clear ? `${e.name}: rating back to the map's own` : `${e.name}: rated ${lv(e)}`;
    case 'rename': return `${e.traced ?? `way ${e.osm}`} renamed ${e.name}`;
    case 'hide': return `way ${e.osm} hidden: ${e.reason || ''}`.trim();
    case 'show': return `way ${e.osm} shown`;
    case 'unhide': return `way ${e.osm}: hiding undone`;
    case 'move': return `${e.traced ?? e.name} redrawn (${e.pts?.length || 0} points)`;
    case 'add_run': return `new run ${e.name}`;
    case 'add_lift': return `new lift ${e.name} (${e.kind})`;
    case 'delete': return `hand-drawn ${e.lift ? 'lift' : 'run'} ${e.traced} deleted`;
    case 'link': return `join ${e.from} → ${e.to}${e.hike ? ' (walk)' : ''}`;
    case 'unlink': return `join removed: ${e.from} → ${e.to}`;
    default: return `unknown edit ${e?.op}`;
  }
}
