// The video of a ski day to share (issue #1026): 720 x 1280, 15 to 20 seconds, made on the phone. The day's runs and lift
// rides are drawn one after another on the 3D map, with the day's vertical, runs and distance. Like the picture
// (src/daypic.js, whose track and sharing it uses): never a speed, a name or a group member, and nothing of the way
// there. As a replay has an order, the first and last 200 m of the day are left out too, and the skier is not shown
// standing at either end.
//
// Each frame is drawn, encoded (WebCodecs, H.264) and packed into an MP4 here, instead of recording the screen while it
// plays: every phone then gets a steady 30 frames a second, and the file has its length and index at the front, which
// apps that take videos ask for. A browser's own recorder writes neither.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { FONT, sharePicture, trackParts, viewOf, wrap } from './daypic.js';

export const W = 720, H = 1280, FPS = 30;
const INTRO = 2, OUTRO = 3;         // seconds before the first run and after the last
const LIFT_PACE = 0.35;             // a metre of lift ride takes this share of the time of a metre skied
const MID_Y = 585, HALF_Y = 280;    // where the track is kept, in pixels: under the names and above the numbers
const HOME_M = 200;                 // metres of track left out at the start and at the end of the day
const HAZE = 3.5;                   // everything is hidden in haze this many times further away than the track
const SWING = 0.45;                 // the camera turns this far to each side (radians)
const CODECS = ['avc1.42E01F', 'avc1.4D401F', 'avc1.64001F'];   // H.264, the most widely played kind first

/** The encoder settings this browser can make an H.264 video with, or null. */
export async function videoConfig(Encoder = globalThis.VideoEncoder) {
  if (!Encoder?.isConfigSupported || !globalThis.VideoFrame) return null;
  for (const codec of CODECS) {
    const config = { codec, width: W, height: H, bitrate: 6e6, framerate: FPS, avc: { format: 'avc' } };
    try { if ((await Encoder.isConfigSupported(config)).supported) return config; } catch { /* the next one */ }
  }
  return null;
}

/** The length in seconds: 15 for a short day, up to 20 for one with many runs. */
export const lengthOf = (runs) => Math.min(20, 15 + 0.3 * runs);

/** The point `d` metres along a part, and the number of the line piece it is on. */
function pointOn({ pts, cum }, d) {
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < d) i++;
  const g = Math.min(1, Math.max(0, (d - cum[i]) / (cum[i + 1] - cum[i] || 1)));
  return { i, at: pts[i].map((v, n) => v + (pts[i + 1][n] - v) * g) };
}

/** A part from `a` to `b` metres along it, with its share of the numbers. */
function stretch(p, a, b) {
  const inner = p.cum.map((m, i) => [m, p.pts[i]]).filter(([m]) => m > a && m < b);
  return { ...p, pts: [pointOn(p, a).at, ...inner.map(([, q]) => q), pointOn(p, b).at], cum: [0, ...inner.map(([m]) => m - a), b - a], len: b - a,
    from: p.from.map((v, i) => v + (p.gain[i] * a) / p.len), gain: p.gain.map((v) => (v * (b - a)) / p.len) };
}

/**
 * The day in the order it was skied: {parts, span, runs}. A part is a piece of track close to the mountain's runs and
 * lifts (trackParts) with `cum`, the metres along it at each point; `at` and `span`, its share of the replay; `seg`, the
 * pieces of line of its kind before it; `from` and `gain`, [vertical, runs, distance] before it and added by it.
 * The first and last HOME_M metres are left out: the order of a replay would show where someone set off and stopped.
 */
export function dayPath(points, stats, resort) {
  const rides = [...(stats.lifts || []).map((r) => ({ r, lift: true })), ...(stats.runs || []).map((r) => ({ r, lift: false }))].sort((a, b) => a.r.i0 - b.r.i0);
  const whole = [], parts = [], seg = { true: 0, false: 0 };
  let at = 0, passed = 0, done = [0, 0, 0];
  for (const { r, lift } of rides) {
    const own = trackParts(points, lift ? { lifts: [r] } : { runs: [r] }, resort).map(({ pts }) => {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { lift, pts, cum, len: cum.at(-1) };
    }).filter((p) => p.len > 0);
    const all = own.reduce((n, p) => n + p.len, 0);
    let from = done;
    for (const p of own) {
      const share = p.len / all, gain = lift ? [0, 0, 0] : [r.vert * share, share, r.dist * share];
      whole.push({ ...p, from, gain });
      from = from.map((v, i) => v + gain[i]);
    }
    if (!lift) done = [done[0] + r.vert, done[1] + 1, done[2] + r.dist];
  }
  const end = whole.reduce((n, p) => n + p.len, 0) - HOME_M;
  for (const p of whole) {
    const a = Math.max(0, HOME_M - passed), b = Math.min(p.len, end - passed);
    passed += p.len;
    if (b - a < 1) continue;
    const q = stretch(p, a, b), span = q.len * (q.lift ? LIFT_PACE : 1);
    parts.push({ ...q, at, span, seg: seg[q.lift] });
    at += span; seg[q.lift] += q.pts.length - 1;
  }
  return { parts, span: at, runs: (stats.runs || []).length };
}

/** The replay at k (0 to 1): the skier's place and heading, how many pieces of each line are drawn, and the totals so far. */
export function pathAt({ parts, span }, k) {
  const w = Math.min(1, Math.max(0, k)) * span, p = parts.find((q) => w < q.at + q.span) || parts.at(-1);
  const f = Math.min(1, (w - p.at) / p.span), m = f * p.len, here = pointOn(p, m), a = pointOn(p, m - 20).at, b = pointOn(p, m + 20).at;
  const drawn = p.seg + (f >= 1 ? p.pts.length - 1 : here.i), before = parts.findLast((q) => q.at < p.at && q.lift !== p.lift);
  const other = before ? before.seg + before.pts.length - 1 : 0;
  const [vert, runs, dist] = p.from.map((v, i) => v + p.gain[i] * f);
  return { x: here.at[0], y: here.at[1], heading: Math.atan2(b[0] - a[0], b[1] - a[1]), lift: p.lift, runLine: p.lift ? other : drawn, liftLine: p.lift ? drawn : other, vert, runs: Math.floor(runs + 1e-6), dist };
}

/** How near and far the camera draws from `far` metres away: at least as far as the map's own, to where the haze hides all. */
export function reach(far, near0, far0) {
  const to = Math.max(far0, far * HAZE);
  return { near: (near0 * to) / far0, far: to };
}

// ---------- MP4
const bytes = (...parts) => {
  const list = parts.map((p) => (typeof p === 'string' ? Uint8Array.from(p, (c) => c.charCodeAt(0)) : p)), out = new Uint8Array(list.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of list) { out.set(p, at); at += p.length; }
  return out;
};
const u32 = (...v) => { const b = new DataView(new ArrayBuffer(v.length * 4)); v.forEach((n, i) => b.setUint32(i * 4, n)); return new Uint8Array(b.buffer); };
const u16 = (...v) => { const b = new DataView(new ArrayBuffer(v.length * 2)); v.forEach((n, i) => b.setUint16(i * 2, n)); return new Uint8Array(b.buffer); };
const box = (type, ...parts) => { const body = bytes(...parts); return bytes(u32(body.length + 8), type, body); };
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/**
 * An MP4 with one H.264 picture track. samples: [{data: Uint8Array, key: bool, t: microseconds}…] in playing order, avcC:
 * the encoder's description of the stream, seconds: the length.
 */
export function mp4(samples, avcC, seconds) {
  const SCALE = FPS * 1000, tick = (us) => Math.round((us * SCALE) / 1e6), total = Math.round(seconds * SCALE), n = samples.length;
  if (!n || !avcC) throw new Error('no video');
  const times = [...samples.map((s) => tick(s.t)), total], held = samples.map((_, i) => times[i + 1] - times[i]);
  if (times[0] !== 0 || held.some((d) => d <= 0)) throw new Error('frames out of order');
  const runs = [];     // equal neighbours share an entry
  for (const d of held) if (runs.at(-1)?.[1] === d) runs.at(-1)[0]++; else runs.push([1, d]);
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  const head = (start) => box('moov',
    box('mvhd', u32(0, 0, 0, SCALE, total, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 2)),
    box('trak',
      box('tkhd', u32(3, 0, 0, 1, 0, total, 0, 0, 0, 0), MATRIX, u32(W << 16, H << 16)),
      box('mdia',
        box('mdhd', u32(0, 0, 0, SCALE, total), u16(0x55c4, 0)),
        box('hdlr', u32(0, 0), 'vide', u32(0, 0, 0), 'SkiWithMe\0'),
        box('minf',
          box('vmhd', u32(1, 0, 0)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
          box('stbl',
            box('stsd', u32(0, 1), box('avc1', u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(W, H), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), box('avcC', avcC))),
            box('stts', u32(0, runs.length, ...runs.flat())),
            box('stss', u32(0, keys.length, ...keys)),
            box('stsc', u32(0, 1, 1, n, 1)),
            box('stsz', u32(0, 0, n, ...samples.map((s) => s.data.length))),
            box('stco', u32(0, 1, start)))))));
  const type = box('ftyp', 'isom', u32(0x200), 'isomiso2avc1mp41'), size = samples.reduce((k, s) => k + s.data.length, 0);
  const start = type.length + head(0).length + 8;
  return new Blob([type, head(start), u32(size + 8), 'mdat', ...samples.map((s) => s.data)], { type: 'video/mp4' });
}

// ---------- drawing
const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

/** The camera over the day's track: from the valley, looking up the mountain, far enough back to keep all of it in the free part of the picture. */
function cameraFor(map, parts) {
  const cam = map.cam3.clone(), pts = parts.flatMap((p) => p.pts.map(([x, y]) => map.world(x, y)));
  cam.aspect = W / H; cam.setViewOffset(W, H, 0, H / 2 - MID_Y, W, H);
  const mid = pts[0].clone(), lo = pts[0].clone(), hi = pts[0].clone();
  for (const p of pts) { lo.min(p); hi.max(p); }
  mid.addVectors(lo, hi).multiplyScalar(0.5);
  const [ux, uy] = viewOf(parts, { x: 0, y: 0, w: 1, h: 1 }).ground(0, 1), az0 = Math.atan2(-ux, uy), tilt = 0.6;
  const dir = (az, out) => out.set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt));
  const tv = Math.tan((cam.fov * Math.PI) / 360), th = (tv * W) / H, d = mid.clone(), q = mid.clone();
  let back = 900;                   // a short day is not looked at from right on top of it
  for (const turn of [-SWING, -SWING / 2, 0, SWING / 2, SWING]) {
    const az = az0 + turn;
    dir(az, d);
    for (const p of pts) {
      q.subVectors(p, mid);
      const near = q.dot(d), side = Math.abs(q.x * Math.cos(az) - q.z * Math.sin(az)), up = Math.abs(q.y * Math.cos(tilt) - (q.x * Math.sin(az) + q.z * Math.cos(az)) * Math.sin(tilt));
      back = Math.max(back, near + side / (0.82 * th), near + up / ((HALF_Y / (H / 2)) * tv));
    }
  }
  /** The camera at `sec` of a video `all` seconds long. */
  return (sec, all) => {
    const far = back * (1 + 0.55 * (1 - ease(sec / (INTRO + 1))));
    dir(az0 - SWING + (2 * SWING * sec) / all, d);
    cam.position.copy(mid).addScaledVector(d, far);
    const [x, y] = map.local(cam.position.x, cam.position.z);
    cam.position.y = Math.max(cam.position.y, map.groundAt(x, y) + 60);
    Object.assign(cam, reach(far, map.cam3.near, map.cam3.far));      // the ends of a wide resort can be 20 km apart
    cam.lookAt(mid); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return { cam, far };
  };
}

/** The lines of the runs and of the lift rides, drawn piece by piece as the replay goes. */
function linesFor(map, parts, far) {
  const of = (lift) => parts.filter((p) => p.lift === lift).flatMap((p) => map.segs(p.pts.flatMap(([x, y]) => [x, y]), 6));
  const line = (pos, colour, width, opts) => map.fatLine(pos, colour, width, { overlay: true, ...opts });
  const runs = of(false), lifts = of(true);
  return [
    { lift: true, obj: line(lifts, '#0c3a5c', 2.6, { order: 30, opacity: 0.85, dash: [far * 0.006, far * 0.006] }) },
    { lift: false, obj: line(runs, '#ffffff', 9, { order: 31 }) },
    { lift: false, obj: line(runs, '#f4511e', 5.4, { order: 32 }) },     // the picture's colour: not one of a run rating
  ];
}

/** The map's credits in full, however long: their licences ask for every word. Smaller where six lines are not enough. */
export function creditFit(text, width, measureAt) {
  for (let size = 15; ; size--) {
    const lines = wrap(text, width, measureAt(size), Infinity);
    if (lines.length <= 6 || size <= 10) return { size, lines };
  }
}

/** Everything that stays the same through the video: names, date, cards, our name and address, and the map's credits. */
function captions(d, logo) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d'), width = (s) => c.measureText(s).width;
  const font = (size, weight = 800) => { c.font = `${weight} ${size}px ${FONT}`; };
  const shade = (y0, y1, from, to) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(8,24,39,${from})`); g.addColorStop(1, `rgba(8,24,39,${to})`); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
  shade(0, 190, 0.88, 0.74); shade(190, 340, 0.74, 0);
  shade(800, 900, 0, 0.74); shade(900, H, 0.74, 0.96);
  c.textAlign = 'center';
  font(56);
  const big = width(d.mountain) <= 630, first = big ? 178 : 150;      // stories lay their own buttons over the top and the bottom
  if (!big) font(40);
  const lines = wrap(d.mountain, 630, width);
  c.fillStyle = '#ffffff';
  lines.forEach((l, i) => c.fillText(l, W / 2, first + i * 46));
  let y = first + (lines.length - 1) * 46 + 42;
  font(28, 600); c.fillStyle = '#c7deee';
  c.fillText(wrap(d.date, 630, width, 1)[0], W / 2, y);
  if (d.sim) { y += 36; font(24, 700); c.fillStyle = '#ffb547'; c.fillText(d.sim, W / 2, y); }
  d.facts(...d.totals).forEach(([label], i) => {
    const x = W / 2 + (i - 1) * 222;
    c.fillStyle = 'rgba(40,80,112,.72)'; c.beginPath(); c.roundRect(x - 104, 910, 208, 104, 20); c.fill();
    let size = 23;
    c.fillStyle = '#a9c8dc';
    do font(size--, 600); while (size > 13 && width(label) > 188);
    c.fillText(label, x, 945);
  });
  c.font = '400 34px "Bowlby One", system-ui, sans-serif';
  const w = width('SkiWithMe'), left = (W - w - (logo ? 62 : 0)) / 2;
  if (logo) c.drawImage(logo, left, 1036, 52, 52);
  c.textAlign = 'left'; c.fillStyle = '#ffffff';
  c.fillText('SkiWithMe', left + (logo ? 62 : 0), 1074);
  c.textAlign = 'center'; font(22, 700); c.fillStyle = '#c7deee';
  c.fillText(d.site, W / 2, 1116);
  c.fillStyle = 'rgba(199,222,238,.8)';
  const credit = creditFit(d.credit, 670, (size) => { font(size, 500); return width; });
  credit.lines.forEach((l, i) => c.fillText(l, W / 2, 1148 + i * credit.size * 1.32));
  return canvas;
}

function numbers(c, facts, sizes) {
  c.textAlign = 'center'; c.fillStyle = '#ffffff';
  facts.forEach(([, value, unit], i) => {
    const text = unit ? `${value} ${unit}` : String(value);
    let size = sizes[i] || 44;
    do c.font = `800 ${size -= 2}px ${FONT}`; while (size > 20 && c.measureText(text).width > 188);
    sizes[i] = size + 2;           // once smaller, stays smaller: the number does not jump in size as it counts up
    c.fillText(text, W / 2 + (i - 1) * 222, 992);
  });
}

/** Hide everyone and every line on the map that is not the day's own; the function returned puts back what was changed. */
export function hideOthers(map) {
  const friends = [...map.friends.values()].map((f) => f.obj);
  // flat: a route or a replay's track is one line or a list of them
  const all = [map.meObj, map.pinObj, map.navPinObj, map.meetObj, map.crumbs, map.trackLine, map.routeLine, friends, [...map.cars.values()]].flat().filter(Boolean);
  const were = all.map((o) => o.visible);
  for (const o of all) o.visible = false;
  return () => all.forEach((o, i) => { o.visible = were[i]; });
}

/** The landscape follows the map's own camera: here the sky stands round the video's, and the thick forest close by, still where the map was left, is not drawn. */
export function landscapeAt(map, cam, set) {
  map.hideNearTrees();
  set(map, 'nearTrees', null);     // updateTrees would bring it back
  set(map.dome, 'visible', map.detail() > 0);
  map.dome.position.copy(cam.position);
}

const nextFrame = () => new Promise((res) => { requestAnimationFrame(res); });   // waits while the app is off the screen

/**
 * Make the video. d: what main.js gives for the day; stopped(): true once it is no longer wanted; progress(0 to 1);
 * awake(true or false): keep the screen on, or no longer. Returns the MP4, or null when stopped. The map is borrowed: it
 * is held, drawn from a camera of our own and with only the day on it, and each frame puts back what it changed, so the
 * map someone returns to is the one they left.
 */
export async function film(d, config, logo, { stopped, progress, awake }) {
  const { map, path } = d, gl = map.renderer.domElement, held = map.paused;
  if (!path.parts.length) throw new Error('no track on this mountain');
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d', { alpha: false }), over = captions(d, logo), view = cameraFor(map, path.parts);
  const all = lengthOf(path.runs), frames = Math.round(all * FPS), sizes = [], samples = [];
  const lines = linesFor(map, path.parts, view(all, all).far);
  let avcC = null, broken = null;
  const encoder = new globalThis.VideoEncoder({
    output(chunk, meta) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === 'key', t: chunk.timestamp });
      const desc = meta?.decoderConfig?.description;
      if (desc) avcC = ArrayBuffer.isView(desc) ? new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength).slice() : new Uint8Array(desc).slice();
    },
    error(e) { broken = e; },
  });

  const draw = (sec) => {
    const k = (sec - INTRO) / (all - INTRO - OUTRO), now = pathAt(path, k), riding = k > 0 && k < 1, { cam, far } = view(sec, all), undo = [];
    const set = (o, key, v) => { undo.push([o, key, o[key]]); o[key] = v; };
    let showOthers = null;
    // a turned phone or a new quality step gives the map its own size back
    if (gl.width !== W || gl.height !== H) { map.renderer.setPixelRatio(1); map.renderer.setSize(W, H, false); }
    try {
      set(map, 'camera', cam); set(map, 'mode', '3d'); set(map, 'w', W); set(map, 'h', H);
      const fog = map.scene.fog;
      set(fog, 'near', Math.max(fog.near, far * 1.2)); set(fog, 'far', Math.max(fog.far, far * HAZE));
      if (map._layerU) set(map._layerU.uOvMode, 'value', 0);
      set(map.trees, 'visible', true);
      landscapeAt(map, cam, set);
      showOthers = hideOthers(map);
      map.t += 1 / FPS;
      map.place(map.playObj, { x: now.x, y: now.y, heading: now.heading, moving: !now.lift, ...d.rider(now) }, d.colour, '', true);
      map.glide(map.playObj, 1 / FPS);
      map.playObj.scale.setScalar(Math.max(2.2, far * (now.lift ? 0.015 : 0.022)));
      map.playObj.visible = riding;
      for (const l of lines) { l.obj.geometry.instanceCount = l.lift ? now.liftLine : now.runLine; map.scene.add(l.obj); }
      map.animateLifts(map.t, far > 7500); map.updateTrees(); map.pickLods();
      map.renderer.render(map.scene, cam);
    } finally {
      for (const l of lines) map.scene.remove(l.obj);
      map.playObj.visible = false;
      showOthers?.();
      for (const [o, key, v] of undo.reverse()) o[key] = v;
    }
    c.drawImage(gl, 0, 0);          // at once: the 3D canvas is empty again after this turn
    if (riding) {
      const p = map.playObj.position.clone().project(cam);
      c.beginPath(); c.arc((p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, 8, 0, 7); c.fillStyle = '#f4511e'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke();
    }
    c.drawImage(over, 0, 0);
    numbers(c, d.facts(...(k >= 1 ? d.totals : k <= 0 ? [0, 0, 0] : [now.vert, now.runs, now.dist])), sizes);
  };

  try {
    encoder.configure(config);
    map.setPaused(true);
    await awake(true);
    gl.style.objectFit = 'cover';
    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) gl.style.visibility = 'hidden';
    map.overlay.style.visibility = 'hidden';
    numbers(c, d.facts(...d.totals), sizes);        // the size the finished numbers need
    for (let i = 0; i < frames; i++) {
      do await nextFrame(); while (encoder.encodeQueueSize > 6 && !broken && !stopped());
      if (stopped() || map.dead) return null;
      if (broken) throw broken;
      if (map.renderer.getContext().isContextLost()) throw new Error('3D view lost');
      draw(i / FPS);
      const frame = new globalThis.VideoFrame(canvas, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      try { encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 }); } finally { frame.close(); }
      progress((i + 1) / frames);
    }
    const flushed = encoder.flush().then(() => true);
    flushed.catch(() => {});                        // closing the encoder after Cancel ends it with an error
    while (!stopped() && !(await Promise.race([flushed, nextFrame().then(() => false)])));
    if (broken) throw broken;
    return stopped() ? null : mp4(samples, avcC, all);
  } finally {
    if (encoder.state !== 'closed') encoder.close();
    awake(false);
    for (const l of lines) { l.obj.geometry.dispose(); l.obj.material.dispose(); }
    canvas.width = over.width = 0;                  // gives the memory back now, not some time later (iPhone)
    if (!map.dead) {
      gl.style.objectFit = gl.style.visibility = ''; map.overlay.style.visibility = '';
      map.playObj.userData.target = null; map.liftsMoved = false;
      map.setPaused(held); map.resize();
    }
  }
}

/**
 * The "Video of the day" panel. ctx: {data(id): what the picture's data has plus {map, site: our address, path: from dayPath, totals and
 * facts(vertical, runs, distance), rider(place), colour}, or null; redraw(); back(id): the saved day; toast(text); say(text): for screen
 * readers; awake(on): see film; inApp}.
 */
export function createDayVideo(ctx, makeFilm = film) {
  let config = null, cur = { id: null }, last = Promise.resolve();
  videoConfig().then((c) => { config = c; if (c) ctx.redraw(); });
  const clear = (id = null) => { if (cur.url) URL.revokeObjectURL(cur.url); cur = { id }; };
  const canShare = () => { try { return !!globalThis.SkiWithMeShare || ctx.inApp || !!navigator.canShare?.({ files: [new File(['x'], 'v.mp4', { type: 'video/mp4' })] }); } catch { return false; } };
  /** One at a time: a video that was just cancelled gives the map back before the next one borrows it. */
  function open(id) {
    clear(id);
    const me = cur;
    last = last.then(() => (cur === me ? make(id, me) : null)).catch((e) => console.warn('day video', e));
    return last;
  }
  async function make(id, me) {
    try {
      const d = ctx.data(id), logo = new Image();
      if (!d) throw new Error('no such day');
      logo.src = '/icons/icon-192.png';
      let noLogo = false;
      await Promise.all([logo.decode().catch(() => { noLogo = true; }), document.fonts?.load('34px "Bowlby One"').catch(() => {})]);
      const blob = await makeFilm(d, config, noLogo ? null : logo, {
        stopped: () => cur !== me, awake: ctx.awake,
        progress: (k) => { const bar = document.querySelector('#dv-bar'); if (bar) bar.value = k; },
      });
      if (cur !== me || !blob) return;
      Object.assign(me, { blob, url: URL.createObjectURL(blob), alt: d.alt });
    } catch (e) { console.warn('day video', e); me.failed = true; }
    if (cur !== me) return;
    ctx.redraw();
    ctx.say(me.failed ? t('The video could not be made.') : t('The video is ready.'));
    // the Cancel button that had the focus is gone: on to what can be done now
    if (document.activeElement === document.body) document.querySelector('#sheet-body [data-dv]')?.focus({ preventScroll: true });
  }
  return {
    /** The button on a saved day, where this browser can make a video and there is something to show: not
     *  on an imported day (`origin`), whose places do not belong to a mountain we have. */
    button: (s) => (config && !s.origin && s.points.length > 1 && s.stats.runs?.length && s.stats.skiDist + s.stats.liftDist > 3 * HOME_M ? `<button class="btn outline" data-act="dayvideo" data-id="${esc(s.id)}">${t('Make a video')}</button>` : ''),
    open,
    /** Leaving the panel stops a video being made and lets go of a finished one. */
    close() { clear(); },
    cancel() { const { id } = cur; clear(); ctx.back(id); },
    sheet() {
      const { id, url, alt, failed } = cur, note = `<p class="note">${t('Made on this phone. It shows only runs and lifts you rode on the mountain: no speed, no names, and nothing of the way there.')}</p>`;
      if (failed) return [t('Video of the day'), `<p class="sub">${t('The video could not be made.')}</p><button class="btn" data-dv data-act="dayvideo" data-id="${esc(id)}">${t('Try again')}</button>`];
      if (!url) return [t('Video of the day'), `<p class="sub" id="dv-text">${t('Making the video… Keep SkiWithMe open.')}</p><progress id="dv-bar" max="1" value="0" aria-labelledby="dv-text"></progress>
        <button class="btn alt" data-act="dayvideo-cancel">${t('Cancel')}</button>${note}`];
      const save = ctx.inApp ? '' : `<a class="btn ${canShare() ? 'alt' : ''}" ${canShare() ? '' : 'data-dv'} href="${esc(url)}" download="skiwithme-day.mp4">${t('Save video')}</a>`;
      return [t('Video of the day'), `<video class="daypic" src="${esc(url)}" aria-label="${esc(alt)}" controls playsinline loop></video>
        ${canShare() ? `<button class="btn" data-dv data-act="dayvideo-share" ${cur.sharing ? 'disabled' : ''}>${t('Share video')}</button>` : ''}${save}${note}`];
    },
    async share() {
      const me = cur, show = () => { const b = document.querySelector('[data-act="dayvideo-share"]'); if (b) b.disabled = !!cur.sharing; return b; };
      if (!me.blob || me.sharing) return;       // a second tap while the file is handed over
      me.sharing = true; show();
      let how;
      try { how = await sharePicture(me.blob, 'skiwithme-day.mp4', { inApp: ctx.inApp }); } finally {
        me.sharing = false;
        const button = show();
        if (document.activeElement === document.body) button?.focus({ preventScroll: true });
      }
      if (how === 'saved') ctx.toast(t('Video saved.'));
      if (how === 'failed') ctx.toast(t('Sharing did not work. Try again.'));
    },
  };
}
