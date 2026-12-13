#!/usr/bin/env node
// Promo flyovers: a smooth camera move over a mountain's real 3D map, one frame at a time, for social video
// (1080 x 1920, 30 fps). The title, the tag line and the key numbers come in over it in the style of the owner's
// "<Mountain> in 3D" videos. Frames go to <out>/0000.jpg ...; tools/store/promo/compose.py joins them with an end card
// and the owner's music.
//
//   node tools/store/promo/fly.mjs <id> --shot orbit|push|reveal|arc|rise|drift [--secs 7.4] [--light day|golden|dusk]
//        [--tag "EVERY RUN. EVERY LIFT. IN 3D."] [--side 1|-1] [--out design/store/.promo/<name>] [--port 5330]
//        [--no-text] [--caption "*Teal* words"]
//
// Needs the mountain's map on disk (node tools/maps_r2.mjs pull <id>) and PW_CHROMIUM=/opt/pw-browsers/chromium.
/* global window, document, requestAnimationFrame */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const SHOT = opt('--shot', 'orbit'), SECS = +opt('--secs', '7.4'), LIGHT = opt('--light', 'day');
const TAG = opt('--tag', 'EVERY RUN. EVERY LIFT. IN 3D.'), SIDE = +opt('--side', '1');
const CAPTION = opt('--caption', ''), NOTEXT = flag('--no-text');
const id = args.find((a) => !a.startsWith('--'));
if (!id) { console.error('usage: fly.mjs <id> --shot orbit|push|reveal|arc|rise|drift [...]'); process.exit(1); }
const OUT = opt('--out', `design/store/.promo/${id}-${SHOT}`);
let PORT = +opt('--port', '5330');
// --size WxH (CSS pixels, drawn at twice that) for other shapes, e.g. the App Store header 1920x823 -> 3840 x 1646
const [W, H] = opt('--size', '540x960').split('x').map(Number);
const FPS = 30, SCALE = 2, FRAMES = Math.round(SECS * FPS);

// ---------------------------------------------------------------- the numbers (as on the owner's videos)
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const R = JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8'));
const usa = /USA$/.test(R.region || '');
const runs = new Set(R.trails.filter((t) => !t.hide && t.name).map((t) => t.name)).size;
const lifts = R.lifts.filter((l) => !l.hide).length;
const vert = R.summary.top - R.summary.base;
const region = (R.region || '').split(',')[0].trim();
const nums = {
  name: R.name.replace(/ \([^)]*\)| Mountain Resort$| Resort$| Ski Area$/g, '').trim(), region,
  chips: [[fmt(runs), 'RUNS'], [fmt(lifts), 'LIFTS'], usa ? [fmt(vert * 3.28084), 'VERTICAL FT'] : [fmt(vert), 'VERTICAL M']],
};

// ---------------------------------------------------------------- in the page
function setup({ light, side }) {
  const m = window.__map;
  m.paused = true;
  document.documentElement.classList.add('promo-shot');
  m.resize();
  const u = m.up2.clone(), Y = u.clone().set(0, 1, 0), right = u.clone().cross(Y).normalize();
  if (light !== 'day') {
    const golden = light === 'golden';
    m.scene.background = null; m.renderer.setClearColor(0x000000, 0);
    m.scene.fog.color.set(golden ? '#f4c590' : '#8a7fa8');
    for (const o of m.scene.children) {
      if (o.isHemisphereLight) { o.color.set(golden ? '#dfe6ff' : '#b9c3ff'); o.groundColor.set(golden ? '#646f8e' : '#3a3f63'); o.intensity = golden ? 0.92 : 0.8; }
      if (o.isDirectionalLight) {
        o.color.set(golden ? '#ffc890' : '#ff9f7a'); o.intensity = golden ? 2.35 : 1.6;
        const az = u.clone().multiplyScalar(-0.55).add(right.clone().multiplyScalar(-0.83 * side));
        o.position.copy(az.normalize().multiplyScalar(Math.cos(0.3))).setY(Math.sin(golden ? 0.3 : 0.16));
      }
    }
    document.documentElement.classList.add(golden ? 'promo-golden' : 'promo-dusk');
  }
  // every shown run (or lift, for a tiny hill) in world coordinates: the shot is framed on them
  const P = [];
  const add = (pts, k) => { for (let i = 0; i < pts.length; i += k * 2) { const w = m.world(pts[i], pts[i + 1], 0); if (Number.isFinite(w.x + w.y + w.z)) P.push(w); } };
  for (const t of m.resort.trails) if (!t.hide) add(t.pts, 3);
  if (P.length < 50) for (const l of m.resort.lifts) if (!l.hide) add(l.pts, 1);
  const cam = m.cam3;
  cam.aspect = m.w / m.h; cam.fov = 40; cam.far = 400000; cam.updateProjectionMatrix();   // far enough that framing never mistakes distance for off screen
  const centre = P.reduce((a, p) => a.add(p), u.clone().set(0, 0, 0)).multiplyScalar(1 / P.length);
  // the area the mountain should fill: between the title (top) and the numbers (lower third)
  const regionBox = [-0.98, -0.32, 0.98, 0.6], pitch = 0.4;
  const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.round(f * (s.length - 1))))]; };
  const Ps = P.filter((_, i) => i % Math.max(1, Math.floor(P.length / 2500)) === 0);
  // how far back the camera must be, looking along view, for the runs to fill the box
  const fit = (view, pts, its) => {
    const target = centre.clone();
    let d = 4000, s = 1;
    const right = view.clone().cross(Y).normalize();
    for (let it = 0; it < its; it++) {
      cam.position.copy(target).addScaledVector(view, -d * Math.cos(pitch)).addScaledVector(Y, d * Math.sin(pitch));
      cam.lookAt(target); cam.updateMatrixWorld();
      const xs = [], ys = [];
      for (const p of pts) { const v = p.clone().project(cam); if (v.z < 1) { xs.push(v.x); ys.push(v.y); } }
      const bx0 = q(xs, 0.01), bx1 = q(xs, 0.99), by0 = q(ys, 0.01), by1 = q(ys, 0.99);
      s = xs.length < pts.length * 0.98 ? 1.5 : Math.max((bx1 - bx0) / (regionBox[2] - regionBox[0]), (by1 - by0) / (regionBox[3] - regionBox[1]));
      const dist = cam.position.distanceTo(target), tan = Math.tan((cam.fov * Math.PI) / 360), hh = dist * tan, hw = hh * cam.aspect;
      const camRight = right.clone().set(1, 0, 0).applyQuaternion(cam.quaternion), camUp = Y.clone().applyQuaternion(cam.quaternion);
      target.addScaledVector(camRight, (((bx0 + bx1) - (regionBox[0] + regionBox[2])) / 2) * hw * 0.8)
        .addScaledVector(camUp, (((by0 + by1) - (regionBox[1] + regionBox[3])) / 2) * hh * 0.8);
      d = Math.min(40000, Math.max(500, d * Math.pow(s, 0.6)));
    }
    return { d, target, s };
  };
  // the app's own view direction first; a turn of up to about 70 degrees when it frames the runs much closer
  let best = null;
  for (let az = -1.2; az <= 1.21; az += 0.2) {
    const view = u.clone().applyAxisAngle(Y, az), r = fit(view, Ps, 40);
    const score = r.d * (1 + 0.35 * Math.abs(az));
    if (!best || score < best.score) best = { az, view, score };
  }
  u.copy(best.view);
  const { d, target } = fit(u, P, 60);
  window.__promoDbg = { n: P.length, az: +best.az.toFixed(2) };
  // the summit, for shots that end on it
  let top = P[0];
  for (const p of P) if (p.y > top.y) top = p;
  window.__promo = { target: target.clone(), d, u, Y, top: top.clone(), base: target.clone() };
  return Math.round(d);
}

/** The camera at time k (0 to 1) of the shot. */
function place({ k, shot, side, t }) {
  const m = window.__map, P = window.__promo, cam = m.cam3;
  const e = k * k * (3 - 2 * k);                       // eased: starts and stops gently
  const lerp = (a, b, x) => a + (b - a) * x;
  let az = 0, dist = 1, pitch = 0.4, tgt = P.target.clone();
  const S = side;
  if (shot === 'orbit') { az = lerp(-0.42, 0.42, e) * S; dist = 1.02; pitch = 0.42; }
  else if (shot === 'push') { az = lerp(-0.08, 0.08, e) * S; dist = lerp(1.32, 0.78, e); pitch = lerp(0.5, 0.36, e); }
  else if (shot === 'reveal') { az = lerp(-0.3, 0, e) * S; dist = lerp(1.45, 1.0, e); pitch = lerp(1.25, 0.4, e); }
  else if (shot === 'arc') { az = lerp(0.62, -0.18, e) * S; dist = lerp(0.82, 1.05, e); pitch = lerp(0.24, 0.34, e); }
  else if (shot === 'rise') { az = lerp(0.12, -0.05, e) * S; dist = lerp(0.62, 1.12, e); pitch = lerp(0.16, 0.52, e); tgt = P.target.clone().lerp(P.top, 0.25 * (1 - e)); }
  else if (shot === 'drift') { az = lerp(-0.18, 0.18, k) * S; dist = 0.95; pitch = 0.38; }   // constant speed, for loops
  const dir = P.u.clone().applyAxisAngle(P.Y, az);
  const D = P.d * dist;
  cam.position.copy(tgt).addScaledVector(dir, -D * Math.cos(pitch)).addScaledVector(P.Y, D * Math.sin(pitch));
  // never below the ground under the camera
  const [lx, ly] = m.local(cam.position.x, cam.position.z);
  if (m.geo.inBounds(lx, ly)) { const lo = m.groundY(cam.position.x, cam.position.z) + 150; if (cam.position.y < lo) cam.position.y = lo; }
  // haze by the camera's own distance, so a high or far camera still sees the ground
  const away = cam.position.distanceTo(tgt);
  m.scene.fog.near = Math.max(7000, away * 1.5); m.scene.fog.far = Math.max(24000, away * 4.5);
  cam.far = Math.max(60000, away * 6); cam.updateProjectionMatrix();
  cam.lookAt(tgt); cam.updateMatrixWorld();
  m.controls.target.copy(tgt);
  m.pickLods(); m.updateTrees(); m.animateLifts(t);
  m.renderer.render(m.scene, cam);
}

function overlay({ n, tag, caption, notext }) {
  const el = document.createElement('div');
  el.id = 'promo-overlay';
  const cap = caption ? caption.replace(/\*([^*]+)\*/g, '<em>$1</em>') : '';
  el.innerHTML = notext ? (cap ? `<div class="cap">${cap}</div>` : '') : `<div class="head"><p class="tag">${tag}</p><h1>${n.name}</h1><p class="reg">${n.region}</p></div>
    <div class="chips">${n.chips.map(([v, l]) => `<div class="chip"><b>${v}</b><span>${l}</span></div>`).join('')}</div>${cap ? `<div class="cap low">${cap}</div>` : ''}`;
  document.body.appendChild(el);
  const h1 = el.querySelector('h1');
  if (h1) for (let s = 64; s > 30 && h1.scrollWidth > 400; s -= 2) h1.style.fontSize = `${s - 2}px`;
  return document.fonts.ready.then(() => true);
}

/** Sets every CSS animation on the overlay to time ms, so the text moves with the fake clock. */
function seek(ms) { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }

const CSS = `
html.promo-shot body > *:not(#app):not(#promo-overlay) { display: none !important; }
html.promo-shot #app { top: 0 !important; left: 0 !important; right: 0 !important; width: 100vw !important; height: 100vh !important; transform: none !important;
  border-radius: 0 !important; box-shadow: none !important; visibility: visible !important; }
html.promo-shot #app > *:not(#map) { display: none !important; }
html.promo-shot #map .map-overlay { display: none !important; }
html.promo-golden #map { background: linear-gradient(180deg, #1c3358 0%, #5d6f9c 30%, #d9a98a 62%, #f4c590 80%); }
html.promo-dusk #map { background: linear-gradient(180deg, #0d1630 0%, #3b3f73 35%, #a2708d 65%, #e39a7f 85%); }
html.promo-shot #map::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 34%; z-index: 2; pointer-events: none;
  background: linear-gradient(180deg, rgba(3, 11, 22, .82), rgba(3, 11, 22, 0)); }
html.promo-shot #map::after { content: ''; position: absolute; inset: auto 0 0 0; height: 30%; z-index: 2; pointer-events: none;
  background: linear-gradient(0deg, rgba(3, 11, 22, .7), rgba(3, 11, 22, 0)); }
#promo-overlay { position: fixed; inset: 0; pointer-events: none; color: #fff; font-family: 'Montserrat Variable', 'Nunito Sans Variable', system-ui, sans-serif; z-index: 10; }
#promo-overlay .head { position: absolute; top: 128px; left: 0; right: 0; text-align: center; animation: pin .9s cubic-bezier(.2,.7,.2,1) .15s both; }
#promo-overlay .tag { margin: 0 0 8px; font-size: 15px; font-weight: 800; letter-spacing: 3px; color: #3ee6c4; }
#promo-overlay h1 { margin: 0; font: 400 64px/1.04 'Bowlby One', sans-serif; letter-spacing: .5px; text-shadow: 0 3px 14px rgba(0,0,0,.55); white-space: nowrap; }
#promo-overlay .reg { margin: 8px 0 0; font-size: 17px; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; color: #dfe9f3; text-shadow: 0 2px 8px rgba(0,0,0,.6); }
#promo-overlay .chips { position: absolute; left: 0; right: 0; top: 68.5%; display: flex; justify-content: center; gap: 12px; }
#promo-overlay .chip { min-width: 104px; padding: 10px 12px 9px; border-radius: 16px; text-align: center; background: rgba(4, 20, 36, .78);
  border: 2px solid rgba(62, 230, 196, .75); box-shadow: 0 6px 20px rgba(0,0,0,.35); animation: pop .7s cubic-bezier(.2,.8,.25,1.2) both; }
#promo-overlay .chip:nth-child(1) { animation-delay: .7s; } #promo-overlay .chip:nth-child(2) { animation-delay: .85s; } #promo-overlay .chip:nth-child(3) { animation-delay: 1s; }
#promo-overlay .chip b { display: block; font-size: 32px; font-weight: 900; line-height: 1; }
#promo-overlay .chip span { display: block; margin-top: 5px; font-size: 11.5px; font-weight: 800; letter-spacing: 1.6px; color: #3ee6c4; }
#promo-overlay .cap { position: absolute; left: 70px; right: 70px; top: 128px; text-align: center; font: 400 44px/1.12 'Bowlby One', sans-serif;
  text-shadow: 0 3px 14px rgba(0,0,0,.6); animation: pin .9s cubic-bezier(.2,.7,.2,1) .2s both; }
#promo-overlay .cap.low { top: auto; bottom: 240px; font-size: 34px; animation-delay: 1.6s; }
#promo-overlay em { font-style: normal; color: #3ee6c4; }
@keyframes pin { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
@keyframes pop { from { opacity: 0; transform: translateY(18px) scale(.86); } to { opacity: 1; transform: none; } }
`;

// ---------------------------------------------------------------- run it
const up = (p) => fetch(`http://127.0.0.1:${p}`).then(() => true, () => false);
while (await up(PORT)) PORT++;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1', '--bypass-lock'], { stdio: ['ignore', 'ignore', 'inherit'] });
process.on('exit', () => server.kill());
for (let i = 0; ; i++) {
  try { if ((await fetch(ORIGIN)).ok) break; } catch { /* not up yet */ }
  if (i > 360) throw new Error('vite did not start');
  await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await ctx.addInitScript(() => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:consent', JSON.stringify({ v: 'promo', at: Date.now() }));
  });
  const page = await ctx.newPage();
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.goto(`${ORIGIN}/?skip=${id}`);
  const consent = page.locator('#f-consent');
  if (await consent.isVisible({ timeout: 8000 }).catch(() => false)) { await consent.check(); await page.locator('#consent-ok').click(); }
  await page.waitForFunction((want) => window.__map?.resort?.id === want && !window.__map.flight, id, { timeout: 180000 });
  await page.waitForTimeout(3000);
  await page.addStyleTag({ content: CSS });
  await page.evaluate(() => Promise.all([document.fonts.load("64px 'Bowlby One'"), document.fonts.load("800 16px 'Montserrat Variable'")]));
  const d = await page.evaluate(setup, { light: LIGHT, side: SIDE });
  console.log('framing', JSON.stringify(await page.evaluate(() => window.__promoDbg)));
  await page.evaluate(overlay, { n: nums, tag: TAG, caption: CAPTION, notext: NOTEXT });
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  // a warm-up pass over the path, so every piece of ground and tree has been built before frames are kept
  for (let f = 0; f < FRAMES; f += 15) await page.evaluate(place, { k: f / (FRAMES - 1), shot: SHOT, side: SIDE, t: 1 + f / FPS });
  const t0 = Date.now();
  for (let f = 0; f < FRAMES; f++) {
    await page.evaluate(seek, (f / FPS) * 1000);
    await page.evaluate(place, { k: f / (FRAMES - 1), shot: SHOT, side: SIDE, t: 1 + f / FPS });
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 90 }));
    if (f % 60 === 0) process.stdout.write(`${id} ${SHOT}: frame ${f}/${FRAMES} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  }
  writeFileSync(join(OUT, 'shot.json'), JSON.stringify({ id, shot: SHOT, secs: SECS, light: LIGHT, frames: FRAMES, fps: FPS, d, name: nums.name }));
  console.log(`${id} ${SHOT} (framing distance ${d} m): ${FRAMES} frames in ${OUT} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
} finally {
  await browser.close();
  server.kill();
}
process.exit(0);
