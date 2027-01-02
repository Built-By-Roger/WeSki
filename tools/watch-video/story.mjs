// The film: one ski day at Jay Peak on the iPhone app and the Apple Watch app at the same time. Every touch is a real one
// in the simulators, and what the other screen shows is its own app's answer. compose.py lays the two films side by side.
//   node tools/watch-video/story.mjs <built folder> <results folder>
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CAST, Friend, along, chain, length, lift, newGroup, router, run, startServer, wait } from './world.mjs';
import { Gps, Hand, bridge, bridgePresses, calm, deadline, devices, film, freshLink, install, keepNotes, say, settle, shot, simctl } from './mac.mjs';

const built = resolve(process.argv[2]), out = resolve(process.argv[3]);
mkdirSync(out, { recursive: true });
deadline(78);
const server = await startServer(), code = await newGroup(server.origin);
say(`server up, group ${code}`);
const d = await devices();
calm();
await settle(200); install(d, built); await settle(90);
freshLink(); bridgePresses();

const chair = lift('Jet Triple Chair'), top = chair.at(-1), down = chain(run('The Jet'), run('Lower Jet'));
const spot = along(run('Sweetheart'), 480), pairs = (a) => a.flatMap((v, i) => (i % 2 ? [] : [[v, a[i + 1]]]));
const toAnna = pairs(router.route({ x: top[0], y: top[1] }, { x: spot.x, y: spot.y }, { maxDiff: 2 }).pts);
const gps = new Gps(d.phone);
gps.stand(top);
const phone = new Hand('phone', d.phone, built, out), watch = new Hand('watch', d.watch, built, out);
gps.hand = phone;
const marks = {}, mark = (m) => { marks[m] = Date.now(); say(`== ${m}`); };
let bad = 0, filming;
/** One scene. When something in it fails the day goes on, and the log and a picture of both screens say what. */
const scene = async (name, f) => {
  mark(name);
  try { await f(); } catch (e) { bad++; say(`FAILED ${name}: ${e.message}`); for (const w of ['phone', 'watch']) shot(d[w], join(out, `failed-${name}-${w}.png`)); }
  mark(`${name}-end`);
};
const openMenu = async () => { await watch.tapAt(104, 212); await wait(2500); };
const back = async () => { await watch.tapAt(24, 30); await wait(1800); };

try {
  await phone.ready(); await watch.ready(); await settle(60);
  await watch.must('launch', {}, 120000); await phone.must('launch', {}, 120000);
  await wait(12000);
  filming = await film(d, out);
  bridge();
  const agree = { text: 'I understand and agree', kind: 'button' };
  // the first touch after the start is sometimes lost: look whether the box is ticked, and touch it again if not
  for (let i = 0; i < 4; i++) {
    await phone.tap('I have read and agree', { kind: 'switch', wait: 60, dx: -163 }); await wait(1500);
    const b = await phone.do('find', agree), t = await phone.do('find', { text: 'I have read and agree', kind: 'switch' });
    say(`button ${b.enabled}, box ${t.value}`);
    if (b.enabled || t.value === '1') break;
  }
  await scene('open', async () => {
    for (let i = 0; i < 3; i++) {
      await phone.tap('I understand and agree'); await wait(1500);
      if (!(await phone.do('find', agree)).ok) break;
    }
    await watch.must('find', { text: 'Start tracking', wait: 90 }, 150000);
    await wait(6000);
  });
  if (bad) throw new Error('the mountain did not open: no use in going on');
  await scene('start', async () => { await gps.idle(); await watch.tap('Start tracking'); await wait(14000); });
  await scene('run', async () => { await gps.ski(down, 11); await wait(10000); });
  await scene('crown', async () => {
    await watch.must('crown', { delta: -1.5, v: 1 }); await wait(3500);
    await watch.must('crown', { delta: 1, v: 1 }); await wait(3000);
  });
  await scene('slide', async () => {
    await watch.must('drag', { x: 130, y: 130, x2: 65, y2: 85 }); await wait(2500);
    await watch.tap('Back to where I am', { wait: 6 }); await wait(3000);
  });
  await scene('lift', async () => { await gps.go(chair, [[length(chair), 2.6]]); await wait(8000); });
  await scene('today', async () => {
    await openMenu(); await watch.tap('Today', { kind: 'button' }); await wait(4000);
    await watch.must('crown', { delta: 1, v: 1 }); await wait(2500); await back(); await back();
  });
  await scene('sos', async () => {
    await watch.tap('Emergency', { kind: 'button' }); await wait(4000);
    await watch.must('crown', { delta: 1, v: 1 }); await wait(3000); await back();
  });
  await scene('save', async () => {
    await openMenu(); await watch.tap('Today', { kind: 'button' }); await wait(2000);
    for (let i = 0; i < 3; i++) await watch.must('crown', { delta: 1, v: 2 });
    await watch.tap('End & save', { kind: 'button' }); await wait(2500);
    await watch.tap('End and save', { kind: 'button' }); await wait(6000);
  });
  await scene('day', async () => {
    for (let i = 0; i < 4; i++) { await phone.tapAt(234, 811); await wait(3000); if ((await phone.do('find', { text: 'Solo', wait: 2 })).ok) break; }
    await phone.tap('Solo', { wait: 8 }); await wait(5000);
    await phone.must('drag', { x: 200, y: 640, x2: 200, y2: 330, v: 500 }); await wait(4000);
  });
  const crew = {};
  for (const [k, p] of Object.entries(CAST)) crew[k] = await new Friend(server.origin, p).join(code);
  crew.anna.go(run('Sweetheart'), { from: 480 });
  crew.ben.go(lift('Bonaventure Quad'), { speed: 2.4, lift: true, from: 200 });
  crew.cleo.go(run('Montrealer'), { from: 10, speed: 2 });
  crew.dan.go(run('The Jet'), { from: 120 });
  await scene('join', async () => {
    await phone.tapAt(100, 811); await wait(3000);
    await phone.tapAt(199, 600); await wait(2000);
    await phone.must('type', { text: code }); await wait(1500);
    await phone.tapAt(360, 506); await wait(2000);      // the keyboard's tick puts it away
    await phone.tap('Join Group', { kind: 'button' }); await wait(6000);
  });
  await scene('friends', async () => { await phone.tapAt(33, 811); await wait(9000); });
  await scene('list', async () => { await openMenu(); await watch.tap('Friends', { kind: 'button' }); await wait(5000); });
  await scene('anna', async () => { await watch.tap('Anna'); await wait(4000); });
  await scene('go', async () => {
    await watch.tap('Take me there'); await wait(3000);
    const ask = { app: 'com.apple.springboard', text: 'Allow', exact: true, kind: 'button' };
    if ((await phone.do('find', { ...ask, wait: 10 })).ok) { mark('allow'); await phone.do('tap', ask); }
    await wait(12000);
  });
  await scene('directions', async () => { await back(); await wait(9000); });      // the watch opened Directions by itself
  await scene('follow', async () => {
    await gps.ski(toAnna, 10, 0, 410);
    mark('turn'); await wait(14000); mark('turn-end');
    await gps.ski(toAnna, 10, 410);
  });
  await scene('arrive', async () => { await wait(14000); });
  await phone.do('dump', {}, 20000).then((r) => writeFileSync(join(out, 'tree-phone-end.txt'), r.tree || ''), () => {});
} finally {
  if (filming) {
    const end = await filming.stop();
    writeFileSync(join(out, 'film.json'), JSON.stringify({ ...filming.starts, end, marks, sizes: { phone: [402, 874], watch: [208, 248] }, taps: [...phone.log, ...watch.log] }, null, 1));
  }
  keepNotes(out);
  for (const h of [phone, watch]) if (!h.gone) await h.do('quit', {}, 15000).catch(() => {});
  server.stop();
  for (const id of [d.watch, d.phone]) try { simctl('shutdown', id); } catch { /* the Mac goes away anyway */ }
  // the phone's film is over a gigabyte: a smaller copy to take along
  const big = join(out, 'phone.mov');
  if (existsSync(big)) {
    say(`phone film ${Math.round(statSync(big).size / 1e6)} MB`);
    const small = join(out, 'small.mov');
    try { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', big, '-vf', 'scale=804:-2,fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', small], { stdio: 'inherit' }); renameSync(small, big); say(`now ${Math.round(statSync(big).size / 1e6)} MB`); } catch (e) { say(`not made smaller: ${e.message}`); }
  }
  say(`${bad} scenes failed`);
}
process.exit(0);
