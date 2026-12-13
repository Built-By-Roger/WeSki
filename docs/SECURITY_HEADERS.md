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

Check these by hand first, on https://skiwithme.builtbyroger.app with the browser's console open. Nothing that mentions
"Content Security Policy" or "Report Only" may appear:

1. The start screen and a mountain's 3D map.
2. Joining a group, with the other person showing up on the map.
3. Forecast, "Add by map pin": the map draws, also after zooming in.
4. A legal page, inside the app and on its own.
5. A real checkout, opened up to the payment form (this also settles the `cdn.paddle.com` question above).
6. The Map Studio's photo and shading layers, signed in as an owner, at a mountain in each of the USA, Switzerland,
   France, Austria and Japan.
7. Steps 1 to 5 again in Safari, and step 2 on the oldest iPhone at hand.

Then move the full policy from `content-security-policy-report-only` to `content-security-policy` in `worker/headers.js`
and `public/_headers`, and update the test in `tests/headers.test.js` that expects the report-only header.

## The phone apps

The iPhone and Android apps load the app from files inside the app (`capacitor://localhost`, `https://localhost`), not
from the website, so these headers do not reach them. The sign-in pages the Worker makes are the same everywhere.
