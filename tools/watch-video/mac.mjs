// The two simulators on the Mac runner: pair, start, install, touch (uitest/Agent.swift), move (simulated GPS) and film.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { along, length, latLon, part, wait } from './world.mjs';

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

/** Keeps two helpers of the simulators from eating most of the Mac: the log streamer, which spins until it is started anew,
 *  and the push service, which looks for a network that is not there. Writes down now and then what else is busy. */
export function calm() {
  const sh = (cmd) => { try { return execFileSync('bash', ['-c', cmd], { encoding: 'utf8', timeout: 30000 }); } catch (e) { return String(e.stdout || ''); } };
  say(`listening to logs: ${sh("ps -Ao pid,ppid,command | grep -i 'log stream\\|logarchive' | grep -v grep | cut -c1-160").trim() || 'nobody'}`);
  let n = 0;
  const go = () => {
    sh("for p in $(ps -Ao pid,pcpu,comm | awk '$3 ~ /diagnosticd$/ && $2 > 8 {print $1}'); do sudo kill -9 $p; done; sudo pkill -STOP -x apsd");
    if (n++ % 10 === 0) say(`busy: ${sh("top -l 2 -n 9 -s 1 -o cpu -stats command,cpu,mem | tail -10; top -l 1 -n 0 | grep -E 'CPU usage|PhysMem'").split('\n').slice(1).map((x) => x.trim().replace(/ +/g, ' ')).join(' | ')}`);
  };
  go(); setInterval(go, 30000).unref();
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

/** Simulated GPS on the phone, along map lines: the phone's finger sets a position every second (speed and course too), as
 *  starting a program on the Mac for each one is too slow. */
export class Gps {
  constructor(udid) { this.udid = udid; }
  /** Before the finger is there. */
  stand([x, y]) { this.at = [x, y]; const [lat, lon] = latLon([x, y]); simctl('location', this.udid, 'set', `${lat.toFixed(7)},${lon.toFixed(7)}`); }
  send(way) { return this.hand.must('gps', { way: way.map(([t, p, v, h]) => [t, ...latLon(p).map((n) => +n.toFixed(7)), v, ((h % 360) + 360) % 360]) }); }
  /** Standing still: a few metres to and fro, as the app hears nothing from a position that never changes. */
  idle() { return this.send(Array.from({ length: 150 }, (_, i) => [i * 6, [this.at[0] + (i % 2 ? 2.4 : 0), this.at[1]], 0, 0])); }
  /** Goes along `pts` through [metres, m/s] steps one after the other, then stands there. Resolves when it stands. */
  async go(pts, legs) {
    const way = []; let t = 0, d = 0;
    for (const [to, speed] of legs) { while (d < to) { way.push([t, d, speed]); d = Math.min(to, d + speed); t += 1; } }
    const end = along(pts, d); this.at = [end.x, end.y];
    await this.send([...way.map(([s, m, v]) => { const p = along(pts, m); return [s, [p.x, p.y], v, p.hdg]; }),
      ...Array.from({ length: 150 }, (_, i) => [t + i * 6, [end.x + (i % 2 ? 2.4 : 0), end.y], 0, end.hdg])]);
    say(`gps: ${Math.round(d)} m in ${t} s`);
    await wait(t * 1000);
  }
  /** Skis down `pts` from `from` to `to` metres: speeds up, slows at the end, and comes to a stop. */
  ski(pts, speed, from = 0, to = length(pts)) {
    const line = part(pts, from, to), len = length(line);
    return this.go(line, [[6, 3], [18, 6], [len - 40, speed], [len - 14, 6], [len - 4, 3], [len, 1]]);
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
/** Does the phone's own system say that the real link is there? */
export const realLink = () => { const all = existsSync(join(NOTES, 'notes-phone.txt')) ? readFileSync(join(NOTES, 'notes-phone.txt'), 'utf8').split('\n').filter((l) => l.includes('phone link')) : []; say(`link: ${all.at(-1)}`); return /"installed": true/.test(all.at(-1)) && /"reachable": true/.test(all.at(-1)); };
/** Carry messages through the folder from now on, where WatchConnectivity does not between simulators. */
/** Only the watch's button presses: in the simulator its system says "Companion app is not installed". */
export function bridgePresses() { writeFileSync(join(NOTES, 'presses'), ''); say('presses on the watch go through the folder'); }
export function bridge() { writeFileSync(join(NOTES, 'on'), ''); say('messages go through the folder from now on'); }
export function keepNotes(out) { for (const w of ['phone', 'watch']) if (existsSync(join(NOTES, `notes-${w}.txt`))) writeFileSync(join(out, `notes-${w}.txt`), readFileSync(join(NOTES, `notes-${w}.txt`))); }
/** Nothing may hold the Mac for long: ends everything after `mins` minutes. */
export function deadline(mins) { setTimeout(async () => { say(`out of time after ${mins} minutes`); for (const c of cameras) c.kill('SIGINT'); await wait(60000); process.exit(3); }, mins * 60000).unref(); }
