// The finished store video from the frames tools/store/video.mjs took: scenes joined with short cross-fades (a hard
// cut on the music's drop), captions held long enough to read, a status bar, a ring where a finger taps, a logo end card
// on the music's last bar, and the owner's music (design/store/music.m4a, made for this 29.8 s cut). Two versions:
//   design/store/video/app-preview.mp4   886 x 1920, the App Store's app preview (the app fills the screen; captions
//                                         are overlays, as Apple's rule 2.3.4 allows)
//   design/store/video/youtube.mp4        1920 x 1080, for the YouTube link on Google Play: the same screen beside the caption
//
//   node tools/store/video_compose.mjs design/store/music.m4a [portrait|landscape]
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { SCENES, FPS, W, H, SCALE, END_FRAMES } from './video.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const RAW = path.resolve('design/store/.video'), OUT = path.resolve('design/store/video');
const music = process.argv[2], only = process.argv[3];
const XF = 9;           // frames of cross-fade between scenes
const icon = 'data:image/png;base64,' + readFileSync('public/icons/icon-512.png').toString('base64');
const font = 'data:font/woff2;base64,' + readFileSync('public/fonts/bowlby-one.woff2').toString('base64');

// the timeline: which scene and frame each output frame shows
const order = Object.keys(SCENES), starts = {};
let total = 0;
for (const k of order) { starts[k] = total; total += SCENES[k].frames; }
const endAt = total; total += END_FRAMES;     // the logo card after the last scene
const last = order.at(-1);
const meta = Object.fromEntries(order.map((k) => [k, JSON.parse(readFileSync(path.join(RAW, k, 'scene.json'), 'utf8'))]));
const frameFile = (k, f) => 'file://' + path.join(RAW, k, `${String(Math.min(f, meta[k].frames - 1)).padStart(4, '0')}.jpg`);
/** The captions of a scene: [{from, to, caption, sub, pos, shade}] in its own frames. A caption stays until the next
 *  scene has faded in (or, before a hard cut, until the cut). */
function captionsOf(k) {
  const s = SCENES[k], n = s.frames, next = SCENES[order[order.indexOf(k) + 1]];
  const end = next?.cut ? n - 1 : n + XF - 2;
  return (s.caps || []).map((c) => ({ pos: 'top', from: 4, to: end, ...c }));
}
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const statusBar = (time) => `<div class="sb"><span>${time}</span><svg viewBox="0 0 96 22"><g fill="#fff">
  <rect x="0" y="14" width="4" height="7" rx="1"/><rect x="6" y="10" width="4" height="11" rx="1"/><rect x="12" y="6" width="4" height="15" rx="1"/><rect x="18" y="2" width="4" height="19" rx="1"/>
  <path d="M40 8.5a13 13 0 0 1 17 0l-2 2.2a10 10 0 0 0-13 0zM43.5 12.4a8 8 0 0 1 10 0l-2.1 2.3a5 5 0 0 0-5.8 0zM48.5 20l-2.6-2.9a3.6 3.6 0 0 1 5.2 0z"/>
  <rect x="66" y="3" width="25" height="15" rx="4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/><rect x="68.5" y="5.5" width="17" height="10" rx="2"/><rect x="92.5" y="8" width="2.2" height="5" rx="1" opacity=".5"/></g></svg></div>`;

const peaks = (w, h) => {
  const far = `M0 ${h * 0.7} L${w * 0.12} ${h * 0.6} L${w * 0.22} ${h * 0.66} L${w * 0.36} ${h * 0.55} L${w * 0.5} ${h * 0.64} L${w * 0.63} ${h * 0.57} L${w * 0.78} ${h * 0.65} L${w * 0.9} ${h * 0.59} L${w} ${h * 0.64} L${w} ${h} L0 ${h} Z`;
  const near = `M0 ${h * 0.8} L${w * 0.18} ${h * 0.71} L${w * 0.3} ${h * 0.76} L${w * 0.46} ${h * 0.68} L${w * 0.6} ${h * 0.75} L${w * 0.76} ${h * 0.69} L${w * 0.88} ${h * 0.74} L${w} ${h * 0.7} L${w} ${h} L0 ${h} Z`;
  return `<svg class="peaks" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${far}" fill="#0b2a4a"/><path d="${near}" fill="#081d36"/></svg>`;
};

/** The page each output frame is drawn on: the screen (two layers for cross-fades), captions, status bar, tap rings. */
function pageHtml(land) {
  const PW = W * SCALE, PH = H * SCALE;                   // the screen in output pixels (portrait: the whole video)
  const VW = land ? 1920 : PW, VH = land ? 1080 : PH;
  const sh = land ? 1000 : PH, sw = (sh * PW) / PH, k = sh / PH;   // the screen's size and scale in the video
  const sx = land ? 1920 - sw - 190 : 0, sy = land ? 40 : 0;
  const capT = (pos) => (pos === 'top' ? 'top: 118px' : 'bottom: 236px');
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Bowlby; src: url(${font}); }
    html, body { margin: 0; width: ${VW}px; height: ${VH}px; overflow: hidden; background: #010c1b; }
    .bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 30% 40%, #0e3a66 0%, #06223f 40%, #010c1b 80%); }
    .peaks { position: absolute; inset: 0; width: 100%; height: 100%; }
    .screen { position: absolute; left: ${sx}px; top: ${sy}px; width: ${sw}px; height: ${sh}px; overflow: hidden; ${land ? `border-radius: ${sw * 0.11}px; box-shadow: 0 0 0 3px #2b3d52, 0 24px 70px #000c, 0 0 140px #2ee6c51c;` : ''} }
    .screen img { position: absolute; inset: 0; width: 100%; height: 100%; }
    .sb { position: absolute; left: 0; right: 0; top: 0; height: ${62 * SCALE * k}px; display: flex; align-items: center; justify-content: space-between;
      padding: 0 ${sw * 0.085}px 0 ${sw * 0.1}px; box-sizing: border-box; color: #fff; font: 600 ${Math.round(20 * SCALE * k)}px Inter, system-ui, sans-serif; z-index: 3; }
    .sb svg { height: ${16 * SCALE * k}px; }
    .shade { position: absolute; left: 0; right: 0; z-index: 2; pointer-events: none; }
    .shade.top { top: 0; height: 760px; transition: none; background: linear-gradient(#010c1bf2 0%, #010c1be0 38%, #010c1b99 62%, #010c1b00 100%); }
    .shade.bottom { bottom: 0; height: 700px; background: linear-gradient(#010c1b00 0%, #010c1bcc 40%, #010c1bf0 70%, #010c1bf5 100%); }
    .cap { position: absolute; left: 56px; right: 56px; text-align: center; z-index: 4; }
    .cap h1 { margin: 0; text-wrap: balance; font: 64px/1.1 Bowlby, sans-serif; color: #fff; text-shadow: 0 4px 0 #0b3c5d, 0 6px 30px #000a; }
    .cap h1 b, .lcap h1 b { color: #2ee6c5; font-weight: 400; }
    .cap p { margin: 14px 0 0; font: 500 34px/1.3 Inter, system-ui, sans-serif; color: #d3e2f1; text-shadow: 0 2px 12px #000c; }
    .lcap { position: absolute; left: 150px; width: ${1920 - sw - 190 - 150 - 90}px; top: 50%; z-index: 4; }
    .lcap h1 { margin: 0; text-wrap: balance; font: 96px/1.06 Bowlby, sans-serif; color: #fff; text-shadow: 0 5px 0 #0b3c5d; }
    .lcap p { margin: 26px 0 0; font: 500 40px/1.3 Inter, system-ui, sans-serif; color: #b9cde3; }
    .brand { position: absolute; left: 150px; bottom: 70px; font: 34px Bowlby, sans-serif; color: #ffffffd0; letter-spacing: .01em; z-index: 4; }
    .ring { position: absolute; border-radius: 50%; z-index: 5; transform: translate(-50%, -50%); box-sizing: border-box; }
    .endc { position: absolute; inset: 0; z-index: 8; opacity: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: radial-gradient(ellipse at 50% 38%, #0e3a66 0%, #06223f 42%, #010c1b 82%); overflow: hidden; }
    .endc .in { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; margin-top: ${land ? -60 : -260}px; }
    .endc img { width: ${land ? 300 : 420}px; height: ${land ? 300 : 420}px; border-radius: 22%; box-shadow: 0 0 0 3px #ffffff1c, 0 30px 80px #000b, 0 0 160px #2ee6c533; }
    .endc h1 { margin: ${land ? 40 : 60}px 0 0; font: ${land ? 120 : 108}px/1 Bowlby, sans-serif; color: #f6fbff; text-shadow: 0 6px 0 #0b3c5d, 0 10px 40px #000a; }
    .endc p { display: flex; align-items: center; gap: 26px; margin: ${land ? 26 : 34}px 0 0; white-space: nowrap; font: 800 ${land ? 38 : 30}px Inter, system-ui, sans-serif;
      letter-spacing: ${land ? 9 : 5}px; text-transform: uppercase; color: #c8f6ee; }
    .endc p::before, .endc p::after { content: ''; width: ${land ? 70 : 44}px; height: 4px; border-radius: 4px; background: linear-gradient(90deg, transparent, #3ee6c4); }
    .endc p::after { transform: scaleX(-1); }
  </style>
  ${land ? `<div class="bg"></div>${peaks(VW, VH)}` : ''}
  <div class="screen"><img id="a"><img id="b"><div id="sb"></div>${land ? '' : '<div class="shade top" id="st"></div><div class="shade bottom" id="sbm"></div>'}<div id="rings"></div></div>
  <div id="caps"></div>
  ${land ? '<div class="brand" id="brand">SkiWithMe</div>' : ''}
  <div class="endc" id="endc">${peaks(VW, VH)}<div class="in" id="endin"><img src="${icon}"><h1>SkiWithMe</h1><p>Your mountain. Your crew.</p></div></div>
  <script>window.CAPT = ${JSON.stringify({ land, top: capT('top'), bottom: capT('bottom'), k, sx, sy })};</script>`;
}

async function render(land) {
  const name = land ? 'youtube' : 'app-preview', dir = path.join(RAW, '_' + name);
  // MUSIC_ONLY=1: keep the pictures already made for this version and only put the (new) music on them
  const reuse = process.env.MUSIC_ONLY && existsSync(path.join(dir, `${String(total - 1).padStart(4, '0')}.png`));
  if (!reuse) {
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
    const page = await browser.newPage({ viewport: land ? { width: 1920, height: 1080 } : { width: W * SCALE, height: H * SCALE }, deviceScaleFactor: 1 });
    writeFileSync(path.join(RAW, 'compose.html'), pageHtml(land));
    await page.goto('file://' + path.join(RAW, 'compose.html'));
    await page.evaluate(() => document.fonts.ready);
    for (let g = 0; g < total; g++) {
      const ending = g >= endAt;     // the end card fades in over the last scene's last picture
      // under the end card the last scene plays on, then holds one frame short of its last: by the last frame taken the
      // skier has moved fast for 3 s and the app's motion lock covers the screen (it flashed in under the logo)
      const k = ending ? last : order.findLast((s) => starts[s] <= g), f = ending ? Math.min(g - starts[k], meta[k].frames - 2) : g - starts[k], ki = order.indexOf(k), prev = ki > 0 ? order[ki - 1] : null;
      const fade = prev && !SCENES[k].cut && f < XF ? 1 - ease((f + 1) / (XF + 1)) : 0;      // how much of the previous scene still shows
      const punch = SCENES[k].cut && f < 10 ? 1 + 0.045 * (1 - ease(f / 10)) : 1;          // a small push-in on the hard cut
      const ef = g - endAt, endV = ending ? ease((ef + 1) / 14) : 0, endS = ending ? 0.9 + 0.1 * ease(ef / 26) : 0.9;
      const endT = ending ? (1 - ease((ef - 6) / 20)) * 40 : 40;
      const caps = [];
      const add = (scene, lf, o) => {
        for (const c of captionsOf(scene)) {
          if (lf < c.from || lf > c.to) continue;
          const a = ease((lf - c.from) / 12), b = ease((c.to - lf) / 8), v = Math.min(a, b) * o;
          if (v > 0.001) caps.push({ ...c, v, y: (1 - a) * 26 });
        }
      };
      add(k, f, 1);
      if (fade) add(prev, SCENES[prev].frames + f, 1);
      const taps = [];
      for (const [s, lf] of [[k, f], ...(fade ? [[prev, SCENES[prev].frames + f]] : [])]) {
        for (const t of meta[s].taps) { const d = lf - t.f; if (d >= -3 && d < 16) taps.push({ x: t.x * SCALE, y: t.y * SCALE, d }); }
      }
      const time = (fade > 0.5 ? meta[prev] : meta[k]).time;
      const shade = caps.find((c) => c.pos === 'top' && c.shade)?.shade || 760;
      await page.evaluate(async ({ a, b, fade, caps, taps, time, sb, brand, punch, shade, endV, endS, endT }) => {
        const C = window.CAPT, A = document.getElementById('a'), B = document.getElementById('b');
        const load = (img, src) => (img.getAttribute('src') === src ? null : (img.src = src, img.decode()));
        await Promise.all([load(A, a), b ? load(B, b) : null].filter(Boolean));
        B.style.opacity = b ? fade : 0;
        A.style.transform = punch === 1 ? '' : `scale(${punch})`;
        const E = document.getElementById('endc'); E.style.opacity = endV;
        document.getElementById('endin').style.transform = `translateY(${endT}px) scale(${endS})`;
        if (!C.land) document.getElementById('st').style.height = shade + 'px';
        document.getElementById('sb').innerHTML = sb.replace('TIME', time);
        const top = caps.filter((c) => c.pos === 'top').reduce((m, c) => Math.max(m, c.v), 0), bot = caps.filter((c) => c.pos === 'bottom').reduce((m, c) => Math.max(m, c.v), 0);
        if (!C.land) { document.getElementById('st').style.opacity = top; document.getElementById('sbm').style.opacity = bot; }
        const h = (s) => s.replace(/\*([^*]+)\*/g, '<b>$1</b>');
        document.getElementById('caps').innerHTML = caps.map((c) => C.land
          ? `<div class="lcap" style="opacity:${c.v};transform:translateY(calc(-50% + ${c.y}px))"><h1>${h(c.caption)}</h1><p>${c.sub}</p></div>`
          : `<div class="cap" style="${c.pos === 'top' ? C.top : C.bottom};opacity:${c.v};transform:translateY(${c.y}px)"><h1>${h(c.caption)}</h1><p>${c.sub}</p></div>`).join('');
        if (C.land) document.getElementById('brand').style.opacity = brand * (1 - endV);
        document.getElementById('rings').innerHTML = taps.map((t) => {
          const x = t.x * C.k, y = t.y * C.k, s = C.k;
          if (t.d < 0) { const r = 70 * s; return `<i class="ring" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:#ffffff55;border:${3 * s}px solid #fffc;opacity:${(t.d + 4) / 4}"></i>`; }
          const k = t.d / 16, r = (70 + 90 * k) * s;
          return `<i class="ring" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;border:${5 * s}px solid #fff;opacity:${0.85 * (1 - k)}"></i>`
            + (t.d < 6 ? `<i class="ring" style="left:${x}px;top:${y}px;width:${62 * s}px;height:${62 * s}px;background:#ffffff66;opacity:${1 - t.d / 6}"></i>` : '');
        }).join('');
      }, { a: frameFile(k, f), b: fade ? frameFile(prev, SCENES[prev].frames + f) : null, fade, caps, taps, time, sb: statusBar('TIME'), brand: 1, punch, shade, endV, endS, endT });
      await page.screenshot({ path: path.join(dir, `${String(g).padStart(4, '0')}.png`) });
      if (g % 100 === 0) console.log(name, g, '/', total);
    }
    await browser.close();
  }
  mkdirSync(OUT, { recursive: true });
  const out = path.join(OUT, name + '.mp4'), len = (total / FPS).toFixed(3);
  // one fixed volume for the whole track (to -16 LUFS, peaks under -1.5 dB): ffmpeg's loudnorm in its one-pass mode
  // turns the volume up and down as the music plays, which is heard as the music swelling and dipping
  const meas = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', music, '-af', 'loudnorm=I=-16:TP=-1.5:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = JSON.parse(/\{[^{}]*"input_i"[^{}]*\}/.exec(meas.stderr)[0]);
  const gain = Math.min(-16 - Number(m.input_i), -1.5 - Number(m.input_tp)).toFixed(2);
  // H.264 high profile, 30 fps, AAC 256 kb/s stereo 48 kHz: within both stores' limits; the sound fades in its last 0.3 s
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.png'), '-i', music,
    '-filter_complex', `[1:a]apad,atrim=0:${len},afade=t=out:st=${(total / FPS - 0.3).toFixed(3)}:d=0.3,volume=${gain}dB,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '16',
    '-r', String(FPS), '-c:a', 'aac', '-b:a', '256k', '-ac', '2', '-movflags', '+faststart', '-t', len, out], { stdio: 'inherit' });
  console.log('saved', path.relative('.', out), len, 's');
}

if (!existsSync(music || '')) { console.log('usage: node tools/store/video_compose.mjs design/store/music.m4a [portrait|landscape]'); process.exit(1); }
if (only !== 'landscape') await render(false);
if (only !== 'portrait') await render(true);
