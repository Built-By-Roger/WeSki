// A short first try: do the two simulators pair, does the link carry messages both ways, and how smooth are the films?
//   node tools/watch-video/probe.mjs <built folder> <results folder>
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Friend, CAST, lift, newGroup, run, startServer, wait } from './world.mjs';
import { Gps, Hand, devices, film, install, bridge, deadline, freshLink, keepNotes, settle, say, shot, simctl } from './mac.mjs';

const built = resolve(process.argv[2]), out = resolve(process.argv[3]);
mkdirSync(out, { recursive: true });
deadline(52);
const server = await startServer(), code = await newGroup(server.origin);
say(`server up, group ${code}`);
const d = await devices();
await settle(240); install(d, built); await settle(120);
freshLink(); bridge();      // three tries: the real link says the watch app is not installed
say(`inside the phone app: ${readdirSync(join(built, 'App.app')).filter((f) => f === 'Watch')} ${existsSync(join(built, 'App.app/Watch')) ? readdirSync(join(built, 'App.app/Watch')) : 'no watch app'}`);
const gps = new Gps(d.phone);
gps.stand(lift('Jet Triple Chair').at(-1));
const phone = new Hand('phone', d.phone, built, out), watch = new Hand('watch', d.watch, built, out);
let n = 0;
const both = (name) => { n++; for (const w of ['phone', 'watch']) shot(d[w], join(out, `${String(n).padStart(2, '0')}-${name}-${w}.png`)); };
const dump = async (h, name) => { const r = await h.do('dump', {}, 120000); writeFileSync(join(out, `tree-${h.who}-${name}.txt`), r.tree || ''); };
const attempt = async (what, f) => { try { await f(); } catch (e) { say(`FAILED ${what}: ${e.message}`); both(`failed-${what}`); } };
let filming;
try {
  await phone.ready(); await watch.ready(); await settle(90);
  await attempt('launch', async () => { await watch.must('launch', {}, 120000); await phone.must('launch', {}, 120000); });
  await wait(15000); both('launched');
  filming = await film(d, out);      // on a still screen: with the globe turning the camera did not start in a minute
  await attempt('dumps', async () => { await dump(phone, 'start'); await dump(watch, 'start'); });
  await attempt('terms', async () => {
    const box = { text: 'I have read and agree', kind: 'switch', wait: 30 };
    for (const [name, how] of [['square', { dx: -163 }], ['element', { how: 'element' }], ['press', { dx: -163, hold: 0.12 }], ['relaunch', null], ['square again', { dx: -163 }]]) {
      if (how) await phone.do('tap', { ...box, ...how }); else { await phone.do('launch', {}, 120000); await wait(20000); }
      await wait(2000);
      const now = await phone.do('find', box);
      say(`tick by ${name}: value ${now.value}`);
      if (now.value === '1') break;
    }
    both('ticked');
    await phone.tap('I understand and agree');
  });
  await wait(6000); both('start-screen');
  await attempt('search', async () => {
    await phone.tap('Search mountains', { wait: 15 });
    await wait(1500); await phone.must('type', { text: 'Jay Peak' });
    await wait(2000); both('typed'); await dump(phone, 'typed');
    await phone.tap('Vermont, USA');
    await wait(5000); both('picked');
  });
  await attempt('ski here', async () => { await phone.tap('Ski Here', { wait: 20 }); });
  await wait(20000); both('mountain'); await dump(phone, 'mountain'); await dump(watch, 'mountain');
  await attempt('start tracking', async () => { await watch.tap('Start tracking'); });
  await wait(4000); both('tracking');
  const down = run('The Jet');
  const skiing = gps.ski(down, 11);
  await wait(20000); both('skiing');
  await skiing; await wait(5000); both('stopped');
  await attempt('crown', async () => { await watch.must('crown', { delta: -1, v: 0.5 }); await wait(1500); both('crown-out'); await watch.must('crown', { delta: 1, v: 0.5 }); });
  await attempt('slide', async () => { await watch.must('drag', { x: 120, y: 110, x2: 60, y2: 80 }); await wait(1000); both('slid'); });
  await attempt('group', async () => {
    const ben = await new Friend(server.origin, CAST.ben).join(code); ben.go(run('Sweetheart'), { from: 200 });
    await phone.tap('Group', { kind: 'button', exact: true }); await wait(2500); both('group');
    await dump(phone, 'group');
    await phone.tap('CODE', { kind: 'field', n: 0 });
    await wait(1500); await phone.must('type', { text: code });
    await wait(1000); both('code'); await dump(phone, 'code');
    await phone.tap('Join Group', { kind: 'button' });
    await wait(3000); both('age'); await dump(phone, 'age');
  });
  await attempt('year', async () => {
    const box = await phone.must('find', { text: 'Continue', kind: 'button', wait: 5 });
    await phone.tapAt(box.x, box.y - 60);          // the year list lies right above it
    await wait(2500); both('years'); await dump(phone, 'years');
    for (let i = 0; i < 12; i++) {
      const y = await phone.do('find', { text: '1995', exact: true, wait: 1 });
      if (y.ok && y.y > 120 && y.y < 780) { await phone.tapAt(y.x, y.y); break; }
      await phone.do('drag', { x: 200, y: 560, x2: 200, y2: 260, v: 900 }); await wait(600);
    }
    await wait(1500); both('year-chosen');
    await phone.tap('Continue', { kind: 'button' });
    await wait(5000); both('joined'); await dump(phone, 'joined');
    await phone.tap('Map', { kind: 'button', exact: true }); await wait(4000); both('friends-on-map');
  });
  await attempt('watch friends', async () => {
    await watch.tapAt(104, 232); await wait(1500); both('menu'); await dump(watch, 'menu');
    await watch.tap('Friends', { kind: 'button' }); await wait(1500); both('friends');
    await watch.tap('Ben'); await wait(2000); both('ben');
    await watch.tap('Take me there'); await wait(4000); both('going');
    const ask = await phone.do('find', { app: 'com.apple.springboard', text: 'Allow', exact: true, kind: 'button', wait: 8 });
    if (ask.ok) await phone.do('tap', { app: 'com.apple.springboard', text: 'Allow', exact: true, kind: 'button' });
    await wait(4000); both('directions'); await dump(phone, 'directions'); await dump(watch, 'directions');
  });
} finally {
  if (filming) { const end = await filming.stop(); writeFileSync(join(out, 'film.json'), JSON.stringify({ ...filming.starts, end, taps: [...phone.log, ...watch.log] }, null, 1)); }
  keepNotes(out);
  say(simctl('list', 'pairs'));
  for (const h of [phone, watch]) if (!h.gone) await h.do('quit').catch(() => {});
  await wait(5000);
  server.stop();
}
process.exit(0);
