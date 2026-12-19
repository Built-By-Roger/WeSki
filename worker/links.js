// Marketing source links (docs/MARKETING_LINKS.md): /get/<source> adds one tap for that source to the day's usage
// totals (worker/usage.js) and sends the visitor on: iPhone and iPad to the App Store with Apple's campaign fields,
// Android to Google Play with a referrer, anything else to the about page with both store links. Nothing about the
// visitor is kept: no address, cookie or id, only "tiktok: 14 taps on 2026-12-19".
import { countLink } from './usage.js';
import { APP_APPLE_ID } from './apple.js';
import { PACKAGE } from './google.js';
import { SECURITY_HEADERS } from './headers.js';

/** A source name: lowercase letters, digits and dashes, 1 to 32 long, not starting or ending with a dash. */
export const SOURCE_RE = /^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/;
// link previews (the app that shows the post fetches the link once to draw its card) are not taps; avoid bare app
// names (Pinterest, Slack, etc.) that also appear in real human in-app browsers
const PREVIEW_RE = /bot|crawl|spider|preview|facebookexternalhit|meta-externalagent|slack-imgproxy|whatsapp\/\d|embedly/i;
const PREFETCH_RE = /prefetch|preview|prerender/i;

/** Which store the visitor's device uses: 'apple', 'google' or 'web' (a computer, or a device we cannot tell). */
export function storeFor(ua = '') {
  if (/iPhone|iPad|iPod/.test(ua)) return 'apple';
  if (/Android/.test(ua)) return 'google';
  return 'web';
}

/** Where /get/<source> sends a device of that store. `source` is a valid name or null (then no campaign fields). */
export function linkTarget(store, source, { origin = '', providerToken } = {}) {
  if (store === 'apple') {
    const q = new URLSearchParams();
    if (source) {
      // Apple counts a campaign only with the provider token (pt); until the owner sets it, ct and mt alone do no harm
      if (/^\d{1,12}$/.test(providerToken || '')) q.set('pt', providerToken);
      q.set('ct', source); q.set('mt', '8');
    }
    return `https://apps.apple.com/app/apple-store/id${APP_APPLE_ID}${q.size ? `?${q}` : ''}`;
  }
  if (store === 'google') {
    const ref = source ? `&referrer=${encodeURIComponent(`utm_source=${source}&utm_medium=social`)}` : '';
    return `https://play.google.com/store/apps/details?id=${PACKAGE}${ref}`;
  }
  return `${origin}/about.html#get`;
}

/** GET/HEAD /get/<source>: count the tap and redirect. A name that is not valid is not counted but still redirects. */
export function linkResponse(request, url, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD', 'cache-control': 'no-store' } });
  }
  const raw = (url.pathname.match(/^\/get\/([^/]*)\/?$/)?.[1] || '').toLowerCase();
  const source = SOURCE_RE.test(raw) ? raw : null;
  const ua = request.headers.get('user-agent') || '';
  const purpose = request.headers.get('sec-purpose') || request.headers.get('purpose') || request.headers.get('x-purpose') || '';
  if (source && request.method === 'GET' && !PREVIEW_RE.test(ua) && !PREFETCH_RE.test(purpose)) countLink(source);
  const location = linkTarget(storeFor(ua), source, { origin: url.origin, providerToken: env.APPLE_PROVIDER_TOKEN });
  return new Response(null, {
    status: 302,
    headers: {
      location,
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'strict-transport-security': SECURITY_HEADERS['strict-transport-security'],
      'x-content-type-options': SECURITY_HEADERS['x-content-type-options'],
    },
  });
}
