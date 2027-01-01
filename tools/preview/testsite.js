// What keeps the preview a test site (#426): its accounts, groups and purchases run the live server's code
// (worker/index.js) with the settings made here. Only the settings named here get through, so a live key or the map
// bucket added to the preview by mistake is never used.
import { EMAIL_RE, normEmail } from '../../worker/accounts.js';
import { CSP, SECURITY_HEADERS } from '../../worker/headers.js';

/** Requests the live server's code answers here, with the preview's own stores. Everything else (the Map Studio, the
 *  usage pages, map help, App Store and Google Play purchases) stays off. */
const OWN = [
  /^\/api\/(config|me|consent|trial|crew|settings)$/, /^\/api\/auth\/[a-z-]+(\/[a-z-]+)?$/, /^\/api\/account\/delete$/, /^\/api\/pass\/upgrade$/,
  /^\/api\/paddle\/webhook$/, /^\/api\/groups(\/|$)/, /^\/api\/family(\/|$)/, /^\/api\/strava\//,
];
export const ownRoute = (path) => OWN.some((re) => re.test(path));

/** The people who may get email from the preview: the TEST_EMAILS secret, separated by commas. */
export const testers = (env) => String(env.TEST_EMAILS || '').split(',').map(normEmail).filter((e) => EMAIL_RE.test(e));

/** Paddle's settings, only when every one of them is for Paddle's test account (the sandbox); else none at all. */
export function sandboxPaddle(env) {
  const ok = env.PADDLE_ENV === 'sandbox' && /^test_/.test(env.PADDLE_CLIENT_TOKEN || '')
    && (!env.PADDLE_API_KEY || /^pdl_sdbx_/.test(env.PADDLE_API_KEY));
  if (!ok) return { PADDLE_ENV: 'sandbox' };
  return {
    PADDLE_ENV: 'sandbox', PADDLE_CLIENT_TOKEN: env.PADDLE_CLIENT_TOKEN, PADDLE_PRICES: env.PADDLE_PRICES,
    PADDLE_WEBHOOK_SECRET: env.PADDLE_WEBHOOK_SECRET, PADDLE_API_KEY: env.PADDLE_API_KEY,
  };
}

/** The settings the live server's code gets. No map bucket: nothing in that code can change a map from here. */
export function testEnv(env) {
  const list = testers(env);
  const mail = list.length ? { RESEND_API_KEY: env.RESEND_API_KEY, BREVO_API_KEY: env.BREVO_API_KEY, MAIL_FROM: env.MAIL_FROM } : {};
  // Sign in with Apple and Google (#625): the same ids as the live site, and only testers' confirmed emails get in
  // (SIGNIN_ONLY, checked in worker/index.js), so the test site's accounts stay the testers'.
  const signin = {
    APPLE_SERVICES_ID: env.APPLE_SERVICES_ID, APPLE_TEAM_ID: env.APPLE_TEAM_ID, APPLE_KEY_ID: env.APPLE_KEY_ID,
    APPLE_SIGNIN_KEY: env.APPLE_SIGNIN_KEY, GOOGLE_WEB_CLIENT_ID: env.GOOGLE_WEB_CLIENT_ID, GOOGLE_IOS_CLIENT_ID: env.GOOGLE_IOS_CLIENT_ID,
    SIGNIN_ONLY: list,
  };
  return { ACCOUNTS: env.ACCOUNTS, GROUPS: env.GROUPS, RESORTLOG: env.RESORTLOG, IP_SALT: env.IP_SALT, PAYWALL: 'on',
    STRAVA_CLIENT_ID: env.STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET: env.STRAVA_CLIENT_SECRET, ...signin, ...mail, ...sandboxPaddle(env) };
}

/**
 * Weather and history on the test site (#555) run this branch's own code: the resort list from the site's own files,
 * the second forecast models and the snow analysis from the test site's copies in R2 (preview/forecast/models/ and
 * preview/forecast/snow/, read only) and no history stores (nothing is recorded here; the history is what outside
 * sources measured).
 */
export const weatherEnv = (env) => ({ RESORTLOG: env.RESORTLOG, IP_SALT: env.IP_SALT, ASSETS: env.ASSETS, MAPS: env.MAPS, MODELS_PREFIX: 'preview/forecast/models', SNOW_PREFIX: 'preview/forecast/snow' });
// lift and run status (#656) and the avalanche level (#1055) too: they only read public feeds, so the branch's own code can answer
export const weatherRoute = (method, path) => method === 'GET' && (path === '/api/weather' || /^\/api\/(history|lift-status|avalanche|snowmap)\/[a-z0-9-]{1,40}$/.test(path));

/** The same for the stores themselves, without email: a report about a group member would go to our real inbox. */
export const storeEnv = (env) => ({ ...testEnv(env), RESEND_API_KEY: undefined, BREVO_API_KEY: undefined, MAIL_FROM: undefined });

/** The accounts store: as storeEnv, plus the family consent's confirmation email (#534), which goes to testers only
 *  and five minutes after agreeing (a day on the live site), so a tester sees it in one sitting. */
export function accountsEnv(env) {
  const list = testers(env);
  const mail = list.length && env.RESEND_API_KEY && env.MAIL_FROM ? { key: env.RESEND_API_KEY, from: env.MAIL_FROM, only: list } : undefined;
  return { ...storeEnv(env), FAMILY_MAIL: mail, FAMILY_CONFIRM_MS: String(5 * 60 * 1000) };
}

/** A sign-in request for someone who is not a tester is answered here (no email goes out); null lets it through. */
export async function refuseSignIn(request, env) {
  let email = '';
  try { email = normEmail(JSON.parse(await request.clone().text())?.email); } catch { /* the server's own check answers */ }
  if (!EMAIL_RE.test(email) || testers(env).includes(email)) return null;
  return new Response(JSON.stringify({ error: 'This is the test site. Only testers can sign in here.' }),
    { status: 403, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

/** The live site's security headers (#323), so a blocked script or picture shows up here before a release. The policy
 *  names the live site's group addresses; this site's own is added here (older iPhone Safari does not count it as 'self'). */
export const testHeaders = (url) => ({
  ...SECURITY_HEADERS,
  'content-security-policy': CSP.replace("connect-src 'self'", `$& ${url.origin.replace(/^http/, 'ws')}`),
});

const BADGE = '<div translate="no" style="position:fixed;z-index:2147483647;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);'
  + 'padding:1px 10px;border-radius:0 0 8px 8px;background:#f59e0b;color:#1a1200;font:700 11px/1.5 system-ui,sans-serif;pointer-events:none">TEST SITE</div>';

/** A page of the app with "TEST SITE" on it, and "TEST" in its title and in its name on an iPhone's home screen. */
export function markPage(html) {
  if (!/<title>/.test(html) || !/<body[^>]*>/.test(html)) throw new Error('page without a title or body: it cannot be marked as the test site');
  return html.replace('<title>', '<title>TEST: ').replace('apple-mobile-web-app-title" content="', '$&TEST ').replace(/<body[^>]*>/, (b) => b + BADGE);
}
