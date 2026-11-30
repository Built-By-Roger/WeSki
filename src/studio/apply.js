// Map Studio (docs/MAP_STUDIO.md): turn the owners' edits into the resort config keys the build already reads.
// Pure functions, unit tested (tests/studio.test.js), run in the "Map Studio" workflow by tools/studio_run.mjs.
//
// An edit is one change the owner made on the Studio page. Every edit names what it changes the way the build names
// it: an OpenStreetMap line by its way id ("osm"), a hand-drawn run or lift by its name ("traced"). Points are
// [lon, lat], top to bottom for runs and bottom to top for lifts, as everywhere in the configs.
//
//   {op: 'rating', name, d: 0-3, bb?: true}  or  {op: 'rating', name, c: 0-4}     studio_ratings
//   {op: 'rating', name, clear: true}                                               back to the build's own rating
//   {op: 'rename', osm, name, from?, last?, lift?}                                  way_names (OpenStreetMap line)
//   {op: 'rename', traced, name, lift?: true}                                       the hand-drawn run or lift itself
//     A rename carries the run's rating (studio_ratings) and its joins (links) over to the new name. For an
//     OpenStreetMap line the page sends `from` (its name before) and `last` (no other run, or lift, has that name):
//     only then are the joins rewritten and the rating moved; otherwise the rating is copied, since the other pieces
//     still carry the old name.
//   {op: 'hide', osm, reason} / {op: 'show', osm, note} / {op: 'unhide', osm}       studio_hide_ways / studio_show_ways
//   {op: 'move', osm, name, pts, glade?, lift?: true, kind?}                         drop_ways + extra_trails/extra_lifts
//   {op: 'move', traced, pts, lift?: true}                                          new points for a hand-drawn line
//   {op: 'add_run', name, pts, glade?}                                              extra_trails
//   {op: 'add_lift', name, kind, pts: [bottom, top]}                                extra_lifts
//   {op: 'delete', traced, lift?: true}                                             removes a hand-drawn run or lift
//     (and the joins naming it, unless deleting it brings the OpenStreetMap line of that name back)
//   {op: 'link', from, to, hike?: true}  /  {op: 'unlink', from, to}                links
//
// Names: a new run or lift, or a rename, is refused when another run or lift already has that name (`names`, from
// namesFromResort(resort.json), plus the hand-drawn lines in the config). Renaming an OpenStreetMap run to the name
// of another OpenStreetMap run is allowed: the pieces of one run share its name. Joins and ratings are kept by name,
// so two hand-drawn lines with one name could not be told apart.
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
// Join ends as tools/build_data.py reads them: a run "trail:A" (from its bottom: "trail:A (bottom)") or a lift
// station "<lift> (top)" / "<lift> (base)". A join goes to a run or a lift station, never to a run's bottom.
const NAMED = '\\S(?:.*\\S)?';
const RUN_END = new RegExp(`^trail:(${NAMED})$`), RUN_BOTTOM = new RegExp(`^trail:(${NAMED}) \\(bottom\\)$`);
const LIFT_END = new RegExp(`^(?!trail:)(${NAMED}) \\((top|base)\\)$`);
const runOf = (s) => (RUN_BOTTOM.exec(s) || RUN_END.exec(s))?.[1];
const isRun = (s) => RUN_END.test(s) && !/ \((top|base|bottom)\)$/.test(s);
export const isFrom = (s) => isRun(s) || RUN_BOTTOM.test(s) || LIFT_END.test(s);
export const isTo = (s) => isRun(s) || LIFT_END.test(s);
/** The same join end, with a run or lift renamed (null: it does not name it). */
function renamedEnd(s, old, name, lift) {
  if (lift) { const m = LIFT_END.exec(s); return m && m[1] === old ? `${name} (${m[2]})` : null; }
  if (runOf(s) !== old) return null;
  return RUN_BOTTOM.test(s) ? `trail:${name} (bottom)` : `trail:${name}`;
}

/** The names on a built map (resort.json), for the name checks: {runs, lifts, tracedRuns, tracedLifts} as Sets. */
export function namesFromResort(R) {
  const out = { runs: new Set(), lifts: new Set(), tracedRuns: new Set(), tracedLifts: new Set() };
  for (const t of R?.trails || []) if (t.name) { out.runs.add(t.name); if (t.traced || t.osm >= 9e9) out.tracedRuns.add(t.name); }
  for (const l of R?.lifts || []) if (l.name) { out.lifts.add(l.name); if (!l.osm) out.tracedLifts.add(l.name); }
  return out;
}
/** Why `name` cannot be used, or null. kind: 'run' / 'lift' (hand-drawn or new), 'osm-run' / 'osm-lift' (a rename). */
export function nameClash(names, name, kind) {
  if (!names) return null;
  const lift = kind === 'lift' || kind === 'osm-lift';
  if (names.lifts.has(name)) return `there is already a lift called ${name}`;
  if (lift && names.runs.has(name)) return `there is already a run called ${name}`;
  if (kind === 'run' && names.runs.has(name)) return `there is already a run called ${name}`;
  if (kind === 'osm-run' && names.tracedRuns.has(name)) return `there is already a hand-drawn run called ${name}`;
  return null;
}

/** Apply a list of edits to a parsed resort config. Returns {cfg (a new object), applied: [...], skipped: [{edit, why}]}. */
export function applyEdits(config, edits, { stamp = new Date().toISOString().slice(0, 10), by = 'owner', names: given = null } = {}) {
  const cfg = JSON.parse(JSON.stringify(config));
  const applied = [], skipped = [];
  const skip = (e, why) => skipped.push({ edit: e, why });
  const list = (k) => (cfg[k] ||= []);
  const dict = (k) => (cfg[k] ||= {});
  const note = `${stamp}, ${by}`;
  // -1: none, -2: more than one (it cannot be told which is meant)
  const findTraced = (name, lift) => {
    const arr = cfg[lift ? 'extra_lifts' : 'extra_trails'] || [];
    const i = arr.findIndex((x) => x.name === name);
    return i >= 0 && arr.findIndex((x, k) => k > i && x.name === name) >= 0 ? -2 : i;
  };
  const noTraced = (e) => `${findTraced(e.traced, e.lift) === -2 ? `two hand-drawn ${e.lift ? 'lifts' : 'runs'} are called` : `no hand-drawn ${e.lift ? 'lift' : 'run'} called`} ${e.traced}`;
  // the names in use, kept up to date as the edits apply (the map's own, when given, plus the config's hand-drawn lines)
  const names = given ? { runs: new Set(given.runs), lifts: new Set(given.lifts), tracedRuns: new Set(given.tracedRuns), tracedLifts: new Set(given.tracedLifts) }
    : { runs: new Set(), lifts: new Set(), tracedRuns: new Set(), tracedLifts: new Set() };
  for (const t of cfg.extra_trails || []) { names.runs.add(t.name); names.tracedRuns.add(t.name); }
  for (const l of cfg.extra_lifts || []) { names.lifts.add(l.name); names.tracedLifts.add(l.name); }
  const useName = (name, lift, traced) => { names[lift ? 'lifts' : 'runs'].add(name); if (traced) names[lift ? 'tracedLifts' : 'tracedRuns'].add(name); };
  const dropName = (name, lift) => { names[lift ? 'lifts' : 'runs'].delete(name); names[lift ? 'tracedLifts' : 'tracedRuns'].delete(name); };
  // a run or lift renamed: its rating and joins follow (move: the old name is gone; otherwise the rating is copied)
  const carry = (old, name, lift, move) => {
    if (!old || old === name) return;
    if (!lift && cfg.studio_ratings?.[old] && !cfg.studio_ratings[name]) {
      cfg.studio_ratings[name] = cfg.studio_ratings[old];
      if (move) delete cfg.studio_ratings[old];
    }
    if (move && cfg.links) cfg.links = cfg.links.map(([a, b, ...rest]) => [renamedEnd(a, old, name, lift) ?? a, renamedEnd(b, old, name, lift) ?? b, ...rest]);
  };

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
          if (i < 0) { skip(e, noTraced(e)); break; }
          if (name === e.traced) { skip(e, 'the new name is the same'); break; }
          const why = nameClash(names, name, e.lift ? 'lift' : 'run');
          if (why) { skip(e, why); break; }
          const arr = list(e.lift ? 'extra_lifts' : 'extra_trails');
          arr[i] = { ...arr[i], name };
          if (cfg.keep_traced) cfg.keep_traced = cfg.keep_traced.map((n) => (n === e.traced ? name : n));
          dropName(e.traced, e.lift); useName(name, e.lift, true);
          carry(e.traced, name, e.lift, true);
        } else {
          const w = wayId(e.osm);
          if (!w) { skip(e, 'a rename needs the OpenStreetMap way id or the hand-drawn name'); break; }
          const why = nameClash(names, name, e.lift ? 'osm-lift' : 'osm-run');
          if (why && name !== e.from) { skip(e, why); break; }
          dict('way_names')[w] = name;
          const from = e.from == null ? '' : cleanName(e.from);
          if (from && e.last) dropName(from, e.lift);
          useName(name, e.lift, false);
          carry(from, name, e.lift, !!e.last);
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
          if (i < 0) { skip(e, noTraced(e)); break; }
          const arr = list(e.lift ? 'extra_lifts' : 'extra_trails');
          if (arr[i].rail) { skip(e, `${e.traced} follows a railway: its stations are moved in the config by hand`); break; }
          arr[i] = { ...arr[i], pts: e.lift ? [pts[0], pts[pts.length - 1]] : pts };
          applied.push(e); break;
        }
        const w = wayId(e.osm), name = cleanName(e.name);
        if (!w) { skip(e, 'a move needs the OpenStreetMap way id or the hand-drawn name'); break; }
        if (!name) { skip(e, 'give the run or lift a name before moving it (a hand-drawn line needs one)'); break; }
        if (list(e.lift ? 'extra_lifts' : 'extra_trails').some((x) => x.name === name)) { skip(e, `there is already a hand-drawn line called ${name}`); break; }
        if (!e.lift && names.lifts.has(name)) { skip(e, `there is already a lift called ${name}`); break; }
        if (e.lift && names.runs.has(name)) { skip(e, `there is already a run called ${name}`); break; }
        useName(name, e.lift, true);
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
        const clash = nameClash(names, name, 'run');
        if (clash) { skip(e, clash); break; }
        useName(name, false, true);
        list('extra_trails').push({ name, pts: e.pts.map(round), ...(e.glade ? { glade: true } : {}), why: `drawn in the Map Studio, ${note}` });
        applied.push(e); break;
      }
      case 'add_lift': {
        const name = cleanName(e.name);
        if (!name || !okPts(e.pts)) { skip(e, 'a new lift needs a name, a bottom and a top'); break; }
        if (!LIFT_KINDS.includes(e.kind)) { skip(e, `unknown lift kind ${e.kind}`); break; }
        const clash = nameClash(names, name, 'lift');
        if (clash) { skip(e, clash); break; }
        useName(name, true, true);
        list('extra_lifts').push({ name, kind: e.kind, pts: [round(e.pts[0]), round(e.pts[e.pts.length - 1])], why: `drawn in the Map Studio, ${note}` });
        applied.push(e); break;
      }
      case 'delete': {
        const i = findTraced(e.traced, e.lift);
        if (i < 0) { skip(e, noTraced(e)); break; }
        const [gone] = list(e.lift ? 'extra_lifts' : 'extra_trails').splice(i, 1);
        if (cfg.keep_traced) cfg.keep_traced = cfg.keep_traced.filter((n) => n !== gone.name);
        // a moved OpenStreetMap line comes back when its redrawn copy is deleted
        const m = /way (\d+)/.exec(gone.why || '');
        const back = m && cfg.drop_ways?.[m[1]]?.includes('Map Studio');
        if (back) delete cfg.drop_ways[m[1]];
        else {
          // nothing of that name is left: a join naming it would stop the build
          dropName(gone.name, e.lift);
          if (cfg.links) cfg.links = cfg.links.filter(([a, b]) => renamedEnd(a, gone.name, '', e.lift) == null && renamedEnd(b, gone.name, '', e.lift) == null);
        }
        applied.push(e); break;
      }
      case 'link': case 'unlink': {
        const from = String(e.from || ''), to = String(e.to || '');
        if (!isFrom(from) || !isTo(to) || from === to || (e.hike && !isRun(to))) { skip(e, 'a join goes from "trail:A (bottom)" or "<lift> (top)" to "trail:B" or "<lift> (base)"'); break; }
        // with the map's names known, a join naming a run or lift that is not there is refused (it would stop the build)
        // (a name set by way_names counts, as an earlier save not yet on the live map may have set it)
        const known = (n, lift) => names[lift ? 'lifts' : 'runs'].has(n) || Object.values(cfg.way_names || {}).includes(n);
        const missing = given && e.op === 'link' && [from, to].find((x) => (runOf(x) ? !known(runOf(x), false) : !known(LIFT_END.exec(x)[1], true)));
        if (missing) { skip(e, `nothing on the map is called ${runOf(missing) ?? LIFT_END.exec(missing)[1]}`); break; }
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
