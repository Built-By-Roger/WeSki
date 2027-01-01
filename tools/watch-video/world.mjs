// What surrounds the two apps in the video: the group server on this machine, the made-up friends' "phones", and where
// everyone is on the real map of Jay Peak. Used by story.mjs (on the Mac runner) and tried out on any computer.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Geo } from '../../src/geo.js';
import { Router } from '../../src/routing.js';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dir = new URL('../../public/data/jay-peak/', import.meta.url), raw = readFileSync(new URL('terrain.bin', dir));
export const resort = JSON.parse(readFileSync(new URL('resort.json', dir)));
export const geo = new Geo(resort, new Uint16Array(raw.buffer, raw.byteOffset, raw.length / 2));
export const router = new Router(resort, geo);

const pairs = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
export const run = (name, n = 0) => pairs(resort.trails.filter((t) => t.name === name && !t.hide).sort((a, b) => b.len - a.len)[n].pts);
export const lift = (name) => pairs(resort.lifts.find((l) => l.name === name).pts);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const length = (pts) => pts.slice(1).reduce((n, p, i) => n + dist(p, pts[i]), 0);
/** The point d metres along a line, and the heading there in degrees. */
export function along(pts, d) {
  let left = Math.max(0, d);
  for (let i = 1; i < pts.length; i++) {
    const L = dist(pts[i], pts[i - 1]);
    if (left <= L || i === pts.length - 1) {
      const f = L ? Math.min(1, left / L) : 0, [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, hdg: (Math.atan2(x1 - x0, y1 - y0) * 180) / Math.PI };
    }
    left -= L;
  }
}
/** A line without points closer than `gap` metres. */
export const thin = (pts, gap = 2) => pts.filter((p, i) => i === 0 || dist(p, pts[i - 1]) > gap);
/** Two runs after each other. */
export const chain = (...lines) => thin(lines.flat());
/** The part of a line from `a` to `b` metres. */
export function part(pts, a, b = Infinity) {
  const out = [], len = length(pts), end = Math.min(b, len); let d = 0;
  const at = (m) => { const p = along(pts, m); return [p.x, p.y]; };
  out.push(at(a));
  for (let i = 1; i < pts.length; i++) { d += dist(pts[i], pts[i - 1]); if (d > a && d < end) out.push(pts[i]); }
  out.push(at(end));
  return thin(out, 0.5);
}
export const latLon = ([x, y]) => geo.toLatLon(x, y);

export async function startServer(port = 8787) {
  const tmp = mkdtempSync(join(tmpdir(), 'watch-video-')), files = join(tmp, 'files');
  mkdirSync(files); writeFileSync(join(files, 'index.html'), 'group server');
  const live = JSON.parse(readFileSync('wrangler.assets.jsonc', 'utf8').replace(/(^|\s)\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));
  const { compatibility_date, durable_objects, migrations, assets } = live;
  writeFileSync(join(tmp, 'wrangler.json'), JSON.stringify({ name: 'watch-video', main: resolve('tools/watch-video/server.js'), compatibility_date, durable_objects, migrations,
    assets: { ...assets, directory: process.env.ASSETS ? resolve(process.env.ASSETS) : files }, vars: { PAYWALL: 'off' } }));
  const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_CF_FETCH_ENABLED: 'false', WRANGLER_LOG_PATH: join(tmp, 'logs'), CI: 'true' };
  for (const k of Object.keys(env)) if (/^(CLOUDFLARE_(API|ACCOUNT|EMAIL)|CF_)/.test(k)) delete env[k];
  const log = openSync(process.env.SERVER_LOG || join(tmp, 'server.log'), 'w');
  const child = spawn('npx', ['wrangler', 'dev', '--config', join(tmp, 'wrangler.json'), '--local', '--ip', '127.0.0.1', '--port', String(port), '--persist-to', join(tmp, 'state')], { stdio: ['ignore', log, log], detached: true, env });
  const stop = () => { try { process.kill(-child.pid); } catch { /* gone */ } };
  process.on('exit', stop);
  for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/api/config`, { signal: AbortSignal.timeout(4000) })).ok) return { stop, origin: `http://127.0.0.1:${port}` }; } catch { /* not up */ } await wait(500); }
  throw new Error('the group server did not start');
}
export async function newGroup(origin) {
  const r = await fetch(`${origin}/api/groups`, { method: 'POST' });
  if (!r.ok) throw new Error(`no group: ${r.status} ${await r.text()}`);
  return (await r.json()).code;
}

export const CAST = {
  anna: { id: 'demo-anna-1', name: 'Anna', avatar: 'girl-ski', color: '#e8590c' },
  ben: { id: 'demo-ben-01', name: 'Ben', avatar: 'boy-ski', color: '#1c7ed6' },
  cleo: { id: 'demo-cleo-1', name: 'Cleo', avatar: 'girl-board', color: '#2fb6a6' },
  dan: { id: 'demo-dan-01', name: 'Dan', avatar: 'boy-board', color: '#f2b705' },
};
/** One made-up friend's "phone": joins the group and sends positions the way the app does (src/group.js). */
export class Friend {
  constructor(origin, who) { this.origin = origin; this.p = who; }
  async join(code) {
    const ws = this.ws = new WebSocket(`${this.origin.replace(/^http/, 'ws')}/api/groups/${code}/ws`);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error(`${this.p.name} could not join`)); });
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t === 'state' || m.members) this.state = m; };
    this.send({ t: 'hello', ...this.p, resort: 'jay-peak' });
    this.send({ t: 'share', on: true });
    return this;
  }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  /** Goes along `pts` at `speed` m/s from `from` metres on; 0 stands there. Sends where it is every 4 seconds. */
  go(pts, { from = 0, speed = 0, lift = false } = {}) {
    clearInterval(this.timer);
    const t0 = Date.now(), len = length(pts);
    const say = () => {
      const d = from + (speed * (Date.now() - t0)) / 1000, moving = speed > 0 && d < len, p = along(pts, Math.min(d, len - 0.1)), [lat, lon] = latLon([p.x, p.y]);
      this.send({ t: 'pos', lat, lon, acc: 5, spd: moving ? speed : 0, hdg: p.hdg, st: !moving ? 'idle' : lift ? 'lift' : 'ski' });
    };
    say(); this.timer = setInterval(say, 4000);
    return this;
  }
  close() { clearInterval(this.timer); this.ws?.close(); }
}
