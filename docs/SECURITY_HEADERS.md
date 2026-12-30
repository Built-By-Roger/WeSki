# Security headers

Added for #323 (2026-12-10). Every page and static file of the app is sent with headers that tell the browser what the
page may do (map files from R2 and answers from `/api/` do not carry them). They are defined once in `worker/headers.js`
and copied into `public/_headers`: the live site serves its static files from Cloudflare's asset store, which reads
`_headers`; the Worker adds the same headers to the pages it makes itself (`serveStatic` for local runs, `smallPage` for
the sign-in and sign-out pages, `worker/mountainpage.js` for the mountains' public pages). `tests/headers.test.js` fails when the two differ in either direction.

| Header | Value, in short | What it does |
| --- | --- | --- |
| `Content-Security-Policy` | the full list below | Enforced: the browser blocks anything the list does not allow. No other website may show the app inside a frame; the app's own legal viewer still can. |
| `X-Frame-Options` | `SAMEORIGIN` | The same framing rule for older browsers. |
| `Strict-Transport-Security` | one year, with sub-addresses | Browsers only ever use https for the site. |
| `X-Content-Type-Options`, `Permissions-Policy` | as before | Unchanged. |
| `Referrer-Policy` | `no-referrer` | Other sites are not told which page the visitor came from. The sign-in and sign-out pages use `same-origin`, which their form needs. |

## The full policy

Scripts only from the app itself, Paddle (`*.paddle.com`, plus `public.profitwell.com` which Paddle's script loads when
Paddle Retain is on), cdnjs (the Forecast pin map's library) and `static.cloudflareinsights.com` (Cloudflare Web
Analytics, the visit counts in the privacy policy: Cloudflare adds that script to the live address's pages itself, so it is
in no file here and the test site, on `workers.dev`, does not get it; it reports to the site's own `/cdn-cgi/rum`).
No inline scripts anywhere (the credits page's small script moved to `public/legal/credits.js` for this). Inline styles are allowed
(the screens use `style=""`). Pictures
from the app, Paddle, OpenFreeMap (pin map) and the Map Studio's photo and shading hosts. Connections to the app,
Paddle (and ProfitWell) and OpenFreeMap; the app's two live addresses are also named with `wss://`, for the group
connection, because older iPhone Safari did not count that as the app itself. Workers from the app and `blob:` (the
pin map's library starts its workers that way). Frames: the app's own pages and Paddle's checkout.

**Adding an outside host** (a new map source, a new payment page): add it to `worker/headers.js`, copy the line into
`public/_headers`, and run `npx vitest run tests/headers.test.js` and `node tests/smoke/csp.mjs`. A host only the Worker
asks (from Cloudflare, where the browser's policy does not apply) or only linked to goes into `tests/csp-not-loaded.json`
with its reason instead.

## What stops a change from breaking a feature (#323)

Three guards, each for a different way a host can go missing:

| Guard | Catches | Cannot catch |
| --- | --- | --- |
| `tests/headers.test.js` (in `npm test`) | A new outside address in `src/`, `worker/`, `public/`, `index.html` or `studio/index.html` that is neither in the policy nor in `tests/csp-not-loaded.json`; an entry there that is gone from the code or is in the policy. | It is a plain text search: an address put together from pieces, or one an outside script loads by itself (Paddle's own files), is not seen. Comments and links people tap do not count. |
| `tests/smoke/server.mjs` and `tests/smoke/csp.mjs` (in `npm run smoke`, the required "Checks" job `smoke-test`) | Anything the enforced policy blocks while the app runs in headless Chrome: start screen, globe, Jay Peak's 3D map and its worker, the weather sheet and its radar, a group with two people (the WebSocket), the pass screen opening Paddle's checkout script, the legal viewer, the Forecast pin map, the legal, About and Studio pages. `server.mjs` runs the real Worker with the live headers from `public/_headers`, and fails if a page comes without the policy. | Outside servers cannot be reached in that run, so what Paddle's script, or any outside script, would load next is not seen. Screens not opened there. Safari and phones. |
| Reports from browsers (`report-uri /api/csp-report`, `worker/cspreports.js`), listed in the daily email ("Blocked by the security policy yesterday") | Anything blocked on a real visitor's page, including a third party changing its addresses without notice (Paddle moving its checkout to a new host). Seen within a day. | Only after the fact: until the fix is released, that feature stays broken for everyone. Browser add-ons also cause a few reports (their own files are left out; what they inject into the page is not). The phone apps send none (the headers do not reach them). |

`node tools/preview/csp_site.mjs` (below) adds a hand check of the test site, where outside servers answer.

**A new address for the app itself** (`routes` in `wrangler.assets.jsonc`): add it with `wss://` to `LIVE_SOCKETS` in
`worker/headers.js` and to `public/_headers`; the same test checks this.

**Waiting for the checkout trial:** scripts are allowed from all of `*.paddle.com`. Once a real checkout has shown that
only `cdn.paddle.com` is needed, narrow `script-src` to that host.

## The test site

The test site (https://skiwithme-preview.cjmcg10.workers.dev, "Test site" in `docs/DEVELOPMENT_PROCESS.md`) sends the same
headers on its pages and files, made from `worker/headers.js` by `testHeaders` in `tools/preview/testsite.js`. Every merge
reaches it before a release does, so a script or picture the policy blocks is missing there first, with a "Content
Security Policy" line in the browser's console. Four differences from the live site:

- No Cloudflare Web Analytics script (see above).
- Its own address is added to the connections with `wss://` (the policy itself names only the two live ones), so groups
  also connect in an older iPhone Safari. The live policy is not widened for it.
- Map files from R2 carry the headers here; on the live site they do not.
- Its `sw.js` is a stand-in that keeps nothing for offline use, so the app's real service worker runs under the enforced
  policy only on the live site.

`tests/testsite.test.js` fails when the test site drops a header, sends a report-only one, or differs from the live policy in
anything else. To try it on your own computer with no Cloudflare account: `node tools/preview/deploy.mjs --local`, then
`npx wrangler dev -c tools/preview/wrangler.jsonc` (the map storage is empty there, so mountains open only after their files
are put in it with `npx wrangler r2 object put ... --local -c tools/preview/wrangler.jsonc`).

## Checking it

`node tests/smoke/csp.mjs` (part of `npm run smoke`) opens the app with the full policy **enforced** and fails on any
violation, also one inside a background worker (the pin map fetches its tiles in one), and when a file of the app itself
does not load. It covers the start screen and globe, Jay Peak's 3D map, More and the legal viewer, the Forecast tab and
its pin map, the legal pages on their own, the About page and the Map Studio page. It also fails when the pin map stays
blank, when it does not load although its outside servers answered, and when its library or style address is wrong
("not found"). When one of those servers is down or too slow, it only prints a warning and the last line says the pin
map was not checked, so an outage elsewhere does not hold up a merge or a deploy. It does not open Paddle's
checkout (only the live Paddle account is set up, and opening its checkout would leave a draft sale there), join a group
(there is no group server in this test) or show the Studio's photo layers (they need an owner sign-in).

## Checking a deployed site

`node tools/preview/csp_site.mjs [address]` (test site by default; Chromium: `PW_CHROMIUM=/opt/pw-browsers/chromium` in a
cloud session) opens the site in headless Chrome with the headers it really sends and fails on anything the policy
blocks: start screen and globe, Jay Peak's 3D map and its map files, the weather sheet's radar, More and the legal viewer,
the group connection (a WebSocket to a code that does not exist), Paddle's checkout opened up to its form (the sandbox on
the test site; skipped on the live site unless `--checkout` is given, as it leaves a draft sale there), the Forecast pin
map when the screen offers it, and the legal and About pages. `--this-policy` puts the policy in `worker/headers.js` on the
site's pages instead, to try a change on the live site before its release. A report-only policy is checked too: the browser
reports what it would block.

## Turning on the full policy (#323)

Up to release 1.2.0 the live site sends the full policy as report-only, with only `frame-ancestors`, `object-src` and `base-uri`
enforced. The test site has enforced it since #438 without anything breaking. On 2026-12-15 `csp_site.mjs` passed on the
test site (checkout in Paddle's sandbox up to its form) and on the live site with `--this-policy`; the live run found the
Web Analytics script, which the policy then lacked and now names. Not tried: a real live checkout (`cdn.paddle.com` question
above), the Map Studio's photo layers signed in as an owner, Safari, and a real phone. After the release that carries it,
run `node tools/preview/csp_site.mjs https://skiwithme.builtbyroger.app`, open the live site twice (only there does the
real service worker run) and try a real checkout with the console open. To go back, a release with the full policy under
`content-security-policy-report-only` again and `frame-ancestors 'self'; object-src 'none'; base-uri 'self'` enforced.

## The phone apps

The iPhone and Android apps load the app from files inside the app (`capacitor://localhost`, `https://localhost`), not
from the website, so these headers do not reach them. The sign-in pages the Worker makes are the same everywhere.

Backups (owner, 2026-12-15): the apps' data is in the phone's own backup and moves to a new phone, except the sign-in
(`docs/PRIVACY_DATA.md`, "Phone backups"; `ios-beta/configure_android.py`, `ios-beta/configure.py`). `useLegacyBridge`
in `ios-beta/capacitor.config.json` stays: the background location plugin needs it, or location updates stop after five
minutes in the background (the plugin's README, "Android").
