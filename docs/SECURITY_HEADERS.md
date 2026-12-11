# Security headers

Added for #323 (2026-12-10). Every page and file of the app is sent with headers that tell the browser what the page
may do. They are defined once in `worker/headers.js` and copied into `public/_headers`: the live site serves its static
files from Cloudflare's asset store, which reads `_headers`; the Worker adds the same headers to the pages it makes
itself (`serveStatic` for local runs, `smallPage` for the sign-in and sign-out pages). `tests/headers.test.js` fails
when the two differ.

| Header | Value, in short | What it does |
| --- | --- | --- |
| `Content-Security-Policy` | `frame-ancestors 'self'; object-src 'none'; base-uri 'self'` | Enforced. No other website may show the app inside a frame. The app's own legal viewer still can. |
| `Content-Security-Policy-Report-Only` | the full list below | Not enforced yet: the browser only writes a warning in its console when something would be blocked. |
| `X-Frame-Options` | `SAMEORIGIN` | The same framing rule for older browsers. |
| `Strict-Transport-Security` | one year, with sub-addresses | Browsers only ever use https for the site. |
| `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | as before | Unchanged. |

## The full policy (report-only)

Scripts only from the app itself, Paddle (`*.paddle.com`, plus `public.profitwell.com` which Paddle's script loads when
Paddle Retain is on) and cdnjs (the Forecast pin map's library). No inline scripts anywhere (the credits page's small
script moved to `public/legal/credits.js` for this). Inline styles are allowed (the screens use `style=""`). Pictures
from the app, Paddle, OpenFreeMap (pin map) and the Map Studio's photo and shading hosts. Connections to the app,
Paddle and OpenFreeMap. Workers from the app and `blob:` (the pin map's library starts its workers that way). Frames:
the app's own pages and Paddle's checkout.

**Adding an outside host** (a new map source, a new payment page): add it to `worker/headers.js`, copy the line into
`public/_headers`, and run `npx vitest run tests/headers.test.js` and `node tests/smoke/csp.mjs`.

## Checking it

`node tests/smoke/csp.mjs` (part of `npm run smoke`) opens the app with the full policy **enforced** and fails on any
violation: the start screen and globe, Jay Peak's 3D map, More and the legal viewer, the Forecast tab and its pin map,
the legal pages on their own, the About page and the Map Studio page. It does not open Paddle's checkout (only the live
Paddle account is set up, and opening its checkout would leave a draft sale there) or the Studio's photo layers (they
need an owner sign-in).

## Turning the full policy on

Once a real checkout has been opened on the live site with the browser's console open and no "Report Only" warning
appears (and the Studio's photo layers have been shown once), move the full policy from `content-security-policy-report-only`
to `content-security-policy` in `worker/headers.js` and `public/_headers`.

## The phone apps

The iPhone and Android apps load the app from files inside the app (`capacitor://localhost`, `https://localhost`), not
from the website, so these headers do not reach them. The sign-in pages the Worker makes are the same everywhere.
