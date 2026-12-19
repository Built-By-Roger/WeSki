// The store video re-cut for TikTok, Reels and YouTube: the scenes video_compose.mjs made (its pictures in
// design/store/.video/_app-preview and _youtube), then the social videos' end card (tools/marketing/social.mjs: logo,
// "Free on the App Store and Google Play" with the stores' badges, "Link in bio"), 3 s.
//   social-9x16.mp4   1080 x 1920: the 886-wide app preview in the middle, the sides filled with its own picture, blurred
//   social-16x9.mp4   1920 x 1080: the YouTube version's scenes, the end card laid out across
// Not for the App Store itself: Apple does not allow other platforms (Google Play) in an app preview, so the store keeps
// app-preview.mp4 with its own logo card.
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/video_social.mjs design/store/music.m4a [out folder]
/* global document */
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { SCENES, FPS } from './video.mjs';
import { CSS, endCard } from '../marketing/social.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const music = process.argv[2], OUT = path.resolve(process.argv[3] || 'design/store/video');
const RAW = path.resolve('design/store/.video');
const BODY = Object.values(SCENES).reduce((n, s) => n + s.frames, 0), END = 3 * FPS, total = BODY + END;
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const font = 'data:font/woff2;base64,' + readFileSync('public/fonts/bowlby-one.woff2').toString('base64');
const nunito = existsFont('node_modules/@fontsource-variable/nunito-sans/files/nunito-sans-latin-wght-normal.woff2');
function existsFont(f) { try { return 'data:font/woff2;base64,' + readFileSync(f).toString('base64'); } catch { return null; } }
mkdirSync(OUT, { recursive: true });

async function version(land) {
  const src = path.join(RAW, land ? '_youtube' : '_app-preview'), tmp = path.join(RAW, land ? '_social-16x9' : '_social-9x16');
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const VW = land ? 1920 : 1080, VH = land ? 1080 : 1920;
  // the scenes, at the video's size (portrait: the preview in the middle, its own picture blurred at the sides)
  const fill = land ? `scale=${VW}:${VH}` : `split[a][b];[a]scale=${VW}:-2,crop=${VW}:${VH},boxblur=30:2,eq=brightness=-0.12[bg];[bg][b]overlay=(W-w)/2:0`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(src, '%04d.png'), '-frames:v', String(BODY), '-vf', fill, '-q:v', '2', path.join(tmp, '%04d.jpg')]);
  // the end card over the last scene's picture, which blurs as the card comes in
  const last = 'data:image/jpeg;base64,' + readFileSync(path.join(tmp, `${String(BODY).padStart(4, '0')}.jpg`)).toString('base64');
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  const page = await browser.newPage({ viewport: { width: VW / 2, height: VH / 2 }, deviceScaleFactor: 2 });
  const landCss = land ? `
    #mk .endc .in { flex-direction: row; gap: 44px; margin-top: -20px; }
    #mk .endc .txt { display: flex; flex-direction: column; align-items: flex-start; }
    #mk .endc img.logo { width: 210px; height: 210px; }
    #mk .endc h2 { margin-top: 0; font-size: 62px; } #mk .endc .free { margin-top: 26px; } #mk .endc .bio { margin-top: 22px; }
    #mk .endc .fine { bottom: 18px; }` : '';
  let card = endCard();
  if (land) card = card.replace(/(<img class="logo"[^>]*>)([\s\S]*?)(<\/div><div class="fine">)/, '$1<div class="txt">$2</div>$3');
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: "Bowlby One"; src: url(${font}); }
    ${nunito ? `@font-face { font-family: "Nunito Sans Variable"; src: url(${nunito}); font-weight: 200 1000; }` : ''}
    html, body { margin: 0; width: ${VW / 2}px; height: ${VH / 2}px; overflow: hidden; background: #010c1b; }
    #bg { position: absolute; inset: 0; width: 100%; height: 100%; }
    ${CSS.replace(/^\s*body > :not\(#app\).*$/m, '').replace(/^\s*#map \.map-overlay.*$/m, '')}${landCss}
  </style><img id="bg" src="${last}"><div id="mk">${card}</div>`);
  await page.evaluate(() => document.fonts.ready);
  for (let e = 0; e < END; e++) {
    await page.evaluate(([end, ei, es]) => {
      document.getElementById('mk-end').style.opacity = String(end);
      const I = document.getElementById('mk-endin'); I.style.opacity = String(ei); I.style.transform = `translateY(${(1 - ei) * 22}px) scale(${0.95 + 0.05 * es})`;
      document.getElementById('bg').style.filter = `blur(${(end * 14).toFixed(2)}px) saturate(${1 - 0.3 * end})`;
    }, [ease((e + 1) / 10), ease((e - 4) / 12), ease((e - 4) / 24)]);
    await page.screenshot({ path: path.join(tmp, `${String(BODY + 1 + e).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
  }
  await browser.close();
  // the music: its own level, faded out over the last second
  const len = (total / FPS).toFixed(3);
  const meas = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', music, '-af', 'loudnorm=I=-16:TP=-1.5:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = JSON.parse(/\{[^{}]*"input_i"[^{}]*\}/.exec(meas.stderr)[0]);
  const gain = Math.min(-16 - Number(m.input_i), -1.5 - Number(m.input_tp)).toFixed(2);
  const out = path.join(OUT, land ? 'social-16x9.mp4' : 'social-9x16.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-start_number', '1', '-i', path.join(tmp, '%04d.jpg'), '-i', music,
    '-filter_complex', `[1:a]apad,atrim=0:${len},afade=t=out:st=${(total / FPS - 1).toFixed(3)}:d=1,volume=${gain}dB,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '15',
    '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', '-t', len, out], { stdio: 'inherit' });
  rmSync(tmp, { recursive: true, force: true });
  console.log('saved', out, len, 's');
}

await version(false);
await version(true);
