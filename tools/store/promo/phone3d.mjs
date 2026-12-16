#!/usr/bin/env node
// A 3D phone for the ads: a modelled phone (rounded titanium body, black glass front with a thin bezel and a camera
// island, side buttons) whose screen plays a recording of the real app frame by frame, turning slowly over a softly
// blurred mountain flyover, with a soft shadow under it. Drawn with three.js in headless Chromium, one frame at a time.
//
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/promo/phone3d.mjs --screen <app frames dir> --bg <flyover frames dir>
//        --out <dir> [--secs 6] [--fps 60] [--from 0] [--bg-from 0] [--turn -0.38,0.26]
//
// The screen frames should be phone-shaped (crewcam.mjs --device iphone: 886 x 1920). Frames are taken in order at
// their own rate (fps.txt or shot.json; 30 or 60), so a 30 fps flyover background is shown at its real speed.
/* global window, document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const SCREEN = opt('--screen'), BG = opt('--bg'), OUT = opt('--out');
if (!SCREEN || !BG || !OUT) { console.error('usage: phone3d.mjs --screen <dir> --bg <dir> --out <dir>'); process.exit(1); }
const SECS = +opt('--secs', '6'), FPS = +opt('--fps', '60'), FRAMES = Math.round(SECS * FPS);
const [T0, T1] = opt('--turn', '-0.38,0.26').split(',').map(Number);
const rate = (d) => { try { return +readFileSync(join(d, 'fps.txt'), 'utf8'); } catch { /* none */ } try { return JSON.parse(readFileSync(join(d, 'shot.json'), 'utf8')).fps || 30; } catch { return 30; } };
const list = (d) => readdirSync(d).filter((f) => /^\d{4}\.(jpg|png)$/.test(f)).sort();
// --bg-speed k: the background clip played at k times its speed (a slower drift, so a short clip fills a long shot)
const bFrames = list(BG), bRate = rate(BG) * +opt('--bg-speed', '1'), bFrom = +opt('--bg-from', '0');
const pick = (frames, r, from, f) => frames[Math.min(frames.length - 1, from + Math.floor((f / FPS) * r))];
// --screen dir, or pieces one after another: "dirA@first frame:seconds,dirB@first frame:seconds"
const PIECES = SCREEN.split(',').map((p) => { const [d, rest = ''] = p.split('@'), [fr = '0', sec = '1e9'] = rest.split(':'); return { d, from: +fr, secs: +sec, frames: list(d), r: rate(d) }; });
if (PIECES.length === 1) PIECES[0].from = +opt('--from', PIECES[0].from);
const screenAt = (f) => { let t = f / FPS; for (const [i, p] of PIECES.entries()) { if (t < p.secs || i === PIECES.length - 1) return { i, name: p.frames[Math.min(p.frames.length - 1, p.from + Math.floor(t * p.r))] }; t -= p.secs; } };
const ZOOM = +opt('--zoom-in', '0');   // the last seconds: the camera moves in until the screen fills the frame

const FILES = {
  '/three.module.js': 'node_modules/three/build/three.module.js',
  '/three.core.js': 'node_modules/three/build/three.core.js',
  '/RoundedBoxGeometry.js': 'node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js',
  '/RoomEnvironment.js': 'node_modules/three/examples/jsm/environments/RoomEnvironment.js',
};

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><style>
html, body { margin: 0; width: 540px; height: 960px; overflow: hidden; background: #020c1b; --bg-bright: ${+opt('--bg-bright', '0.62')}; }
#bg { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px); object-fit: cover;
  filter: blur(16px) saturate(1.12) brightness(var(--bg-bright, 0.62)); transform: scale(1.06); }
#tint { position: absolute; inset: 0; background: radial-gradient(ellipse 80% 60% at 50% 45%, rgba(4,18,34,0) 0%, rgba(2,10,22,${+opt('--vignette', '0.55')}) 100%); }
canvas { position: absolute; inset: 0; }
</style>
<script type="importmap">{ "imports": { "three": "/three.module.js", "three/addons/": "/" } }</script></head>
<body><img id="bg"><div id="tint"></div>
<script type="module">
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/RoundedBoxGeometry.js';
import { RoomEnvironment } from '/RoomEnvironment.js';
const W = 540, H = 960;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2); renderer.setSize(W, H); renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 0.0, 5.3); camera.lookAt(0, 0.02, 0);

// rounded rectangle shapes for the glass and the screen
const rrect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
// the phone: 71.5 x 147.5 x 8.3 mm, scaled so 1 unit is 100 mm
const PW = 0.715, PH = 1.475, PD = 0.083, R = 0.112;
const phone = new THREE.Group(); scene.add(phone);
// the body: a rounded rectangle extruded with a rounded edge, so the corners in plan follow the screen's own curve
// (a rounded box limits its corner radius to half the thickness, which made the corners look squashed)
const EB = 0.03, bodyShape = rrect(PW - 2 * EB, PH - 2 * EB, R - EB);
const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: PD - 2 * EB, bevelEnabled: true, bevelThickness: EB, bevelSize: EB, bevelSegments: 8, curveSegments: 40 });
bodyGeo.translate(0, 0, -(PD - 2 * EB) / 2);
const body = new THREE.Mesh(bodyGeo,
  new THREE.MeshPhysicalMaterial({ color: 0x2c3138, metalness: 0.9, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 1.2 }));
phone.add(body);
const uvFit = (g, w, h) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[2 * i] = p.getX(i) / w + 0.5; uv[2 * i + 1] = p.getY(i) / h + 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
// black glass front (the bezel is the glass round the screen)
const GW = PW - 0.012, GH = PH - 0.012;
const GR = R - 0.006, SI = 0.017;
const glass = new THREE.Mesh(new THREE.ShapeGeometry(rrect(GW, GH, GR), 32),
  new THREE.MeshPhysicalMaterial({ color: 0x050607, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }));
glass.position.z = PD / 2 + 0.0008; phone.add(glass);
// the screen: the app recording
const SW = GW - 2 * SI, SH = GH - 2 * SI;   // the same bezel all round; the screen's corners concentric with the glass
const tex = new THREE.Texture(); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const screen = new THREE.Mesh(uvFit(new THREE.ShapeGeometry(rrect(SW, SH, GR - SI), 32), SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
screen.position.z = PD / 2 + 0.0016; phone.add(screen);
// a reflective sheet of glass over the screen: environment reflections only (the screen shows through)
const cover = new THREE.Mesh(new THREE.ShapeGeometry(rrect(GW, GH, GR), 32),
  new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.12, envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false }));
cover.position.z = PD / 2 + 0.0024; phone.add(cover);
// a soft sweep of light across the glass, moving as the phone turns
const sheenTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0.0, 'rgba(255,255,255,0)'); gr.addColorStop(0.44, 'rgba(255,255,255,0)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.56, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })();
const sheen = new THREE.Mesh(uvFit(new THREE.ShapeGeometry(rrect(GW, GH, GR), 32), GW, GH),
  new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
sheen.position.z = PD / 2 + 0.003; phone.add(sheen);
// the camera island at the top of the screen
const island = new THREE.Mesh(new THREE.ShapeGeometry(rrect(0.19, 0.056, 0.028), 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
island.position.set(0, SH / 2 - 0.05, PD / 2 + 0.0026); phone.add(island);
// side buttons
const btnMat = new THREE.MeshPhysicalMaterial({ color: 0x2c3138, metalness: 0.95, roughness: 0.3 });
for (const [x, y, h] of [[PW / 2 + 0.004, 0.22, 0.16], [-PW / 2 - 0.004, 0.33, 0.06], [-PW / 2 - 0.004, 0.2, 0.11], [-PW / 2 - 0.004, 0.06, 0.11]]) {
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.012, h, 0.03, 4, 0.005), btnMat); b.position.set(x, y, 0); phone.add(b);
}
// light: a warm key from the upper left, a cool rim from behind right
const key = new THREE.DirectionalLight(0xfff1e0, 2.2); key.position.set(-2.5, 3, 4); scene.add(key);
const rim = new THREE.DirectionalLight(0x9fd8ff, 1.6); rim.position.set(3, 1, -3); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x0b1a2c, 0.5));
// a soft shadow under the floating phone
const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.34), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2 + 0.25; shadow.position.set(0, -0.92, 0.05); scene.add(shadow);

const load = (img, src) => new Promise((ok) => { img.onload = ok; img.src = src; });
const ease = (k) => k * k * (3 - 2 * k);
const shotImg = new Image();
window.frame = async ({ k, screenSrc, bgSrc, t0, t1, zoom }) => {
  await Promise.all([load(shotImg, screenSrc), load(document.getElementById('bg'), bgSrc)]);
  tex.image = shotImg; tex.needsUpdate = true;
  const e = ease(k), yaw = t0 + (t1 - t0) * e;
  phone.rotation.set(-0.06 + 0.04 * Math.sin(k * Math.PI), yaw, 0.02 * Math.sin(k * Math.PI * 0.8));
  phone.position.y = 0.03 + 0.018 * Math.sin(k * Math.PI * 1.3);
  sheenTex.offset.set(-0.45 + 0.9 * e, 0.3 - 0.6 * e);
  shadow.scale.x = 0.9 + 0.15 * Math.cos(yaw);
  // the move in at the end: the phone turns to face us and the camera comes close, so its screen fills the frame
  const z = zoom * zoom * (3 - 2 * zoom);
  if (z > 0) { phone.rotation.y *= 1 - z; phone.rotation.x *= 1 - z; phone.rotation.z *= 1 - z; phone.position.y *= 1 - z; }
  const CZ = ${+opt('--cam-z', '5.3')}, LY = ${+opt('--look-y', '0')};
  camera.position.set(0, LY * (1 - z), CZ - (CZ - 2.75) * z); camera.lookAt(0, LY * (1 - z), 0);
  renderer.render(scene, camera);
  return true;
};
window.ready = true;
</script></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.route('http://phone.local/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html', body: PAGE });
    if (FILES[u.pathname]) return r.fulfill({ status: 200, contentType: 'text/javascript', body: readFileSync(FILES[u.pathname]) });
    const m = u.pathname.match(/^\/(s|b)\/(.+)$/);
    if (m) { const [pi, nm] = m[1] === 's' ? decodeURIComponent(m[2]).split('/') : [null, decodeURIComponent(m[2])], f = join(m[1] === 's' ? PIECES[+pi].d : BG, nm); if (existsSync(f)) return r.fulfill({ status: 200, contentType: f.endsWith('.png') ? 'image/png' : 'image/jpeg', body: readFileSync(f) }); }
    return r.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://phone.local/');
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'fps.txt'), String(FPS));
  const t = Date.now();
  for (let f = 0; f < FRAMES; f++) {
    await page.evaluate((a) => window.frame(a), { k: f / (FRAMES - 1), screenSrc: (() => { const q = screenAt(f); return `/s/${q.i}%2F${q.name}`; })(), zoom: ZOOM ? Math.max(0, (f / FPS - (SECS - ZOOM)) / ZOOM) : 0, bgSrc: `/b/${pick(bFrames, bRate, bFrom, f)}`, t0: T0, t1: T1 });
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 93 }));
    if (f % 60 === 0) console.log(`phone3d: frame ${f}/${FRAMES} (${Math.round((Date.now() - t) / 1000)} s)`);
  }
  console.log(`phone3d: ${FRAMES} frames in ${OUT}`);
} finally { await browser.close(); }
