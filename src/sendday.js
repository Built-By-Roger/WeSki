// Sending one saved ski day to Strava or Apple Health (#1056, docs/STRAVA_AND_HEALTH.md). Nothing leaves the phone without a tap:
// a button on a saved day opens a box that says what is sent, and only the button in that box sends. Strava shows only
// when our server has its two secrets, Apple Health only in an iPhone app built with it (window.SkiWithMeHealth, ios-beta/native.js).
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { GPX_HEAD, GPX_TAIL, dayTrack } from './dayfiles.js';

const WHY = {
  busy: 'Strava cannot take it right now. Try again in a few minutes.',
  big: 'This day is too big to send. Use “Export this day” instead.',
  twice: 'This day was sent a moment ago. Look in Strava before sending it again.',
  unsure: 'Strava did not answer in time. Look in Strava before sending it again.',
  scope: 'Strava was connected without the permission to add activities. Connect again and leave that box ticked.',
  expired: 'Connecting Strava took too long. Try again.',
};
const why = (code) => t(WHY[code] || 'Strava did not take it. Try again later, or use “Export this day”.');

/** Only a day this phone tracked itself: an imported one came from another app, which may have sent it already. */
export const canSend = (s) => !!(s && !s.active && !s.sim && !s.imported && !s.origin && s.points?.length > 1);

/** The day as Strava gets it: positions, heights and times, without our own marks. */
export const stravaGpx = (s, geo, name) => GPX_HEAD.replace(/ xmlns:swm="[^"]*"/, '') + dayTrack(s, geo, name, true) + GPX_TAIL;

/** The day as Apple Health gets it: start, end, downhill metres and the route as [time, lat, lon, height]. */
export const healthDay = (s, geo, sport) => ({
  id: s.id, sport, start: s.points[0][0], end: s.points[s.points.length - 1][0], distance: Math.round(s.stats.skiDist || 0),
  route: s.points.map(([at, x, y, z]) => { const [lat, lon] = geo.toLatLon(x, y); return [at, +lat.toFixed(6), +lon.toFixed(6), +z.toFixed(1)]; }),
});

/**
 * ctx: {sessions, place(s): resolves {geo, name} of a day's mountain, acct: src/account.js, saved(): saved days changed,
 * redraw(), toast(text), modal(html), closeModal(), signIn(): opens the sign-in screen, rides(): 'ski' or 'board',
 * native(): the apps' own web sign-in {open(url)} or null, health(): Apple Health {save(day)} or null}.
 */
export function createSendDay(ctx) {
  let busy = '';                // `${where}:${day id}` while one is on its way
  const links = new Map();      // the Strava activities of this visit, for "View on Strava"
  const strava = () => !!ctx.acct.config().strava, linked = () => !!ctx.acct.account()?.strava;
  const box = (title, body, close = t('Cancel')) => ctx.modal(`<div class="modal-box"><h2>${esc(title)}</h2>${body}<button class="btn alt" data-act="modal-cancel">${esc(close)}</button></div>`);
  const p = (text) => `<p>${esc(text)}</p>`;
  const button = (act, text, id = '', extra = '') => `<button class="btn" data-act="${esc(act)}" data-id="${esc(id)}" data-v="${esc(extra)}">${esc(text)}</button>`;
  /** One button per sport, the skier's own look first: the tap that sends also says which it was. */
  const sports = (act, id, ski, board) => {
    const both = [button(act, ski, id, 'ski'), button(act, board, id, 'board')];
    return (ctx.rides() === 'board' ? both.reverse() : both).join('');
  };
  const off = () => `<button class="btn outline" data-act="send-strava-off">${esc(t('Disconnect Strava'))}</button>`;
  const privacy = () => `<p class="note"><a href="/legal/privacy" target="_blank" rel="noopener">${esc(t('Privacy policy'))}</a></p>`;
  const WHAT = () => t('It holds your exact track, heights and times and the mountain’s name, and can show where you started and ended, such as your home or hotel.');

  function askStrava(id) {
    if (!ctx.acct.signedIn()) {
      box(t('Connect Strava'), `${p(t('The connection to Strava is kept with your free SkiWithMe account, so sign in first.'))}${button('send-signin', t('Sign in'))}`);
    } else if (!linked()) {
      box(t('Connect Strava'), `${p(t('When you tap Send on a saved day, that day goes through our server to Strava. Our server does not keep it.'))}${p(WHAT())}
        ${p(t('SkiWithMe can only add days. It cannot see your own activities on Strava.'))}
        ${p(t('We keep only the key Strava gives us, with your account. “Disconnect Strava” in your ski days deletes it at once and tells you when it is done.'))}
        ${privacy()}
        <button class="strava-connect" data-act="send-strava-link" data-id="${esc(id)}"><img src="/icons/strava-connect.svg" alt="${esc(t('Connect with Strava'))}" width="237" height="48"></button>`);
    } else {
      box(t('Send this day to Strava?'), `${p(WHAT())}${p(t('Who can see it there is set in your Strava account.'))}${sports('send-strava-go', id, t('Send as skiing'), t('Send as snowboarding'))}${off()}`);
    }
  }

  /** The end of connecting, with what Strava sent back; day: the one to go on with (in the apps, which stay open). */
  async function finish(code, state, day = '') {
    // back on the website the start screen is open, which covers toasts
    const say = (text) => box('Strava', p(text), t('Close'));
    if (!code || code === 'no') { say(t('Strava was not connected.')); return; }
    const r = await ctx.acct.postJson('/api/strava/finish', { code, state });
    if (!r.ok) { say(why(r.error)); return; }
    await ctx.acct.refreshMe();
    ctx.redraw();
    if (day) askStrava(day); else say(t('Strava is connected. Open the saved day and tap Send to Strava.'));
  }

  async function link(day) {
    const native = ctx.native(), r = await ctx.acct.postJson('/api/strava/connect', { app: !!native });
    if (!r.url) { if (r.error === 'signed_out') { await ctx.acct.refreshMe(); askStrava(day); } else ctx.toast(why(r.error)); return; }
    if (!native) { location.assign(r.url); return; }
    ctx.closeModal();
    const q = await native.open(r.url);      // null: closed without an answer
    await finish(q?.get('strava'), q?.get('st'), day);
  }

  /** Marks the day on this phone, so that it is not sent again. */
  async function mark(id, where) {
    const s = await ctx.sessions.get(id);
    if (!s) return;
    s[where] = Date.now();
    await ctx.sessions.put(s);
    await ctx.saved();
  }

  /** Runs one send at a time; a second tap, or a day sent already, does nothing. */
  async function once(where, id, send) {
    if (busy) return;
    busy = `${where}:${id}`;
    ctx.closeModal(); ctx.redraw();
    try {
      const s = await ctx.sessions.get(id);
      if (!canSend(s) || s[where]) return;
      await send(s);
    } finally { busy = ''; ctx.redraw(); }
  }

  const toStrava = (id, sport) => once('strava', id, async (s) => {
    const { geo, name } = await ctx.place(s);
    let r = await ctx.acct.postJson('/api/strava/send', { day: s.id, sport, name, gpx: stravaGpx(s, geo, name) });
    if (r.error === 'link') { await ctx.acct.refreshMe(); askStrava(id); return; }
    if (!r.ok) { ctx.toast(why(r.error)); return; }
    // Strava works on the file for a few seconds
    for (let i = 0; i < 8 && r.state === 'wait' && r.id; i++) {
      await new Promise((ok) => { setTimeout(ok, 1500); });
      const now = await fetch(`/api/strava/upload/${r.id}`, { cache: 'no-store' }).then((x) => x.json()).catch(() => null);
      if (now?.state) r = { ...now, id: r.id };
    }
    if (r.state === 'failed') { ctx.toast(why()); return; }
    if (r.activity) links.set(id, r.activity);
    await mark(id, 'strava');
    ctx.toast(r.state === 'twice' ? t('Strava already had this day.') : r.state === 'done' ? t('Sent to Strava') : t('Strava has the day and is still working on it. It shows there soon.'));
  });

  const toHealth = (id, sport) => once('health', id, async (s) => {
    const { geo } = await ctx.place(s);
    try { await ctx.health().save(healthDay(s, geo, sport)); } catch (e) {
      ctx.toast(e?.code === 'DENIED' ? t('Apple Health did not allow it. In the Health app, tap your picture, then Apps, then SkiWithMe.') : t('The day could not be saved in Apple Health.'));
      return;
    }
    await mark(id, 'health');
    ctx.toast(t('Saved in Apple Health'));
  });

  const actions = {
    'send-strava': ({ id }) => askStrava(id),
    'send-strava-link': ({ id }) => link(id),
    'send-strava-go': ({ id, v }) => toStrava(id, v),
    'send-strava-off': async () => {
      const r = await ctx.acct.postJson('/api/strava/disconnect');
      if (r.ok) { await ctx.acct.refreshMe(); ctx.closeModal(); ctx.redraw(); }
      ctx.toast(r.ok ? t('Strava is disconnected, and our key to it is deleted.') : t('Check your connection and try again.'));
    },
    'send-health': ({ id }) => box(t('Save this day to Apple Health?'), `${p(t('It is saved as a workout on this iPhone: start, end, downhill distance and your route. Nothing goes to us, no calories are guessed, and SkiWithMe never reads your health data.'))}${sports('send-health-go', id, t('Save as skiing'), t('Save as snowboarding'))}`),
    'send-health-go': ({ id, v }) => toHealth(id, v),
    'send-signin': () => { ctx.closeModal(); ctx.signIn(); },
  };

  const one = (where, act, s, todo, doing, done) => {
    const text = busy === `${where}:${s.id}` ? doing : s[where] ? done : todo;
    return `<button class="btn outline" data-act="${esc(act)}" data-id="${esc(s.id)}" ${busy || s[where] ? 'disabled' : ''}>${esc(text)}</button>`;
  };
  return {
    finish,
    /** Handles one of this file's buttons; false when the button is not ours. */
    act(name, data) {
      if (!Object.hasOwn(actions, name)) return false;
      Promise.resolve(actions[name](data)).catch((e) => { console.warn('send day', e); ctx.toast(t('Check your connection and try again.')); });
      return true;
    },
    /** The buttons on a saved day. */
    buttons(s) {
      if (!canSend(s)) return '';
      const activity = links.get(s.id);
      return (strava() ? one('strava', 'send-strava', s, t('Send to Strava'), t('Sending to Strava…'), t('Sent to Strava')) : '')
        + (activity ? `<p class="note"><a href="https://www.strava.com/activities/${esc(activity)}" target="_blank" rel="noopener noreferrer"><b>${esc(t('View on Strava'))}</b></a></p>` : '')
        + (ctx.health() ? one('health', 'send-health', s, t('Save to Apple Health'), t('Saving to Apple Health…'), t('Saved in Apple Health')) : '');
    },
    /** In History, while Strava is connected. */
    card: () => (linked() ? `<div class="card"><h3>Strava</h3><p class="sub" style="margin-top:0">${esc(t('Connected. Days are sent only when you tap Send on one.'))}</p>${off()}</div>` : ''),
  };
}
