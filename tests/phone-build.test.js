// The three apps come from one source (src/platform.js, tools/phone_build.mjs): this builds each of them, with stand-ins for the
// phones' plugins, and looks at the files a skier would get. The checks ios-prepare and android-prepare build with the real
// plugins. Paddle's checkout and website prices in a phone app would break App Review 3.1.1 and 3.1.3 and Google Play's
// payments policy. Not a real phone.
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { WEBSITE_PRICE, aboutPage, phoneSettings, websiteLeftovers } from '../tools/phone_build.mjs';

const config = readFileSync('wrangler.assets.jsonc', 'utf8');
const live = config.match(/"pattern":\s*"([^"]+)"/)[1];
const PLUGINS = /^@(capacitor|capgo|capawesome)\//;
const stand = { name: 'plugin-stand-ins', enforce: 'pre', resolveId: (id) => (PLUGINS.test(id) ? `\0${id}` : null),
  load: (id) => (id.startsWith('\0@') ? ['Capacitor', 'CapacitorHttp', 'NativePurchases', 'AgeSignals', 'AppReview', 'SocialLogin', 'registerPlugin'].map((n) => `export const ${n} = globalThis.${n};`).join('\n') : null) };

let dir;
const read = (app, f) => readFileSync(join(dir, app, f), 'utf8');
const code = (app) => readdirSync(join(dir, app, 'assets')).filter((f) => f.endsWith('.js')).map((f) => read(app, `assets/${f}`)).join('\n');
async function make(app, mode, push = '') {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('PHONE_PUSH', push);
  try { await build({ mode, logLevel: 'error', publicDir: join(dir, 'public'), build: { outDir: join(dir, app), emptyOutDir: true }, plugins: [stand] }); } finally { vi.unstubAllEnvs(); }
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'weski-builds-'));
  mkdirSync(join(dir, 'public', 'data'), { recursive: true });   // without the maps, which are the same in every app
  for (const f of ['about.html', 'legal', 'sw.js']) cpSync(join('public', f), join(dir, 'public', f), { recursive: true });
  await make('web', 'production');
  await make('ios', 'ios');
  await make('android', 'android');
  await make('ios-push', 'ios', 'on');
}, 120000);
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe.each([['ios', 'the App Store'], ['android', 'Google Play']])('the %s app', (app, store) => {
  it('holds no Paddle checkout, website price or service worker', () => {
    expect(websiteLeftovers(join(dir, app))).toEqual([]);
    expect(code(app)).not.toMatch(/paddle\.(com|js)|toFixed\(2\)\}?`?\)?,?\s*a year/i);
    expect(existsSync(join(dir, app, 'sw.js'))).toBe(false);
  });
  it('sells through its own store and says so on the About page', () => {
    expect(code(app)).toContain('SkiWithMeStore');
    const about = read(app, 'about.html');
    expect(about).toContain(`(More → SkiWithMe Pass) through ${store}, which shows each price before you pay`);
    expect(about).toContain('<h2>Safety</h2>');
    expect(about).not.toMatch(/website only|paddle|\$\d|home screen/i);
  });
  it('names the live site for its server, the group link and the child’s QR code', () => {
    expect(code(app).split(`https://${live}`).length).toBeGreaterThan(2);   // ios-beta/native.js and site()
    expect(code(app)).not.toContain('location.host}/api/groups');
  });
  it('links its pages by their file names', () => {
    for (const f of ['about.html', 'legal/terms.html', 'legal/privacy.html']) expect(read(app, f), f).not.toMatch(/href="\/(about|legal\/[a-z]+)["#]/);
    expect(read(app, 'about.html')).toContain('href="/legal/refunds.html"');
  });
  // what the website leaves out and only the phones run: lost, tracking would stop with the screen off
  it('keeps GPS going in the background while tracking, sharing or following directions, and passes its notices on', () => {
    const on = /\.loc\?\.setBackground\((?:!!|Boolean)\((\w+)\.session\|\|\1\.sharing\|\|\1\.nav\)\)/, notice = /\.loc\.onNotice=(\w+)=>\w+\(\1,9e3\)/;
    expect(code(app)).toMatch(on);
    expect(code(app)).toMatch(notice);
    for (const re of [on, notice]) expect(code('web')).not.toMatch(re);
  });
  it('opens the legal pages by their file names', () => {
    const [, arg, change] = code(app).match(/querySelector\([`'"]iframe[`'"]\)\.src=((?:\w|\$)+)(\.replace\(.+?\.html[`'"]\))/);
    const open = new Function(arg, `return ${arg}${change}`);
    expect(['/legal/terms', '/legal/privacy#children', '/about', '/about#get', '/legal/terms.html'].map(open)).toEqual(['/legal/terms.html', '/legal/privacy.html#children', '/about.html', '/about.html#get', '/legal/terms.html']);
  });
  it('downloads a mountain without the website’s file list and cache, which it does not have', () => {
    const download = (which) => { const all = code(which), at = all.indexOf('graphInline:!!('), end = all.indexOf('Download failed.', at); expect(at).toBeGreaterThan(0); return all.slice(all.lastIndexOf('async function', at), end); };
    expect(download('web')).toMatch(/offline\.json[^]*caches\.open[^]*\.put\(/);
    expect(download(app)).toContain('graphInline:');
    expect(download(app)).not.toMatch(/offline\.json|caches|\.put\(/);
  });
  it('has no notifications unless an owner switched them on', () => {
    expect(code(app)).not.toMatch(/registerPlugin\)?\([`'"]PushNotifications/);
    expect(code(app)).not.toContain('PushNotifications');
  });
});

describe('the search for website prices', () => {
  it.each(['`$${p.price}`', 'x=`$${e.toFixed(2)}`', 'esc(P[k].price)', 'P.crew?.price?.toFixed(2)', '"$"+e', '`Season Pass $24.99 a year`', '"24.99 USD"', '"$ 1,99"'])('finds %s', (text) => expect(text).toMatch(WEBSITE_PRICE));
  it.each(['store.prices()', 'e.priceString', 'class="price"', '"$1.html$2"', '"${e} a year"', '`${a}${b}`', 'x.replace(/a/,"$1")', '"$"', '2.50+e'])('leaves %s alone', (text) => expect(text).not.toMatch(WEBSITE_PRICE));
});

describe('the website', () => {
  it('keeps its checkout, prices and service worker, so the search above looks for the right things', () => {
    const found = websiteLeftovers(join(dir, 'web')).join('\n');
    for (const what of ['Paddle’s checkout', 'js: a website price', 'js: the service worker', 'about.html: Paddle', 'about.html: a website price', 'about.html: “add to home screen” help', 'sw.js']) expect(found).toContain(what);
    expect(read('web', 'sw.js')).not.toContain('__VERSION__');
  });
  it('holds nothing of the phones’ plugins', () => {
    expect(code('web')).not.toMatch(/NativePurchases|CapacitorHttp|registerPlugin|SkiWithMeStore\s*=[^=]/);
  });
  it('shows the About page as it is written, without the marks', () => {
    expect(read('web', 'about.html')).toBe(readFileSync('public/about.html', 'utf8').replace(/<!-- \/?website only(: plans)? -->\n/g, ''));
  });
});

it('PHONE_PUSH=on puts the notifications in', () => {
  expect(code('ios-push')).toContain('PushNotifications');
  expect(websiteLeftovers(join(dir, 'ios-push'))).toEqual([]);
});

describe('the settings of a phone build', () => {
  it('come from wrangler.assets.jsonc and move with it (#327)', () => {
    const moved = config.replace(`"pattern": "${live}"`, '"pattern": "moved.example.com"').replace(/"GOOGLE_IOS_CLIENT_ID": "[^"]*"/, '"GOOGLE_IOS_CLIENT_ID": "1-a.apps.googleusercontent.com"');
    expect(phoneSettings(moved, {})).toEqual({ VITE_SITE: 'https://moved.example.com', VITE_GOOGLE_IOS: '1-a.apps.googleusercontent.com', VITE_PHONE_PUSH: '' });
    expect(phoneSettings(config, { PHONE_PUSH: 'on' }).VITE_PHONE_PUSH).toBe('on');
    expect(() => phoneSettings('{}', {})).toThrow('live address');
    expect(() => phoneSettings(config.replace(`"pattern": "${live}"`, '"pattern": "a.b/*"'), {})).toThrow('live address');
  });
  it('no source file names the site itself', () => {
    // the website's address and the Worker's own (<name>.<account>.workers.dev); not email addresses or the app id
    const worker = config.match(/"name":\s*"([^"]+)"/)[1];
    const named = new RegExp(`(?<![\\w.@-])(${live.replaceAll('.', '\\.')}|${worker}\\.[a-z0-9-]+\\.workers\\.dev)`, 'i');
    const files = ['src', 'ios-beta'].flatMap((d) => readdirSync(d, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).filter((f) => !f.includes('node_modules'));
    expect(files.filter((f) => named.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
  it('an About page without its marks stops the build', () => {
    expect(() => aboutPage('<h3>Plans</h3>', 'ios')).toThrow('website only');
  });
  it.each([['off', ''], ['on', 'on']])('Capacitor builds the notifications plugin in only with PHONE_PUSH (%s)', async (_, value) => {
    vi.stubEnv('PHONE_PUSH', value);
    vi.resetModules();
    const { default: cap } = await import('../ios-beta/capacitor.config.js');
    vi.unstubAllEnvs();
    const { dependencies } = JSON.parse(readFileSync('ios-beta/package.json', 'utf8'));
    expect(cap.includePlugins).toEqual(value ? [...Object.keys(dependencies), '@capacitor/push-notifications'] : undefined);
    expect('PushNotifications' in cap.plugins).toBe(!!value);
  });
});

describe.each(['ios', 'android'])('the code in a %s build', (mode) => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  const load = (file) => { vi.stubEnv('MODE', mode); vi.stubEnv('VITE_SITE', 'https://live.test'); vi.resetModules(); return import(file); };
  it('never opens Paddle’s checkout, even when the server offers it to a signed-in account', async () => {
    const acct = await load('../src/account.js'), createElement = vi.fn();
    vi.stubGlobal('document', { createElement, head: { appendChild: vi.fn() } });
    vi.stubGlobal('fetch', async (url) => Response.json(url === '/api/config' ? { paywall: true, paddle: { env: 'production', token: 'x', prices: { day: 'pri_1' } } } : { signedIn: true, email: 'a@b.c' }));
    await acct.loadConfig(); await acct.refreshMe();
    await expect(acct.checkout('day')).rejects.toThrow(mode === 'android' ? 'Android app' : 'App Store');
    acct.payBar(true);
    expect(createElement).not.toHaveBeenCalled();
  });
  it('a pass cannot be simulated away', async () => {
    const acct = await load('../src/account.js');
    acct.setSimFree(true);
    expect(acct.simulatingFree()).toBe(false);
  });
  it('reaches groups and makes links on the live site, not on the phone', async () => {
    const opened = [];
    vi.stubGlobal('location', { protocol: 'capacitor:', host: 'localhost', origin: 'capacitor://localhost' });
    vi.stubGlobal('WebSocket', class { constructor(url) { opened.push(url); } close() {} send() {} });
    for (const g of ['document', 'window']) vi.stubGlobal(g, { addEventListener() {} });
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
    const { GroupClient } = await load('../src/group.js'), { site, PHONE } = await import('../src/platform.js');
    const { inviteMessage } = await import('../src/invite.js');
    new GroupClient('K7M2QX', {}, { status() {} });
    expect(opened).toEqual(['wss://live.test/api/groups/K7M2QX/ws']);
    expect(PHONE).toBe(true);
    expect(inviteMessage(site(), 'K7M2QX')).toContain('https://live.test/join#K7M2QX');
  });
  it('the group link and the child’s QR code both use that address', () => {
    const main = readFileSync('src/main.js', 'utf8');
    expect(main).toContain('inviteMessage(site(), S.group.code)');
    expect(main).toContain('qrSvg(`${site()}/?child=');
    expect(main.match(/location\.origin/g)).toHaveLength(2);   // is this link, or this message, from the app itself?
  });
});
