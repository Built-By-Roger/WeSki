// Notifications for the iPhone and Android apps (issue #1057, docs/POWDER_ALERTS.md): straight to Apple's push service (APNs)
// and Google's (FCM), with keys only an owner can make. Without a key its app does not offer the switch.
// Unlike web push the text is not encrypted: Apple or Google shows it, so it holds only the mountain and the snow.
import { appleJwt } from './signin.js';
import { googleToken, serviceKey, PACKAGE } from './google.js';

const FCM_SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
const SEND_MS = 10e3;
export const APNS_TOKEN_MS = 40 * 60e3;   // Apple: a new one at most every 20 minutes, none older than an hour

/** The secrets as {apns: {key, kid, team} | null, fcm: {text, project} | null}. */
export function appKeys(env) {
  const id = (v) => /^[A-Z0-9]{10}$/.exec(String(v || '').trim())?.[0];
  const kid = id(env?.APNS_KEY_ID), team = id(env?.APNS_TEAM_ID), google = serviceKey(env?.FCM_KEY);
  return {
    apns: kid && team && /BEGIN PRIVATE KEY/.test(env.APNS_KEY || '') ? { key: env.APNS_KEY, kid, team } : null,
    fcm: /^[a-z0-9-]{4,40}$/.test(google?.project_id || '') ? { text: env.FCM_KEY, project: google.project_id } : null,
  };
}

export const apnsJwt = (k, now = Date.now()) => appleJwt(k.key, k.kid, { iss: k.team, iat: Math.floor(now / 1000) });

const TOKEN = { ios: /^[0-9a-f]{32,400}$/i, android: /^[\w:.-]{50,1000}$/ };
const TEXT_MAX = 200, NAME_MAX = 100;
const clean = (s, max) => (typeof s === 'string' && s.trim() && s.length <= max ? s.replace(/\p{C}/gu, ' ') : null);

/** What an app sends about itself, checked: {sub, words}, or null. The address is kept as "apns:<token>" or "fcm:<token>" where a
 *  browser has its own; words is the text the message is made from, as the phone put it in its language. */
export function cleanApp(app, ids) {
  const w = app?.words, title = clean(w?.title, NAME_MAX), line = clean(w?.line, TEXT_MAX);
  if (!Object.hasOwn(TOKEN, String(app?.platform)) || typeof app.token !== 'string' || !TOKEN[app.platform].test(app.token)) return null;
  if (!title || !line || !/^[a-z]{2}$/.test(w.lang || '') || !['metric', 'imperial'].includes(w.units)) return null;
  const names = {};
  for (const id of ids) if (!(names[id] = clean(w.names?.[id], NAME_MAX))) return null;
  const ios = app.platform === 'ios';
  return { sub: { endpoint: ios ? `apns:${app.token.toLowerCase()}` : `fcm:${app.token}`, p256dh: '', auth: '' }, words: { title, line, lang: w.lang, units: w.units, names } };
}

const snowText = (cm, units) => (units === 'imperial' ? `${(cm / 2.54).toFixed(cm < 25.4 ? 1 : 0)} in` : `${Math.round(cm)} cm`);
/** {title, body}. It names the day, never "tomorrow": a phone that was off may show it after midnight. */
export function appText(words, id, cm, morning) {
  const day = new Intl.DateTimeFormat(words.lang, { weekday: 'long', timeZone: 'UTC' }).format(Date.parse(`${morning}T00:00:00Z`));
  const fill = [words.names[id] ?? '', snowText(cm, words.units), day];
  return { title: words.title, body: words.line.replace(/\{([012])\}/g, (_, n) => fill[n]) };
}

/** What each service needs for one mountain's messages: Apple's token is handed in (one for the whole run), Google's is asked for. */
export async function appAuth(env, people, { bearer = null, now = Date.now(), fetchFn = fetch } = {}) {
  const { fcm } = appKeys(env);
  const wanted = fcm && people.some((p) => p.endpoint.startsWith('fcm:'));
  return { apns: bearer, fcm: wanted ? await googleToken(fcm.text, FCM_SCOPE, fetchFn, now).catch(() => null) : null, project: fcm?.project };
}

const APNS_GONE = ['BadDeviceToken', 'DeviceTokenNotForTopic', 'ExpiredToken', 'Unregistered'];
// Answers about our own key, not about the phone's address. Apple gives them as reasons; Google as a status without an FCM code.
const APNS_OURS = ['BadCertificate', 'BadCertificateEnvironment', 'BadEnvironmentKeyIdInToken', 'ExpiredProviderToken', 'InvalidProviderToken', 'MissingProviderToken', 'UnrelatedKeyIdInToken'];
const FCM_OURS = ['UNAUTHENTICATED', 'PERMISSION_DENIED'];
const outcome = (status, gone, ourKey) => (status >= 200 && status < 300 ? 'sent' : gone ? 'gone' : ourKey || status === 429 || status >= 500 ? 'later' : 'refused');

/** Send one message to one app; the same answers as sendPush (worker/webpush.js). Never throws. When the service does not
 *  accept our key, the answer is 'later' and auth.rejected says why. */
export async function sendApp(auth, person, { id, cm, morning, ttlS, now = Date.now(), fetchFn = fetch }) {
  try {
    const [, kind, token] = /^(apns|fcm):(.+)$/.exec(person.endpoint);
    if (!auth[kind]) return 'later';
    const { title, body } = appText(JSON.parse(person.words), id, cm, morning), data = { resort: id, day: morning }, tag = `powder-${id}`;
    const post = (url, headers, content) => fetchFn(url, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(SEND_MS),
      headers: { authorization: `${kind === 'apns' ? 'bearer' : 'Bearer'} ${auth[kind]}`, 'content-type': 'application/json', 'user-agent': 'weski-build', ...headers }, body: JSON.stringify(content) });
    if (kind === 'apns') {
      const res = await post(`https://api.push.apple.com/3/device/${token}`,
        { 'apns-topic': PACKAGE, 'apns-push-type': 'alert', 'apns-priority': '10', 'apns-expiration': String(Math.floor(now / 1000) + ttlS), 'apns-collapse-id': tag },
        { aps: { alert: { title, body }, sound: 'default' }, ...data });
      const { reason } = res.ok ? {} : await res.json().catch(() => ({}));
      const ourKey = APNS_OURS.includes(reason);
      if (ourKey) auth.rejected = reason;
      return outcome(res.status, res.status === 410 || APNS_GONE.includes(reason), ourKey);
    }
    const res = await post(`https://fcm.googleapis.com/v1/projects/${auth.project}/messages:send`, {},
      { message: { token, data, android: { priority: 'HIGH', ttl: `${ttlS}s`, notification: { title, body, tag, channel_id: 'powder' } } } });
    const error = res.ok ? null : (await res.json().catch(() => null))?.error;
    const codes = (error?.details ?? []).map((d) => d.errorCode).filter(Boolean), ourKey = !codes.length && FCM_OURS.includes(error?.status);
    if (ourKey) auth.rejected = error.status;
    return outcome(res.status, codes.includes('UNREGISTERED') || codes.includes('SENDER_ID_MISMATCH'), ourKey);
  } catch { return 'later'; }
}
