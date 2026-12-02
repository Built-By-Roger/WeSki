// Records the video Google Play asks for with the FOREGROUND_SERVICE_LOCATION declaration (#275): the Android app on
// an emulated phone joins a group at Stowe (or tracks alone without GROUP_CODE), shows the app's own notice and then
// Android's location prompt, keeps recording with the "Recording your ski session" notification while the app is in
// the background and the simulated skier moves down Gondolier, comes back, and stops.
// Runs inside .github/workflows/play-video.yml (needs adb, an emulator, ffmpeg, and the test APK installed).
// Usage: node tools/android/record_location_video.mjs <out dir>   env GROUP_CODE (optional)
import { _android as android } from 'playwright';
import { execFile, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);
const OUT = process.argv[2] || 'video-out';
const PKG = 'app.builtbyroger.skiwithme';
const CODE = (process.env.GROUP_CODE || '').toUpperCase().trim();
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`);

// Gondolier at Stowe, top to bottom (from public/data/stowe/resort.json), and a spot at the gondola's top first.
const RUN = [[-72.808521, 44.536516], [-72.808164, 44.536353], [-72.807771, 44.536187], [-72.807342, 44.536019],
  [-72.806913, 44.535851], [-72.806483, 44.535683], [-72.806045, 44.535546], [-72.805599, 44.535442],
  [-72.805153, 44.535338], [-72.804693, 44.53523], [-72.804234, 44.53512], [-72.803781, 44.53501],
  [-72.80333, 44.534899], [-72.802878, 44.534788], [-72.802432, 44.534684], [-72.801986, 44.53458],
  [-72.801538, 44.534473], [-72.801091, 44.534364], [-72.80064, 44.534252], [-72.800187, 44.53413],
  [-72.799746, 44.534012], [-72.799316, 44.533897], [-72.79897, 44.53378]];
// Finer steps so the dot glides rather than jumps (about 10 m apart).
const PATH = [];
for (let i = 0; i < RUN.length - 1; i++) for (let k = 0; k < 4; k++) {
  const f = k / 4;
  PATH.push([RUN[i][0] + (RUN[i + 1][0] - RUN[i][0]) * f, RUN[i][1] + (RUN[i + 1][1] - RUN[i][1]) * f]);
}
PATH.push(RUN[RUN.length - 1]);
let step = 0;
const geo = async ([lon, lat]) => { await run('adb', ['emu', 'geo', 'fix', String(lon), String(lat), '900']).catch((e) => log('geo fix failed ' + e.message)); };
async function ski(n, ms = 700) { for (let i = 0; i < n && step < PATH.length; i++) { await geo(PATH[step++]); await sleep(ms); } }


// Tap a button of Android itself (permission dialogs) by its text, read from a uiautomator dump of the screen.
async function findText(re, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const { stdout } = await run('adb', ['exec-out', 'uiautomator', 'dump', '/dev/tty'], { maxBuffer: 1 << 24 }).catch(() => ({ stdout: '' }));
    if (/isn.t responding/.test(stdout)) {          // a slow emulator's "… isn't responding" box: press Wait
      const w = stdout.match(/<node [^>]*?text="Wait"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
      if (w) { await tapAt([(+w[1] + +w[3]) >> 1, (+w[2] + +w[4]) >> 1]); log('dismissed a not-responding box'); await sleep(1000); continue; }
    }
    for (const m of stdout.matchAll(/<node [^>]*?text="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)) {
      if (re.test(m[1])) return [(+m[2] + +m[4]) >> 1, (+m[3] + +m[5]) >> 1];
    }
    await sleep(700);
  }
  return null;
}
const tapAt = ([x, y]) => run('adb', ['shell', 'input', 'tap', String(x), String(y)]);

// ---- screen recording in segments (screenrecord stops at 3 minutes)
const segs = [];
let recording = false, current = null;
function startSegment() {
  const n = segs.length, file = `/sdcard/seg${n}.mp4`;
  const p = spawn('adb', ['shell', 'screenrecord', '--bit-rate', '8000000', '--time-limit', '170', file], { stdio: 'ignore' });
  const seg = { file, start: Date.now(), done: new Promise((r) => p.on('exit', r)) };
  segs.push(seg); current = seg;
  seg.done.then(() => { if (recording && current === seg) startSegment(); });
}
async function stopRecording() {
  recording = false;
  await run('adb', ['shell', 'pkill', '-INT', 'screenrecord']).catch(() => {});
  await Promise.all(segs.map((s) => s.done));
  await sleep(1500);
}

// ---- captions burnt into the video, one per step
const captions = [];
const caption = (text) => { captions.push({ at: Date.now(), text }); log('CAPTION ' + text); };

// ---- small pictures in the log, so a session that cannot download artifacts can still look at the run
let shotN = 0;
async function shot(device, name) {
  const png = `${OUT}/shot-${String(++shotN).padStart(2, '0')}-${name}.png`;
  await device.screenshot({ path: png });
  const jpg = png.replace('.png', '.jpg');
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=300:-1', '-q:v', '9', jpg]);
  console.log(`THUMB ${name} ${readFileSync(jpg).toString('base64')} END`);
}

async function main() {
  const [device] = await android.devices();
  if (!device) throw new Error('no emulator');
  log(`device ${device.model()}`);
  await device.shell('settings put system screen_off_timeout 1800000');
  await device.shell(`pm clear ${PKG}`).catch(() => {});
  // The app does not ask for notification permission yet (Android 13+ hides the foreground-service notification
  // without it): grant it as a user would in Settings, so the "Recording your ski session" notification shows.
  await device.shell(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`).catch((e) => log('grant failed ' + e.message));
  await geo([-72.7826, 44.5296]);                     // the gondola's top station area, before the app starts
  await device.shell('input keyevent KEYCODE_HOME');
  await sleep(20000);                                 // let the launcher settle on a freshly booted emulator
  await findText(/^$a/, 1500);                        // and press Wait on any "isn't responding" box already up
  recording = true; startSegment(); await sleep(1500);

  caption('SkiWithMe: location in the foreground service');
  await device.shell(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  const webview = await device.webView({ pkg: PKG }, { timeout: 60000 });
  const page = await webview.page();
  page.setDefaultTimeout(90000);
  log('webview ' + page.url());
  // Skip the "keep the app open" tip: it is written for the website, where tracking does pause.
  await page.evaluate(() => localStorage.setItem('weski:trackNoteOff', 'true'));

  await page.waitForSelector('#f-consent');
  caption('First start: the skier agrees to the terms');
  await sleep(1500);
  await page.click('#f-consent'); await sleep(600);
  await page.click('#consent-ok');
  await sleep(4000);
  await shot(device, 'start');

  if (CODE) {
    caption(`The skier joins their friends' group (code ${CODE})`);
    await page.click('[data-act="start-join"]');
    await page.fill('#f-join', CODE); await sleep(1200);
    await page.click('[data-act="start-join-go"]');
  } else {
    caption('The skier opens Stowe');
    await page.goto(page.url().replace(/[?#].*$/, '') + '?skip=stowe');
  }
  // The app's own notice before Android's location prompt (shown the first time location is turned on).
  if (!CODE) {
    await sleep(2000);
    await page.waitForSelector('#splash', { state: 'detached', timeout: 150000 });
    await sleep(6000);
    await shot(device, 'map');
    caption('The skier taps Start tracking');
    await page.click('[data-act="tab"][data-tab="track"]'); await sleep(1500);
    await page.click('[data-act="start-track"]');
  }
  const ask = await page.waitForSelector('#modal .maphelp', { timeout: 150000 }).catch(() => null);
  if (ask) {
    caption('The app explains how it uses location');
    await sleep(3500); await shot(device, 'notice');
    await page.click('#modal [data-act="maphelp"][data-v="0"]');   // never send made-up ski days to the real server
  } else log('no map-help notice (already answered?)');

  caption('Android asks for location: the skier allows it while using the app');
  // Android's own buttons are found by reading the screen with uiautomator (Playwright's Android driver is not installed).
  async function dialogTap(label, re, ms, name) {
    const at = await findText(re, ms);
    if (!at) { log(`no "${label}" on screen`); return false; }
    if (name) { await sleep(2500); await shot(device, name); }
    await tapAt(at); log(`tapped "${label}" by uiautomator`); return true;
  }
  const precise = await findText(/^Precise$/, 30000);
  if (precise) { await sleep(1500); await tapAt(precise); log('picked Precise'); await sleep(1200); }
  if (!(await dialogTap('While using the app', /^While using the app$/i, 30000, 'permission'))) log('no location prompt seen');
  await sleep(1500);

  await ski(6, 900);
  if (CODE) {
    caption('Sharing is on: the group sees this skier live');
    await page.click('[data-act="tab"][data-tab="group"]').catch(() => {});
    await sleep(3500); await shot(device, 'group');
    await page.click('[data-act="tab"][data-tab="track"]').catch(() => {});
  } else {
    caption('Tracking: runs, distance and speed are recorded');
  }
  await ski(6, 900);
  await shot(device, 'tracking');

  await findText(/^$a/, 1500);
  caption('The notification shows location is in use');
  await device.shell('cmd statusbar expand-notifications'); await sleep(4000);
  await shot(device, 'notification');
  await device.shell('cmd statusbar collapse'); await sleep(800);

  caption('The skier puts the phone away: the app goes to the background');
  await device.shell('input keyevent KEYCODE_HOME'); await sleep(1500);
  caption(CODE ? 'In the background the app keeps recording and updating the group' : 'In the background the app keeps recording the ski day');
  await ski(28, 700);
  await device.shell('cmd statusbar expand-notifications'); await sleep(3500);
  await shot(device, 'background');
  await device.shell('cmd statusbar collapse'); await sleep(800);

  caption('Back in the app: the run was recorded while it was in the background');
  await device.shell(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await sleep(3000);
  await ski(12, 800);
  await shot(device, 'back');
  await sleep(2000);

  caption(CODE ? 'The skier leaves the group: location stops' : 'The skier ends tracking: location stops');
  page.on('dialog', (d) => d.accept());
  if (CODE) {
    await page.click('[data-act="tab"][data-tab="group"]').catch(() => {}); await sleep(1500);
    await page.click('[data-act="leave-group"]');
  } else {
    await page.click('[data-act="end-track"]');
  }
  await sleep(4000);
  caption('The location notification is gone');
  await device.shell('cmd statusbar expand-notifications'); await sleep(4000);
  await shot(device, 'stopped');
  await device.shell('cmd statusbar collapse'); await sleep(1500);
  await stopRecording();
  await device.close();
}

async function finish() {
  // Pull the segments, join them and burn in the captions.
  const parts = [];
  for (const s of segs) {
    const local = `${OUT}/${s.file.split('/').pop()}`;
    await run('adb', ['pull', s.file, local]).catch(() => {});
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', local]).catch(() => ({ stdout: '' }));
    const dur = parseFloat(stdout);
    if (dur > 0) parts.push({ local, start: s.start, dur });
  }
  if (!parts.length) throw new Error('no video recorded');
  let off = 0;
  for (const p of parts) { p.off = off; off += p.dur; }
  const at = (ms) => {
    const p = [...parts].reverse().find((q) => ms >= q.start) || parts[0];
    return Math.max(0, Math.min(p.dur, (ms - p.start) / 1000) + p.off);
  };
  const font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
  const filters = captions.map((c, i) => {
    const file = `${OUT}/cap${i}.txt`;
    const words = c.text.split(' '), lines = [''];
    for (const w of words) { if ((lines.at(-1) + ' ' + w).trim().length > 30) lines.push(w); else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim(); }
    writeFileSync(file, lines.join('\n'));
    const a = at(c.at).toFixed(2), b = (i + 1 < captions.length ? at(captions[i + 1].at) : off).toFixed(2);
    return `drawtext=fontfile=${font}:textfile=${file}:fontsize=40:fontcolor=white:box=1:boxcolor=0x0b2a4acc:boxborderw=22:line_spacing=8:x=(w-text_w)/2:y=h-text_h-260:enable='between(t,${a},${b})'`;
  });
  const list = `${OUT}/parts.txt`;
  writeFileSync(list, parts.map((p) => `file '${p.local.split('/').pop()}'`).join('\n') + '\n');
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', ['scale=720:-2', ...filters.map((f) => f.replace('fontsize=40', 'fontsize=30').replace('boxborderw=22', 'boxborderw=12').replace('h-text_h-260', 'h-text_h-170'))].join(','),
    '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', `${OUT}/SkiWithMe-location-video.mp4`], { maxBuffer: 1 << 26 });
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'scale=720:-2', '-r', '30',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', `${OUT}/raw.mp4`]);
  writeFileSync(`${OUT}/captions.json`, JSON.stringify(captions.map((c) => ({ t: at(c.at), text: c.text }))));
  log(`video ${off.toFixed(1)} s from ${parts.length} part(s)`);
}

try { await main(); } catch (e) {
  console.error('FAILED:', e);
  process.exitCode = 1;
  if (recording) await stopRecording().catch(() => {});
}
await finish().catch((e) => { console.error('video:', e); process.exitCode = 1; });
