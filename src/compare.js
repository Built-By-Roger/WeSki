// Comparing totals inside a group (issue #1015): vertical, runs and ski days, today and this season. Off until the member
// switches it on for this group; only members who show theirs see the others' (the server decides that, worker/room.js).
// Never a speed. The numbers come from src/badges.js; src/main.js calls sync() now and then.
import { t } from './i18n.js';
import { esc, hexColor } from './safetext.js';
import { localTime, totalsOf } from './badges.js';

export const SEND_EVERY_MS = 60 * 1000;  // new numbers go out at most this often
const AGAIN_MS = 10 * 1000;              // a message that seems lost is said again after this

/** The table's rows for 'today' or 'season', most vertical first. Totals sent on an earlier day at the mountain say
 *  nothing about today: those cells are null. now, and each member's totals.at, are the server's time. */
export function compareRows(members, span, now, tz) {
  const today = localTime(now, tz).day;
  return (members || []).filter((m) => m.totals).map((m) => {
    const x = m.totals, old = span === 'today' && localTime(x.at, tz).day !== today;
    const cell = (k) => (old || !Number.isFinite(x[span]?.[k]) ? null : x[span][k]);
    return { id: m.id, name: m.name, color: m.color, v: cell('v'), r: cell('r'), d: span === 'season' ? cell('d') : null };
  }).sort((a, b) => (b.v ?? -1) - (a.v ?? -1) || String(a.name).localeCompare(String(b.name)));
}

/**
 * ctx: {prefs, age(): true when known to be under 18 (no card), false when known to be an adult (only then is anything sent), null when unknown, group(): the open group or null, myId(), place(), days(): session summaries or null while loading,
 * live(): summary of the day being recorded or null, fmtVert(m)}.
 */
export function createCompare(ctx) {
  let span = 'today', sent = { at: 0, sig: '' }, offAt = 0;
  const on = () => { const g = ctx.group(); return !!g && ctx.age() === false && ctx.prefs.get('compare', null) === g.code; };
  const usable = (g) => g?.state && !g.state.kid && !g.state.waiting;
  const mine = (g) => g.state.members.find((m) => m.id === ctx.myId())?.totals;

  /** Send my totals when they changed, or take them back when the switch is off (also when it was turned off offline). */
  function sync(now = Date.now()) {
    const g = ctx.group();
    if (!usable(g) || g.status !== 'online') return;
    if (!on()) {
      if (mine(g) && now - offAt > AGAIN_MS && g.client.send({ t: 'totals', on: false })) offAt = now;
      return;
    }
    const wait = mine(g) ? SEND_EVERY_MS : AGAIN_MS, days = ctx.days(), place = ctx.place();
    if (!days || now - sent.at < wait) return;
    const live = ctx.live(), today = localTime(now, place?.tz).day;
    const body = totalsOf(live ? [...days, live] : days, today, place?.lat < 0), sig = JSON.stringify([g.code, today, body]);
    if (mine(g) && sig === sent.sig) { sent.at = now; return; }   // looked at: not worked out again every second
    if (g.client.send({ t: 'totals', on: true, ...body })) sent = { at: now, sig };
  }

  function set(want) {
    const g = ctx.group();
    if (!usable(g)) return;
    ctx.prefs.set('compare', want ? g.code : null);
    offAt = 0;
    sent = { at: 0, sig: '' };
    sync();
  }

  /** The card in the Group panel. */
  function card() {
    const g = ctx.group();
    if (!usable(g) || ctx.age() === true) return '';
    const yes = on(), season = span === 'season';
    // my own numbers only count as shown once the group has them; after switching off nothing is drawn from an old state
    const rows = yes ? compareRows(g.state.members, span, Date.now() - (g.skew || 0), ctx.place()?.tz) : [];
    const cell = (v) => (v == null ? '–' : String(+v));
    const table = rows.length ? `<div class="seg" role="group" aria-label="${t('Period')}">${[['today', t('Today')], ['season', t('This season')]].map(([k, l]) => `<button data-act="cmp-span" data-v="${k}" class="${span === k ? 'on' : ''}" aria-pressed="${span === k}">${l}</button>`).join('')}</div>
      <table class="cmp"><thead><tr><th scope="col">${t('Name')}</th><th scope="col">${t('Vertical')}</th><th scope="col">${t('Runs')}</th>${season ? `<th scope="col">${t('Days')}</th>` : ''}</tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row"><i style="background:${hexColor(r.color)}"></i><span translate="no">${esc(r.name)}</span>${r.id === ctx.myId() ? ` <span class="tag">${t('you')}</span>` : ''}</th><td>${r.v == null ? '–' : esc(ctx.fmtVert(r.v))}</td><td>${cell(r.r)}</td>${season ? `<td>${cell(r.d)}</td>` : ''}</tr>`).join('')}</tbody></table>
      ${rows.some((r) => r.id !== ctx.myId()) ? '' : `<p class="note">${t('No one else shows their totals yet.')}</p>`}` : yes ? `<p class="note">${t('Your totals appear here once the group has them.')}</p>` : '';
    return `<div class="card"><h3>${t('Compare with friends')}</h3><div class="rowf"><div class="grow"><b>${t('Show my totals to this group')}</b><div class="sub" id="cmp-why">${t('Members who show theirs too see your vertical, runs and ski days, today and this season. No speed.')}</div></div><label class="switch"><input type="checkbox" id="f-compare" aria-label="${t('Show my totals to this group')}" aria-describedby="cmp-why" ${yes ? 'checked' : ''} /><i></i></label></div>
      ${table}
      <p class="note">${yes ? t('Switch it off and your numbers disappear for the others. They are deleted when you leave or the group ends.') : t('Off: nothing is sent, and you do not see the others’ totals.')}</p></div>`;
  }

  return {
    on, set, sync, card,
    span(v) { span = v === 'season' ? 'season' : 'today'; },
    /** A group left or ended: the next one starts with the switch off, also the same one joined again. */
    forget(code) { if (ctx.prefs.get('compare', null) === code) ctx.prefs.set('compare', null); },
    /** What the card depends on, for the panel's "did anything change" check. */
    sig: () => { const g = ctx.group(); return [on(), span, g?.state?.members.map((m) => m.totals && [m.totals.today, m.totals.season])]; },
  };
}
