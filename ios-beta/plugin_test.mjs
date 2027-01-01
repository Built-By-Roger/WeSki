// Asks the native side of the Android app, running on the emulated phone, what it can do, and calls the plugins that answer
// without a person (android-beta.yml, #1090). Google's R8 shrinks and renames the code of the Play Store file, and a plugin
// it broke shows only when it is called: so the shrunk app must answer exactly as the unshrunk one.
// Usage: node ios-beta/plugin_test.mjs <answers file>                 write the answers of the app that is open now
//        node ios-beta/plugin_test.mjs <answers file> <expected file>  the same, and fail when they differ
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const APP = 'app.builtbyroger.skiwithme', PORT = 9333;
const SITE = readFileSync(new URL('../wrangler.assets.jsonc', import.meta.url), 'utf8').match(/"routes":\s*\[\{\s*"pattern":\s*"([a-z0-9.-]+)"/)[1];
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();

/** [plugin, method, options]: nothing here opens a box, buys, signs in or shares. */
export const CALLS = [
  ['TrackingNotice', 'ask', {}],
  ['PhoneSensors', 'available', {}],
  ['PhoneSensors', 'askMotion', {}],
  ['PhoneSensors', 'startActivity', {}],
  ['PhoneSensors', 'stopActivity', {}],
  ['PhoneSensors', 'startBattery', {}],
  ['PhoneSensors', 'stopBattery', {}],
  ['SharePicture', 'add', { data: 'AAAA', first: true }],
  ['ShareFile', 'add', { data: 'AAAA', first: true, name: 'skiwithme-plugin-test.gpx' }],
  ['LiveCard', 'update', {}],
  ['LiveCard', 'end', {}],
  ['NativePurchases', 'getPluginVersion', {}],
  ['NativePurchases', 'isBillingSupported', {}],
  ['NativePurchases', 'getProducts', { productIdentifiers: ['day_pass'], productType: 'inapp' }],
  ['NativePurchases', 'getPurchases', {}],
  ['SocialLogin', 'getPluginVersion', {}],
  ['SocialLogin', 'initialize', { google: { webClientId: 'plugin-test.apps.googleusercontent.com' } }],
  ['SocialLogin', 'isLoggedIn', { provider: 'google' }],
  ['AgeSignals', 'isAvailable', {}],
  ['CapacitorCookies', 'getCookies', { url: 'https://localhost' }],
  ['CapacitorHttp', 'request', { url: `https://${SITE}/robots.txt`, method: 'GET' }],
  ['SystemBars', 'show', {}],
];

/** Runs inside the app's page. An answer is kept as its shape (names and types), so a time or a number in it cannot differ. */

async function ask(calls) {
  const shape = (v) => Array.isArray(v) ? 'list' : v && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, k === 'headers' ? 'headers' : shape(v[k])])) : typeof v;
  const late = (ms) => new Promise((ok) => { setTimeout(() => ok({ late: true }), ms); });
  const cap = window.Capacitor, answers = {};
  for (const [plugin, method, options] of calls) {
    answers[`${plugin}.${method}`] = await Promise.race([late(20000),
      cap.nativePromise(plugin, method, options).then((v) => ({ answer: shape(v) }), (e) => ({ refused: `${e?.code || ''} ${e?.message || e}`.trim() }))]);
  }
  // the tracking itself: the first position of a background watcher, through its service and Google's location library
  answers['BackgroundGeolocation.addWatcher'] = await Promise.race([late(60000), new Promise((ok) => {
    const id = cap.nativeCallback('BackgroundGeolocation', 'addWatcher',
      { backgroundTitle: 'Test', backgroundMessage: 'Test', requestPermissions: false, stale: false, distanceFilter: 0 }, (at, e) => {
        cap.nativePromise('BackgroundGeolocation', 'removeWatcher', { id }).catch(() => {});
        ok(e ? { refused: `${e.code || ''} ${e.message || e}`.trim() } : { answer: Object.keys(at || {}).sort() });
      });
  })]);
  const plugins = Object.fromEntries((cap.PluginHeaders || []).map((p) => [p.name, p.methods.map((m) => `${m.name}:${m.rtype || ''}`).sort()]).sort());
  return { plugins, answers };
}

/** What is wrong with `got`, in words; empty when the shrunk app answers as the other one did. */
export function differences(want, got) {
  const out = [];
  for (const [part, what] of [['plugins', 'offers'], ['answers', 'answers']]) {
    for (const name of new Set([...Object.keys(want[part]), ...Object.keys(got[part])])) {
      const a = JSON.stringify(want[part][name]), b = JSON.stringify(got[part][name]);
      if (a !== b) out.push(`${name} ${what} ${b}, but ${a} without shrinking`);
    }
  }
  return out;
}

async function answersOfTheApp() {
  for (const p of ['POST_NOTIFICATIONS', 'ACTIVITY_RECOGNITION', 'ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION']) adb('shell', 'pm', 'grant', APP, `android.permission.${p}`);
  adb('forward', `tcp:${PORT}`, `localabstract:webview_devtools_remote_${adb('shell', 'pidof', APP).split(' ')[0]}`);
  const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((p) => p.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = no; });
  let step = 0;                                   // the emulated phone moves, so that a position arrives
  const moving = setInterval(() => { try { adb('emu', 'geo', 'fix', String(-72.5 + step++ / 1000), '44.93', '600'); } catch { /* the next one */ } }, 2000);
  try {
    const reply = await new Promise((ok, no) => {
      socket.onmessage = (m) => ok(JSON.parse(m.data));
      socket.onclose = () => no(new Error('The app closed while it was asked'));
      socket.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `(${ask})(${JSON.stringify(CALLS)})`, awaitPromise: true, returnByValue: true } }));
    });
    if (!reply.result?.result?.value) throw new Error(JSON.stringify(reply));
    return reply.result.result.value;
  } finally { clearInterval(moving); socket.onclose = null; socket.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, expected] = process.argv.slice(2), got = await answersOfTheApp();
  writeFileSync(file, JSON.stringify(got, null, 1));
  console.log(JSON.stringify(got.answers, null, 1));
  if (!Object.keys(got.plugins).length) throw new Error('The app named no native plugin at all');
  if (expected) {
    const wrong = differences(JSON.parse(readFileSync(expected, 'utf8')), got);
    for (const w of wrong) console.log(`::error::${w}`);
    if (wrong.length) process.exit(1);
    console.log(`The shrunk app offers the same ${Object.keys(got.plugins).length} plugins and answers the same ${Object.keys(got.answers).length} calls.`);
  }
  process.exit(0);
}
