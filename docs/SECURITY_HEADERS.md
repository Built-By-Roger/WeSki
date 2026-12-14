# Security headers

Added for #323 (2026-12-10). Every page and static file of the app is sent with headers that tell the browser what the
page may do (map files from R2 and answers from `/api/` do not carry them). They are defined once in `worker/headers.js`
and copied into `public/_headers`: the live site serves its static files from Cloudflare's asset store, which reads
`_headers`; the Worker adds the same headers to the pages it makes itself (`serveStatic` for local runs, `smallPage` for
the sign-in and sign-out pages). `tests/headers.test.js` fails when the two differ in either direction.

| Header | Value, in short | What it does |
| --- | --- | --- |
| `Content-Security-Policy` | `frame-ancestors 'self'; object-src 'none'; base-uri 'self'` | Enforced. No other website may show the app inside a frame. The app's own legal viewer still can. |
| `Content-Security-Policy-Report-Only` | the full list below | Not enforced yet: the browser only writes a warning in its console when something would be blocked. |
| `X-Frame-Options` | `SAMEORIGIN` | The same framing rule for older browsers. |
| `Strict-Transport-Security` | one year, with sub-addresses | Browsers only ever use https for the site. |
| `X-Content-Type-Options`, `Permissions-Policy` | as before | Unchanged. |
| `Referrer-Policy` | `no-referrer` | Other sites are not told which page the visitor came from. The sign-in and sign-out pages use `same-origin`, which their form needs. |

## The full policy (report-only)

Scripts only from the app itself, Paddle (`*.paddle.com`, plus `public.profitwell.com` which Paddle's script loads when
Paddle Retain is on) and cdnjs (the Forecast pin map's library). No inline scripts anywhere (the credits page's small
script moved to `public/legal/credits.js` for this). Inline styles are allowed (the screens use `style=""`). Pictures
from the app, Paddle, OpenFreeMap (pin map) and the Map Studio's photo and shading hosts. Connections to the app,
Paddle (and ProfitWell) and OpenFreeMap; the app's two live addresses are also named with `wss://`, for the group
connection, because older iPhone Safari did not count that as the app itself. Workers from the app and `blob:` (the
pin map's library starts its workers that way). Frames: the app's own pages and Paddle's checkout.

**Adding an outside host** (a new map source, a new payment page): add it to `worker/headers.js`, copy the line into
`public/_headers`, and run `npx vitest run tests/headers.test.js` and `node tests/smoke/csp.mjs`. The first one reads the
code and styles in `src/`, `index.html` and `studio/index.html` and fails on an outside host the policy does not name.
Comments and links people tap do not count. It is a plain text search: an address put together from pieces is not seen.

**A new address for the app itself** (`routes` in `wrangler.assets.jsonc`): add it with `wss://` to `LIVE_SOCKETS` in
`worker/headers.js` and to `public/_headers`; the same test checks this.

**Waiting for the checkout trial:** scripts are allowed from all of `*.paddle.com`. Once a real checkout has shown that
only `cdn.paddle.com` is needed, narrow `script-src` to that host.

## The test site enforces it

The test site (https://skiwithme-preview.cjmcg10.workers.dev, "Test site" in `docs/DEVELOPMENT_PROCESS.md`) sends the same
headers on its pages and files, made from `worker/headers.js` by `testHeaders` in `tools/preview/testsite.js`, with the
full policy **enforced**. Every merge reaches it before a release does, so a script or picture the policy blocks is missing
there first, with a "Content Security Policy" line in the browser's console. Four differences from the live site:

- There is no report-only header: the same policy twice would only write every warning twice.
- Its own address is added to the connections with `wss://` (the policy itself names only the two live ones), so groups
  also connect in an older iPhone Safari. The live policy is not widened for it.
- Map files from R2 carry the headers here; on the live site they do not.
- Its `sw.js` is a stand-in that keeps nothing for offline use, so the app's real service worker runs under the enforced
  policy only on the live site.

`tests/testsite.test.js` fails when the test site drops a header, stops enforcing, or differs from the live policy in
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

## Turning the full policy on

Check these by hand first, with the browser's console open. Nothing that mentions "Content Security Policy" or "Report
Only" may appear. "Test site" means the check can be done there, where a blocked thing is really missing; "live" means
https://skiwithme.builtbyroger.app. Checks 2, 3 and 5 need a pass or an account, so they can only be done on the test site
once testers can sign in there (the owner's one-time setup in `docs/DEVELOPMENT_PROCESS.md`; not done yet on 2026-12-13).

| | Check | Where |
| --- | --- | --- |
| 1 | The start screen and a mountain's 3D map. | Test site, now |
| 2 | Joining a group, with the other person showing up on the map. | Test site once testers can sign in (creating a group needs a pass); until then live, after the next release (it brings the group addresses into the live policy) |
| 3 | Forecast, "Add by map pin": the map draws, also after zooming in. | Test site once testers can sign in (without a pass there is no pin button); until then live |
| 4 | A legal page, inside the app and on its own. | Test site, now |
| 5 | A real checkout, opened up to the payment form (this also settles the `cdn.paddle.com` question above). | Live. The test site's checkout uses Paddle's test account: a useful first try once testers can sign in, but the live account can load other things (Paddle Retain) |
| 6 | The Map Studio's photo and shading layers, signed in as an owner, at a mountain in each of the USA, Switzerland, France, Austria and Japan. | Live only: the Studio is off on the test site |
| 7 | Checks 1 to 5 again in Safari, and check 2 on the oldest iPhone at hand. | Each where it is done above; the oldest iPhone also on live after the next release, because the group addresses in the policy differ |

Finish with a quick look at check 1 on the live site, opened twice: its files are sent by Cloudflare's asset store, not by
the Worker, and only there does the real service worker run (from the second opening it answers for the app's files).

Then move the full policy from `content-security-policy-report-only` to `content-security-policy` in `worker/headers.js`
and `public/_headers`, and update the test in `tests/headers.test.js` that expects the report-only header.

## The phone apps

The iPhone and Android apps load the app from files inside the app (`capacitor://localhost`, `https://localhost`), not
from the website, so these headers do not reach them. The sign-in pages the Worker makes are the same everywhere.
