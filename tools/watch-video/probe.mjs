// A short first try: do the two simulators pair, does the link carry messages both ways, and how smooth are the films?
//   node tools/watch-video/probe.mjs <built folder> <results folder>
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Friend, CAST, lift, newGroup, run, startServer, wait } from './world.mjs';
import { Gps, Hand, devices, film, install, bridge, deadline, freshLink, keepNotes, settle, say, shot, simctl } from './mac.mjs';

const built = resolve(process.argv[2]), out = resolve(process.argv[3]);
mkdirSync(out, { recursive: true });
deadline(38);
const server = await startServer(), code = await newGroup(server.origin);
say(`server up, group ${code}`);
const d = await devices();
await settle(240); install(d, built); await settle(120);
freshLink();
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
  filming = await film(d, out);
  await attempt('ski here', async () => { await phone.tap('Ski Here', { wait: 20 }); });
  await wait(20000); both('mountain'); await dump(phone, 'mountain'); await dump(watch, 'mountain');
  if (!(await watch.do('find', { text: 'Start tracking', wait: 20 })).ok) { say('the real link brought nothing'); bridge(); await wait(6000); both('bridged'); }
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
