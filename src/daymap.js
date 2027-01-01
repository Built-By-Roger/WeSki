// The 3D map behind the picture of a ski day (src/daypic.js, issue #1094): the mountain as the app shows it, with only the
// runs and lifts that were ridden on it, drawn along the map's own lines in the colour of their rating or all in one colour.
import { nearestOnLine, sliceLine } from './geo.js';
import { trailAt } from './ontrail.js';
import { cls, scheme } from './rating.js';
import { cameraFor, hideOthers, landscapeAt, reach } from './dayvideo.js';

export const ONE = '#f4511e';       // no colour of a run rating
const OFF = '#6b7280';              // ridden away from any run on the map
const CROSSED = 3;                  // this few points on a run (15 m apart) is a run that was crossed, not skied
const ROOM = 80;                    // metres round a track in which its runs are looked for
const AHEAD = 1.2, HAZE = 3.5;      // where the haze begins and hides everything, times the camera's distance

const spanOf = (xy) => {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of xy) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  return b;
};
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);

/** The stretch of a map line from the first of `pts` to the last, in the direction ridden; the track itself where it only went across. */
function along(line, pts) {
  const a = nearestOnLine(line, ...pts[0]).along, b = nearestOnLine(line, ...pts.at(-1)).along;
  if (Math.abs(a - b) < 20) return pts.map(([x, y]) => [x, y]);
  const cut = pairs(sliceLine(line, Math.min(a, b), Math.max(a, b)));
  return a > b ? cut.reverse() : cut;
}

/**
 * What was ridden, as lines on the map: [{lift, c: the run's colour class (src/rating.js), null off the runs, pts: [[x, y]…]}…].
 * parts: the day's track from trackParts. GPS wanders, so the map's own line is drawn where the track follows one.
 */
export function riddenLines(parts, resort) {
  const out = [], spans = new Map(resort.trails.map((t) => [t, spanOf(pairs(t.pts))]));
  for (const { lift, pts } of parts) {
    if (lift) {
      const mid = pts[pts.length >> 1], ends = [pts[0], mid, pts.at(-1)];
      const far = (l) => Math.max(...ends.map(([x, y]) => nearestOnLine(l.pts, x, y).d));
      const best = resort.lifts.map((l) => [far(l), l]).sort((a, b) => a[0] - b[0])[0];
      out.push({ lift: true, c: null, pts: best?.[0] < 60 ? along(best[1].pts, pts) : pts.map(([x, y]) => [x, y]) });
      continue;
    }
    const [x0, y0, x1, y1] = spanOf(pts);
    const close = { areas: resort.areas, trails: resort.trails.filter((t) => { const s = spans.get(t); return s[0] < x1 + ROOM && s[2] > x0 - ROOM && s[1] < y1 + ROOM && s[3] > y0 - ROOM; }) };
    let prev = null, groups = [];
    const put = (t, p) => { if (groups.length && groups.at(-1).t === t) groups.at(-1).pts.push(...p); else groups.push({ t, pts: [...p] }); };
    for (const p of pts) { prev = trailAt(close, p[0], p[1], { prev })?.t ?? null; put(prev, [p]); }
    const skied = groups.filter((g) => g.pts.length >= CROSSED);
    if (skied.length) { groups = []; for (const g of skied) put(g.t, g.pts); }
    let end = null;       // each stretch starts where the one before it ended, so the run is one line
    for (const g of groups) {
      const line = g.t && g.pts.length > 1 ? along(g.t.pts, g.pts) : g.pts.map(([x, y]) => [x, y]);
      if (end) line.unshift(end);
      end = line.at(-1);
      if (line.length > 1) out.push({ lift: false, c: g.t ? cls(resort, g.t) : null, pts: line });
    }
  }
  return out;
}

/**
 * Take the picture: a canvas of `size` {w, h, mid, half: the middle and half the height of the free part} with the
 * mountain and the lines. style: 'rating' or 'one'. The map is borrowed for this one turn and put back as it was.
 */
export function shootDay(map, parts, lines, resort, style, size) {
  const { w, h } = size, gl = map.renderer.domElement;
  if (map.dead || map.renderer.getContext().isContextLost()) throw new Error('3D view lost');
  const { cam, far } = cameraFor(map, parts, { ...size, swing: 0 })(1, 1, true);
  const undo = [], set = (o, key, v) => { undo.push([o, key, o[key]]); o[key] = v; };
  const drawn = [], colours = scheme(resort).colors;
  const add = (list, colour, width, order) => { if (list.length) drawn.push(map.fatLine(list.flatMap((l) => map.segs(l.pts.flat(), 6)), colour, width, { overlay: true, order })); };
  const lifts = lines.filter((l) => l.lift), runs = lines.filter((l) => !l.lift), of = (l) => (style === 'one' ? ONE : l.c == null ? OFF : colours[l.c]);
  add(lifts, '#ffffff', 9, 30); add(lifts, style === 'one' ? '#0c3a5c' : scheme(resort).lift, 4.5, 31);
  add(runs, '#ffffff', 17, 32);
  [...new Set(runs.map(of))].forEach((col) => add(runs.filter((l) => of(l) === col), col, 10.5, 33));
  let showOthers = null;
  try {
    // only the ground, the woods, the buildings, the sky and the light stay
    const stay = new Set([map.terrainGroup, map.surroundGroup, map.seam, map.trees, map.dome?.parent]);
    for (const o of [...map.scene.children]) if (!o.isLight && !stay.has(o) && !(map.buildingMat && o.material === map.buildingMat)) set(o, 'visible', false);
    map.renderer.setPixelRatio(1); map.renderer.setSize(w, h, false);
    set(map, 'camera', cam); set(map, 'mode', '3d'); set(map, 'w', w); set(map, 'h', h);
    const fog = map.scene.fog;
    set(fog, 'near', Math.max(fog.near, far * AHEAD)); set(fog, 'far', Math.max(fog.far, far * HAZE));
    Object.assign(cam, reach(far, map.cam3.near, map.cam3.far)); cam.updateProjectionMatrix();
    if (map._layerU) set(map._layerU.uOvMode, 'value', 0);
    set(map.trees, 'visible', true); set(map.zonesShown, 'value', 0);
    if (map.detail()) set(map.landDetail, 'value', 2);       // one picture: the best ground this phone can draw
    landscapeAt(map, cam, set);
    showOthers = hideOthers(map);
    map.updateTrees(); map.pickLods();
    for (const l of drawn) map.scene.add(l);
    map.renderer.render(map.scene, cam);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(gl, 0, 0);     // at once: the 3D canvas is empty again after this turn
    return canvas;
  } finally {
    for (const l of drawn) { map.scene.remove(l); l.geometry.dispose(); l.material.dispose(); }
    showOthers?.();
    for (const [o, key, v] of undo.reverse()) o[key] = v;
    map.resize();
  }
}
