// Adapt a clean checkout for a bundled beta. Only the temporary CI checkout is edited.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import process from 'node:process';
function replace(path, before, after) {
  const text = readFileSync(path, 'utf8');
  if (text.split(before).length !== 2) throw Error('Review iOS integration at ' + path + ': ' + before);
  writeFileSync(path, text.replace(before, () => after));
}
// `node ios-beta/prepare.mjs --android` prepares the Android app: the same edits, plus the few below marked android.
const android = process.argv.includes('--android');
const main = 'src/main.js';
// the live address, from the deploy settings (one place to change it)
const host = readFileSync('wrangler.assets.jsonc', 'utf8').match(/"routes":\s*\[\{\s*"pattern":\s*"([^"]+)"/)?.[1];
if (!host || !/^[a-z0-9.-]+$/i.test(host)) throw Error('Review the live address in wrangler.assets.jsonc "routes": a bare host name is needed');
replace('ios-beta/native.js',"export const server = 'written by prepare.mjs';",`export const server = 'https://${host}';`);
// the Google client the iPhone app is built for (its address scheme goes into Info.plist, ios-beta/configure.py)
const googleIos = readFileSync('wrangler.assets.jsonc', 'utf8').match(/"GOOGLE_IOS_CLIENT_ID":\s*"([^"]*)"/)?.[1] ?? '';
if (!/^[a-z0-9.-]*$/i.test(googleIos)) throw Error('Review GOOGLE_IOS_CLIENT_ID in wrangler.assets.jsonc');
replace('ios-beta/native.js', "const googleIosBuilt = 'written by prepare.mjs';", `const googleIosBuilt = '${googleIos}';`);
// Powder alerts as notifications (#1057, docs/POWDER_ALERTS.md): only when an owner has switched PHONE_PUSH on. The plugin is an
// optional dependency, which Capacitor leaves out of the app; here it joins the ones it builds in.
if (process.env.PHONE_PUSH === 'on') {
  replace('ios-beta/native.js', "const pushBuilt = 'written by prepare.mjs';", "const pushBuilt = 'on';");
  const edit = (path, change) => { const data = JSON.parse(readFileSync(path, 'utf8')); change(data); writeFileSync(path, JSON.stringify(data, null, 2) + '\n'); };
  edit('ios-beta/package.json', (p) => { Object.assign(p.dependencies, p.optionalDependencies); delete p.optionalDependencies; });
  // a message that arrives while the app is open shows as well
  edit('ios-beta/capacitor.config.json', (c) => { c.plugins.PushNotifications = { presentationOptions: ['banner', 'list', 'sound'] }; });
}
replace(main,"import { Locator } from './location.js';","import { PhoneLocator as Locator } from '../ios-beta/native.js';");
replace(main,'function renderChrome() {','function renderChrome() {\n  S.loc?.setBackground(Boolean(S.session || S.sharing || S.nav));');
replace(main,'if (S.testMode) S.loc.setSim(true);','S.loc.onNotice = (m) => toast(m, 9000);\n    if (S.testMode) S.loc.setSim(true);');
replace(main,"const store = await caches.open(MAP_CACHE);","// Native map requests are saved to IndexedDB as each file arrives.");
replace(main,'await store.put(at, res);','// The bundled shell and local maps are already available offline.');
replace(main,"const app = await (await fetch('/offline.json', { cache: 'no-store' })).json();","const app = [];");
replace(main,"location.origin, S.group.code",`'https://${host}', S.group.code`);
// the child code's QR code (family groups) opens the live site on the child's phone
replace(main,"const siteOrigin = () => location.origin;",`const siteOrigin = () => 'https://${host}';`);
replace('src/group.js','new WebSocket(`${proto}://${location.host}/api/groups/${code}/ws`)','new WebSocket(`wss://' + host + '/api/groups/${code}/ws`)');
replace('src/account.js','export const setSimFree = (on) => { simFree = !!on; };','export const setSimFree = () => { simFree = false; };');
// Inside the iPhone app passes are bought through Apple only (ios-beta/native.js): Paddle's checkout must never open.
replace('src/account.js','const c = config();',android ? "throw new Error('Passes cannot be bought in the Android app yet.');" : "throw new Error('Passes are bought through the App Store in the iPhone app.');");
if (android) {
  // Passes are bought through Google Play (ios-beta/native.js, worker/google.js); src/main.js shows Buy only once the
  // server has its Google key. Paddle must never open inside the app (the line above).
  // The app's files are inside the app, so the website's service worker (updates, offline copies) must not run.
  replace(main, "'serviceWorker' in navigator && location.protocol === 'https:'", 'false');
}
// The testing switches (simulated location, simulate free tier) are left out by src/testtools.js outside the preview.
replace(main, "v.querySelector('iframe').src = href;", "v.querySelector('iframe').src = href.replace(/^(\\/(?:legal\\/[a-z]+|about))(?=$|#)/, '$1.html');");
const withHtml = text => text.replace(/href="(\/legal\/[a-z]+|\/about)(#[^"]*)?"/g, 'href="$1.html$2"');
for (const file of [...readdirSync('public/legal').filter(name => name.endsWith('.html')).map(name => 'public/legal/' + name), 'public/about.html']) {
  writeFileSync(file, withHtml(readFileSync(file, 'utf8')));
}
// Inside the store apps the About page shows no website prices, Paddle or "add this site to your phone" steps: the stores
// sell the passes there (App Review 3.1.1, 3.1.3; Google Play payments policy), so nothing points to buying elsewhere.
{
  const about = readFileSync('public/about.html', 'utf8');
  const start = about.indexOf('<h3>Plans</h3>'), end = about.indexOf('<h2>Safety</h2>');
  if (start < 0 || end < start) throw Error('Review the About page step in ios-beta/prepare.mjs');
  writeFileSync('public/about.html', about.slice(0, start) + `<h3>Plans</h3>
<p class="note">Day, Week, Season and Crew Season passes are bought in the app (More → SkiWithMe Pass) through ${android ? 'Google Play' : 'the App Store'}, which shows each price before you pay. Every account can try the pass free for one day. See the <a href="/legal/refunds.html">refund policy</a>.</p>

` + about.slice(end));
}
