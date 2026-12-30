// What the build does differently for each app (src/platform.js, vite.config.js): the settings a phone app is built
// with, its About and legal pages, and a last look that nothing of the website's shop is left in it.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const isPhone = (mode) => mode === 'ios' || mode === 'android';

/** The values a phone build puts into the code, from the deploy settings (wrangler.assets.jsonc) and the owner's switch
 *  PHONE_PUSH (docs/POWDER_ALERTS.md). */
export function phoneSettings(config, env = process.env) {
  const host = config.match(/"routes":\s*\[\{\s*"pattern":\s*"([^"]+)"/)?.[1];
  if (!host || !/^[a-z0-9.-]+$/i.test(host)) throw Error('Review the live address in wrangler.assets.jsonc "routes": a bare host name is needed');
  // the Google client the iPhone app is built for (its address scheme goes into Info.plist, ios-beta/configure.py)
  const google = config.match(/"GOOGLE_IOS_CLIENT_ID":\s*"([^"]*)"/)?.[1] ?? '';
  if (!/^[a-z0-9.-]*$/i.test(google)) throw Error('Review GOOGLE_IOS_CLIENT_ID in wrangler.assets.jsonc');
  return { VITE_SITE: `https://${host}`, VITE_GOOGLE_IOS: google, VITE_PHONE_PUSH: env.PHONE_PUSH === 'on' ? 'on' : '' };
}

/** public/about.html for one app. The parts marked "website only" (prices, Paddle, "add this site to your phone") are not
 *  in the phone apps: the stores sell the passes there (App Review 3.1.1, 3.1.3; Google Play payments policy), so nothing
 *  points to buying elsewhere. The website keeps them and loses only the marks. */
export function aboutPage(html, mode) {
  const plans = `<h3>Plans</h3>
<p class="note">Day, Week, Season and Crew Season passes are bought in the app (More → SkiWithMe Pass) through ${mode === 'android' ? 'Google Play' : 'the App Store'}, which shows each price before you pay. Every account can try the pass free for one day. See the <a href="/legal/refunds">refund policy</a>.</p>

`;
  const page = html.replace(/<!-- website only(: plans)? -->\n([^]*?)<!-- \/website only -->\n/g, (_, isPlans, text) => (!isPhone(mode) ? text : isPlans ? plans : ''));
  if (page === html || page.includes('website only -->')) throw Error('Review the "website only" marks in public/about.html');
  return page;
}

/** Links between the pages: inside a phone app they are plain files, which need their full name. */
export const fileLinks = (html) => html.replace(/href="(\/legal\/[a-z]+|\/about)(#[^"]*)?"/g, 'href="$1.html$2"');

/** Finish the pages of a build in `dist`; a phone app also loses the website's service worker. */
export function finishPages(dist, mode) {
  const about = join(dist, 'about.html'), page = aboutPage(readFileSync(about, 'utf8'), mode);
  writeFileSync(about, page);
  if (!isPhone(mode)) return;
  const legal = readdirSync(join(dist, 'legal')).filter((f) => f.endsWith('.html')).map((f) => join(dist, 'legal', f));
  for (const f of [about, ...legal]) writeFileSync(f, fileLinks(readFileSync(f, 'utf8')));
  rmSync(join(dist, 'sw.js'), { force: true });
}

/** A price of ours in the built code: the server's price being read (`p.price`), one put together (`$${…}`, '$' + …) or one
 *  typed out ($24.99, 24.99 USD). The store's own prices come as finished text, so a phone app has none of these. */
export const WEBSITE_PRICE = /[\w$\])]\??\.price\b|\$\$\{|(['"`])\$\1\s*(\+|\.concat)|\$\s?\d+[.,]\d\d\b|\b\d+[.,]\d\d\s?USD\b/;

/** What must never be in a phone app but is in this build of one (every phone build stops on it). */
export function websiteLeftovers(dist) {
  const found = [], look = (file, tests) => { const text = readFileSync(join(dist, file), 'utf8'); for (const [what, re] of tests) if (re.test(text)) found.push(`${file}: ${what}`); };
  for (const f of readdirSync(join(dist, 'assets')).filter((f) => f.endsWith('.js'))) {
    look(join('assets', f), [['Paddle’s checkout', /cdn\.paddle\.com|window\.Paddle|\.Checkout\b/], ['a website price', WEBSITE_PRICE], ['the service worker', /serviceWorker\.register/]]);
  }
  look('index.html', [['a website price', WEBSITE_PRICE]]);
  look('about.html', [['Paddle', /paddle/i], ['a website price', /\$\s*\d/], ['“add to home screen” help', /add (it )?to (your )?home screen/i]]);
  if (existsSync(join(dist, 'sw.js'))) found.push('sw.js: the service worker');
  return found;
}
