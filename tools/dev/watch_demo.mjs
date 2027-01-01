// What the phone would send the Apple Watch, for the pictures CI takes of the watch's screens (the simulators cannot talk
// to each other). Made with the phone's own code (src/watchlink.js, src/watchmap.js) from the real Jay Peak map, so the
// pictures also prove that the watch understands it. The friends, the numbers and the patrol's phone are made up.
//   node tools/dev/watch_demo.mjs <folder>          map.json, one <shot>.json per picture, and the friends' faces
//   node tools/dev/watch_demo.mjs --faces           draws the faces again (ios-beta/watch/demo/), after a change to the riders
import { createRequire } from 'node:module';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { Geo, nearestOnLine, lineLength } from '../../src/geo.js';
import { watchMap, WayUp, dayProfile } from '../../src/watchmap.js';
import { watchFriends, watchMeet, watchNav, watchSos, watchSnapshot, watchTurn, faceKey } from '../../src/watchlink.js';
import { runColor, runSym } from '../../src/rating.js';

const FACES = new URL('../../ios-beta/watch/demo/', import.meta.url);
const CAST = [
  ['a', 'Anna', 'girl-ski', '#e8590c'], ['b', 'Ben', 'boy-ski', '#1c7ed6'],
  ['c', 'Cleo', 'girl-board', '#2fb6a6'], ['d', 'Dan', 'boy-board', '#f2b705'],
].map(([id, name, avatar, color]) => ({ id, name, avatar, color }));

if (process.argv[2] === '--faces') await faces();
else pictures(process.argv[2]);

async function faces() {
  const { chromium } = createRequire(import.meta.url)('playwright'), { build } = await import('vite');
  // the riders are drawn in a browser, by the app's own code
  const made = await build({ logLevel: 'error', configFile: false, build: { write: false, lib: { entry: new URL('../../src/avatarview.js', import.meta.url).pathname, formats: ['es'] } } });
  const code = [made].flat()[0].output[0].code;
  const server = createServer((q, r) => { r.setHeader('content-type', q.url === '/v.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/v.js' ? code : '<body>'); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  mkdirSync(FACES, { recursive: true });
  for (const f of CAST) {
    const url = await page.evaluate(async ([a, c]) => (await import('/v.js')).avatarFace(a, c), [f.avatar, f.color]);
    writeFileSync(new URL(`${f.name.toLowerCase()}.png`, FACES), Buffer.from(url.split(',')[1], 'base64'));
  }
  await browser.close(); server.close();
}

function pictures(out) {
  if (!out) throw new Error('Say which folder to write to');
  mkdirSync(out, { recursive: true });
  const dir = new URL('../../public/data/jay-peak/', import.meta.url), resort = JSON.parse(readFileSync(new URL('resort.json', dir))), raw = readFileSync(new URL('terrain.bin', dir));
  const geo = new Geo(resort, new Uint16Array(raw.buffer, raw.byteOffset, raw.length / 2));
  const write = (name, o) => writeFileSync(`${out}/${name}.json`, JSON.stringify(o));
  const map = watchMap(resort, geo); write('map', map);
  for (const f of CAST) copyFileSync(new URL(`${f.name.toLowerCase()}.png`, FACES), `${out}/face-${faceKey(f.avatar, f.color)}.png`);

  const along = (pts, k) => { let d = k * lineLength(pts), i = 0; for (; i + 3 < pts.length; i += 2) { const l = Math.hypot(pts[i + 2] - pts[i], pts[i + 3] - pts[i + 1]); if (d <= l) return { x: pts[i] + (pts[i + 2] - pts[i]) * d / l, y: pts[i + 1] + (pts[i + 3] - pts[i + 1]) * d / l }; d -= l; } return { x: pts.at(-2), y: pts.at(-1) }; };
  const run = resort.trails.filter((t) => t.name === "Ullr's Dream").sort((a, b) => b.len - a.len)[0], lift = resort.lifts.find((l) => l.name === 'Bonaventure Quad');
  const me = along(run.pts, 0.46), rider = along(lift.pts, 0.42);
  const upRun = new WayUp().update({ me, run, geo, now: 1 }), upLift = new WayUp().update({ me: rider, lift, ride: {}, geo, now: 1 });
  const fmt = { dist: (m) => (m < 160 ? `${Math.round(m * 3.28084 / 50) * 50} ft` : `${(m / 1609.34).toFixed(1)} mi`), age: (s) => `${Math.round(s / 60)} min` };
  // the place nearest to so many metres to the right and ahead of me that is on a run
  const spot = (right, ahead) => {
    const a = (upRun * Math.PI) / 180, x = me.x + right * Math.cos(a) + ahead * Math.sin(a), y = me.y - right * Math.sin(a) + ahead * Math.cos(a);
    let best = null; for (const t of resort.trails) if (t !== run && !t.hide) { const n = nearestOnLine(t.pts, x, y); if (!best || n.d < best.d) best = n; }
    return { x: best.x, y: best.y };
  };
  const on = (i, p, more) => ({ ...CAST[i], has: true, inBounds: true, age: 20, st: 'ski', ...p, ...more });
  const group = (list, who = me) => ({ code: 'K7QX', online: true, sharing: true, friends: watchFriends(list, who, fmt), meet: watchMeet({ name: 'Summit lodge', ...along(run.pts, 0) }, who, fmt) });
  const stats = (runCount, vert, dist) => ({ runs: runCount, vert, dist, top: '41.2 mph', lifts: runCount + 1, time: '1h 52m', profile: dayProfile(Array.from({ length: 700 }, (_, i) => [i, 0, 0, 600 + (i % 100 < 40 ? (i % 100) / 40 : 1 - (i % 100 - 40) / 60) * (300 + 60 * Math.sin(i / 90))])) });
  const day = stats(7, '8,420 ft', '9.8 mi'), here = (t) => ({ kind: 'run', name: t.name, color: runColor(resort, t), sym: runSym(resort, t), id: t.id });
  const num = (label, phone) => ({ label, phone, tel: phone });
  const sos = watchSos({ patrol: num('Ski patrol (demo number)', '(555) 010-0100'), general: [num('Emergency (police, fire, ambulance)', '911')] }, num('', '911'),
    { coords: '44.00000° N, 72.00000° W', near: [`On ${run.name}`, 'Near lift Bonaventure Quad'] });
  const base = { at: 1, units: 'imperial', lang: 'en', resort: resort.name, map: map.id, track: { on: true, kind: 'solo', state: 'ski', gps: true }, moving: false, stats: day, sos, here: here(run), pos: { ...me, up: upRun } };
  const anna = on(0, spot(255, 300)), ben = on(1, spot(1100, 420));
  const shot = (name, snap, view = {}) => write(name, { snap: watchSnapshot({ ...base, ...snap }), ...view });
  const two = group([anna, ben]);

  shot('1-map', { group: two });
  shot('2-zooming-out', { group: two }, { zoom: 0.55 });
  shot('3-whole-mountain', { group: two }, { zoom: 1 });
  shot('4-find-friend', { group: two }, { find: 'a' });
  shot('5-friend-out-of-view', { group: two }, { find: 'b' });
  const many = [on(0, spot(900, 500)), on(2, spot(1000, 480)), on(3, spot(850, 560)), on(1, spot(-60, 700))];
  shot('6-several-friends', { group: group(many) });
  shot('6b-choose-from-group', { group: group(many) }, { who: ['a', 'c', 'd'] });
  shot('7-slid-away', { stats: stats(24, '31,640 ft', '28.4 mi') }, { slide: [75, -60] });
  shot('8-on-a-lift', { here: { kind: 'lift', name: lift.name, color: map.lift, sym: '↑', id: lift.id, mins: 5 }, pos: { ...rider, up: upLift } });
  shot('9-menu', {}, { screen: 'menu' });
  const other = resort.trails.find((t) => t.name && t.d === 0 && !t.hide);
  const nav = (steps, lang) => watchNav({ to: 'Anna', next: 'Turn left onto', meta: '4 min · 0.6 mi', left: '300 ft', step: 'demo', ...watchTurn(steps, () => here(other)), ...(lang && {}) });
  const turn = nav([{ kind: 'ski', name: run.name }, { kind: 'ski', name: other.name, turn: -80 }]);
  shot('10-directions', { group: two, nav: turn }, { screen: 'directions' });
  shot('11-map-with-directions', { group: two, nav: turn });
  shot('12-today', { group: two }, { screen: 'today' });
  shot('13-friends', { group: group([anna, ben, on(2, spot(300, -300), { age: 400, stale: true })]) }, { screen: 'friends' });
  shot('14-emergency', {}, { screen: 'sos' });
  shot('15-not-started', { track: { on: false, gps: true }, stats: null, here: null });
  // the longest words, and letters of another kind
  for (const lang of ['de', 'ja']) {
    shot(`16-map-${lang}`, { group: two, lang, stats: { ...day, vert: '2.566 m', dist: '15,8 km' } });
    shot(`17-find-${lang}`, { group: two, lang }, { find: 'a' });
    shot(`18-directions-${lang}`, { group: two, nav: turn, lang }, { screen: 'directions' });
    shot(`19-emergency-${lang}`, { lang }, { screen: 'sos' });
  }
}
