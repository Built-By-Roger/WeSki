// Security headers for the app's pages (#323). The same values are in public/_headers (the live site's static files);
// tests/headers.test.js fails when the two drift apart. Read docs/SECURITY_HEADERS.md before changing a host.

/** Every outside host the app loads something from, by what it loads. */
const PADDLE = 'https://*.paddle.com';                      // checkout: script (cdn), its frame (buy, sandbox-buy) and API
const PROFITWELL = 'https://public.profitwell.com';         // loaded by Paddle's script when Paddle Retain is on
const MAPLIBRE = 'https://cdnjs.cloudflare.com';            // the Forecast pin map's library and style sheet (src/forecast/pinmap.js)
const OPENFREEMAP = 'https://tiles.openfreemap.org';        // the pin map's style, tiles, sprites and letters
// Cloudflare Web Analytics (visit counts, public/legal/privacy.html): Cloudflare adds its script to the live address's
// pages itself, so it is in no file here; it reports to the site's own /cdn-cgi/rum
const CF_ANALYTICS = 'https://static.cloudflareinsights.com';
// the group connection's live addresses (wrangler.assets.jsonc): older iPhone Safari did not count wss: as part of 'self'
const LIVE_SOCKETS = 'wss://skiwithme.builtbyroger.app wss://skiwithme.cjmcg10.workers.dev';
const STUDIO_TILES = [                                      // Map Studio's aerial photos and shading (src/studio/layers.js)
  'https://imagery.nationalmap.gov', 'https://basemap.nationalmap.gov', 'https://elevation.nationalmap.gov',
  'https://wmts.geo.admin.ch', 'https://data.geopf.fr', 'https://mapsneu.wien.gv.at', 'https://cyberjapandata.gsi.go.jp',
  'https://tile.openstreetmap.org', 'https://tiles.opensnowmap.org',
];

/** The full policy, enforced (#323; tried on the test site first). Inline styles stay allowed: the screens set style="" on many elements. No inline scripts. */
export const CSP = [
  "default-src 'self'",
  `script-src 'self' ${PADDLE} ${PROFITWELL} ${MAPLIBRE} ${CF_ANALYTICS}`,
  `style-src 'self' 'unsafe-inline' ${PADDLE} ${MAPLIBRE}`,
  `img-src 'self' data: blob: ${PADDLE} ${OPENFREEMAP} ${STUDIO_TILES.join(' ')}`,
  "font-src 'self' data:",
  `connect-src 'self' ${LIVE_SOCKETS} ${PADDLE} ${PROFITWELL} ${OPENFREEMAP}`,
  // the 3D map's ground worker is a file of the app; the pin map's library starts its workers from blob: URLs
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  // the legal viewer and Map Studio's trail-map viewer frame the app's own pages; Paddle's checkout is a frame
  `frame-src 'self' ${PADDLE}`,
  "frame-ancestors 'self'",
  "manifest-src 'self'",
  "media-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // what it blocks is counted by the Worker, directive and host only (worker/cspreports.js), and listed in the daily email
  'report-uri /api/csp-report',
].join('; ');

/** Headers for every page and file of the app (lower-case names). */
export const SECURITY_HEADERS = {
  'content-security-policy': CSP,
  'x-frame-options': 'SAMEORIGIN',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'permissions-policy': 'geolocation=(self)',
  'referrer-policy': 'no-referrer',
};
