// The two simulators on the Mac runner: pair, start, install, touch (uitest/Agent.swift), move (simulated GPS) and film.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { length, latLon, part, wait } from './world.mjs';

export const PHONE_APP = 'app.builtbyroger.skiwithme', WATCH_APP = `${PHONE_APP}.watchkitapp`;
export const simctl = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 240000, killSignal: 'SIGKILL' });
const quiet = (...a) => { try { return simctl(...a); } catch (e) { console.log(`simctl ${a.join(' ')}: ${String(e.stderr || e.message).slice(0, 300)}`); return ''; } };
const LINK = '/tmp/watch-video';
export const t0 = Date.now();
export const say = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}] ${s}`);

/** Starts a simulator and waits until it is ready. */
async function up(who, udid, ms) {
  say(`starting the ${who}`);
  const child = spawn('xcrun', ['simctl', 'bootstatus', udid, '-b'], { stdio: 'inherit' });
  const code = await Promise.race([new Promise((ok) => { child.on('exit', ok); }), wait(ms).then(() => 'late')]);
  if (code === 'late') { child.kill('SIGKILL'); throw new Error(`the ${who} did not start in ${ms / 1000} s`); }
  say(`${who} is up (${code})`);
}

export async function devices() {
  const all = JSON.parse(simctl('list', '-j'));
  const newest = (platform) => all.runtimes.filter((r) => r.platform === platform && r.isAvailable).sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }))[0];
  const ios = newest('iOS'), watchos = newest('watchOS');
  const kind = (rt, ...want) => { for (const w of want) { const t = rt.supportedDeviceTypes.find((d) => w.test(d.name)); if (t) return t; } throw new Error(`no device on ${rt.name}: ${rt.supportedDeviceTypes.map((d) => d.name)}`); };
  const p = kind(ios, /^iPhone 17$/, /^iPhone 16$/, /^iPhone/), w = kind(watchos, /Series 11 \(46mm\)/, /Series 10 \(46mm\)/, /Series/);
  const phone = simctl('create', 'Video phone', p.identifier, ios.identifier).trim(), watch = simctl('create', 'Video watch', w.identifier, watchos.identifier).trim();
  say(`${p.name} on ${ios.name}, ${w.name} on ${watchos.name}`);
  say(`paired: ${simctl('pair', watch, phone).trim()}`);
  // one after the other: starting the watch while its phone is still starting never came back
  await up('phone', phone, 480000);
  for (let go = 1; ; go++) {
    try { await up('watch', watch, 300000); break; } catch (e) {
      if (go === 2) throw e;
      say(e.message); quiet('list', 'devices', 'booted'); quiet('shutdown', watch);
    }
  }
  say(simctl('list', 'pairs').split('\n').filter((l) => /, connected/.test(l)).join() || 'the pair is not connected');
  return { phone, watch };
}

/** Waits until the Mac has caught up with everything a fresh simulator does after its start. */
export async function settle(most = 300) {
  const load = () => execFileSync('sysctl', ['-n', 'vm.loadavg'], { encoding: 'utf8' }).trim();
  for (const end = Date.now() + most * 1000; Date.now() < end;) { const l = load(); if (Number(l.split(' ')[1]) < 4) break; await wait(5000); }
  say(`load ${load()}, ${execFileSync('sysctl', ['-n', 'vm.swapusage'], { encoding: 'utf8' }).trim()}; busiest: ${execFileSync('ps', ['-Aro', 'pcpu,comm'], { encoding: 'utf8' }).split('\n').slice(1, 7).map((x) => x.trim().replace(/ .*\//, ' ')).join(', ')}`);
}

export function install({ phone, watch }, built) {
  // The turning globe of the start screen is too much for the runner while filming. The app has its own way past it
  // (?skip=<mountain>, boot() in src/main.js): the film's copy of the app starts with that.
  const pub = join(built, 'App.app/public'), page = join(pub, 'index.html'), html = readFileSync(page, 'utf8');
  if (!html.includes('straight.js')) {
    writeFileSync(join(pub, 'straight.js'), "history.replaceState(null, '', location.pathname + '?skip=jay-peak');\n"
      // the questions a phone asks once ever, answered before the film: 13 or over, and no to map help
      + "for (const [k, v] of [['ageGate', '\"ok\"'], ['minor', '{\"minor\":false,\"at\":1}'], ['contribAsked', '1']]) localStorage.setItem('weski:' + k, v);\n");
    writeFileSync(page, html.replace(/<head>/i, '<head><script src="/straight.js"></script>'));
  }
  simctl('install', phone, join(built, 'App.app')); say('phone app installed');
  simctl('install', watch, join(built, 'SkiWithMeWatch.app')); say('watch app installed');
  for (const what of ['location-always', 'location', 'motion']) quiet('privacy', phone, 'grant', what, PHONE_APP);
  quiet('status_bar', phone, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--cellularBars', '4', '--wifiBars', '3');
}

/** The finger on one device. Each call is one real touch; the answer says where and when it was. */
export class Hand {
  constructor(who, udid, built, out) {
    this.who = who; this.n = 0; this.dir = join(LINK, who); this.log = [];
    rmSync(this.dir, { recursive: true, force: true }); mkdirSync(this.dir, { recursive: true });
    this.start = (go) => {
      const scheme = who === 'phone' ? 'PhoneAgent' : 'WatchAgent', log = openSync(join(out, `${who}-agent-${go}.log`), 'w');
      this.gone = false;
      const child = this.child = spawn('xcodebuild', ['-project', 'tools/watch-video/uitest/Agents.xcodeproj', '-scheme', scheme, '-destination', `platform=${who === 'phone' ? 'iOS' : 'watchOS'} Simulator,id=${udid}`, '-destination-timeout', '240', '-derivedDataPath', join(built, 'agents'), '-resultBundlePath', join(out, `${who}-${go}.xcresult`), 'test-without-building'], { stdio: ['ignore', log, log] });
      child.on('exit', (c) => { if (this.child === child) this.gone = true; say(`${who} agent ended (${c})`); });
    };
  }
  /** Starts it and waits; a busy Mac does not always find the simulator the first time. */
  async ready(ms = 360000) {
    for (let go = 1; go <= 3; go++) {
      this.start(go);
      const end = Date.now() + ms;
      while (!this.gone && Date.now() < end) { if (existsSync(join(this.dir, 'ready'))) { say(`${this.who} agent ready`); return; } await wait(200); }
      if (!this.gone) { this.child.kill('SIGKILL'); this.gone = true; }
      await settle(60);
    }
    throw new Error(`the ${this.who} agent did not start`);
  }
  async do(op, args = {}, ms = 60000) {
    const n = ++this.n, file = join(this.dir, `${n}.cmd`), done = join(this.dir, `${n}.done`), end = Date.now() + ms;
    writeFileSync(`${file}.tmp`, JSON.stringify({ op, ...args })); renameSync(`${file}.tmp`, file);
    while (!existsSync(done)) { if (this.gone || Date.now() > end) throw new Error(`${this.who} ${op} ${JSON.stringify(args)}: no answer`); await wait(20); }
    const r = JSON.parse(readFileSync(done, 'utf8'));
    if (op !== 'dump') say(`${this.who} ${op} ${JSON.stringify(args)} -> ${JSON.stringify(r)}`);
    if (r.t0) this.log.push({ who: this.who, ...r });
    return r;
  }
  async must(op, args, ms) { const r = await this.do(op, args, ms); if (!r.ok) throw new Error(`${this.who} ${op} ${JSON.stringify(args)}: ${r.why}`); return r; }
  tap(text, more = {}) { return this.must('tap', { text, ...more }); }
  tapAt(x, y) { return this.must('tap', { x, y }); }
}

/** Simulated GPS on the phone, along map lines. */
export class Gps {
  constructor(udid) { this.udid = udid; }
  stand([x, y]) { this.stop(); this.at = [x, y]; const [lat, lon] = latLon([x, y]); simctl('location', this.udid, 'set', `${lat.toFixed(7)},${lon.toFixed(7)}`); }
  /** Standing still: a few metres to and fro, as the phone hears nothing from a position that never changes. */
  idle() {
    clearInterval(this.still);
    let n = 0;
    const move = () => { const [lat, lon] = latLon([this.at[0] + (n++ % 2 ? 3 : 0), this.at[1]]); spawn('xcrun', ['simctl', 'location', this.udid, 'set', `${lat.toFixed(7)},${lon.toFixed(7)}`]); };
    move(); this.still = setInterval(move, 15000);
  }
  stop() { clearInterval(this.still); if (this.child && this.child.exitCode == null) this.child.kill('SIGINT'); this.child = null; }
  /** Follow `pts` at `speed` m/s; resolves when the end is reached (the caller may also just wait less). */
  async follow(pts, speed) {
    this.stop();
    const at = pts.map((p) => latLon(p).map((v) => v.toFixed(7)).join(','));
    say(`gps: ${Math.round(length(pts))} m at ${speed} m/s`);
    this.child = spawn('xcrun', ['simctl', 'location', this.udid, 'start', `--speed=${speed}`, '--interval=1', ...at], { stdio: 'inherit' });
    this.at = pts.at(-1);
    await wait((length(pts) / speed) * 1000);
  }
  /** Ski down `pts`: speeds up, slows at the end, and comes to a stop. */
  async ski(pts, speed) {
    const len = length(pts);
    await this.follow(part(pts, 0, 20), 4);
    await this.follow(part(pts, 20, len - 45), speed);
    await this.follow(part(pts, len - 45, len - 12), 5);
    await this.follow(part(pts, len - 12, len - 5), 2);
    await this.follow(part(pts, len - 5), 0.7);
  }
}

const cameras = [];
/** Films both screens from now on. stop() gives each film's start time, for laying them side by side in step. */
export async function film({ phone, watch }, out) {
  const one = async (who, udid) => {
    const file = join(out, `${who}.mov`), child = spawn('xcrun', ['simctl', 'io', udid, 'recordVideo', '--codec=h264', '--force', file], { stdio: ['ignore', 'pipe', 'pipe'] });
    cameras.push(child);
    let text = '';
    const start = await new Promise((ok, no) => {
      const hear = (d) => { text += d; if (/Recording started/.test(text)) ok(Date.now()); };
      child.stdout.on('data', hear); child.stderr.on('data', hear);
      child.on('exit', () => no(new Error(`${who} film: ${text}`))); setTimeout(() => no(new Error(`${who} film did not start: ${text}`)), 240000).unref();
    });
    say(`filming the ${who}`);
    return { who, start, stop: () => new Promise((ok) => { child.removeAllListeners('exit'); child.on('exit', ok); child.kill('SIGINT'); setTimeout(ok, 120000).unref(); }) };
  };
  const both = await Promise.all([one('phone', phone), one('watch', watch)]);
  return { starts: Object.fromEntries(both.map((b) => [b.who, b.start])), async stop() { const end = Date.now(); await Promise.all(both.map((b) => b.stop())); return end; } };
}

export const shot = (udid, file) => quiet('io', udid, 'screenshot', file);
/** The folder the two apps share in the simulator (SimulatorLink in both apps). */
export const NOTES = '/tmp/skiwithme-link';
export function freshLink() { rmSync(NOTES, { recursive: true, force: true }); mkdirSync(NOTES, { recursive: true }); }
/** Carry messages through the folder from now on, where WatchConnectivity does not between simulators. */
/** Only the watch's button presses: in the simulator its system says "Companion app is not installed". */
export function bridgePresses() { writeFileSync(join(NOTES, 'presses'), ''); say('presses on the watch go through the folder'); }
export function bridge() { writeFileSync(join(NOTES, 'on'), ''); say('messages go through the folder from now on'); }
export function keepNotes(out) { for (const w of ['phone', 'watch']) if (existsSync(join(NOTES, `notes-${w}.txt`))) writeFileSync(join(out, `notes-${w}.txt`), readFileSync(join(NOTES, `notes-${w}.txt`))); }
/** Nothing may hold the Mac for long: ends everything after `mins` minutes. */
export function deadline(mins) { setTimeout(async () => { say(`out of time after ${mins} minutes`); for (const c of cameras) c.kill('SIGINT'); await wait(60000); process.exit(3); }, mins * 60000).unref(); }
