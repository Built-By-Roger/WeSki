// The badge screens (issue #1015): a row at the top of History, the list of badges, the badges a saved day brought, and
// one short notice after a day is saved. The rules are in src/badges.js; everything is worked out on the phone.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { TIERS, badgeState, badgesFrom, sessionSummary } from './badges.js';

const svg = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  days: svg('<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/><path d="m9 15 2.200 2.200L15.300 13"/>'),
  vert: svg('<path d="M2.500 19.500 9 8l4 6.500L15.500 11l6 8.500z"/><path d="M18.500 3v5.500M16.300 6.300l2.200 2.200 2.200-2.200"/>'),
  runs: svg('<path d="M15 3c-8 3-8 5 0 8s8 6-4 10"/><path d="M4 21h3M17.500 21H20"/>'),
  mountains: svg('<path d="M2 19 8 8.500l3.500 6L15.500 6 22 19z"/><path d="m13.700 10 1.800 1.500L17.300 10"/>'),
  countries: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5.500 5.500 5.500 12.500 0 18M12 3c-5.500 5.500-5.500 12.500 0 18"/>'),
  early: svg('<path d="M3 18.500h18M6.500 18.500a5.500 5.500 0 0 1 11 0"/><path d="M12 5v4M4.800 10.300l2 1.700M19.200 10.300l-2 1.700"/>'),
  full: svg('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.700M12 18.800v2.700M2.500 12h2.700M18.800 12h2.700M5.300 5.300l1.900 1.900M16.800 16.800l1.900 1.900M18.700 5.300l-1.900 1.900M7.200 16.800l-1.900 1.900"/>'),
  row: svg('<circle cx="5" cy="12" r="2.500"/><circle cx="12" cy="12" r="2.500"/><circle cx="19" cy="12" r="2.500"/><path d="M7.500 12h2M14.500 12h2"/>'),
  seasons: svg('<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250 3.800 16.750"/><path d="m9.500 4.500 2.500 2 2.500-2M9.500 19.500l2.500-2 2.500 2"/>'),
  dist: svg('<circle cx="6" cy="18.500" r="2.200"/><circle cx="18" cy="5.500" r="2.200"/><path d="M8.200 18.500H15a3.200 3.200 0 0 0 0-6.500H9a3.200 3.200 0 0 1 0-6.500h6.800"/>'),
};
const NAMES = {
  days1: 'First ski day', days5: 'Warmed up', days10: 'Regular guest', days25: 'Snow lover', days50: 'Winter at heart',
  vert1: 'Good start', vert2: 'Mont Blanc', vert3: 'Mount Everest', vert4: 'Stratosphere', vert5: 'Edge of space',
  runs1: 'Ten runs', runs2: 'Lap after lap', runs3: 'Hundred club', runs4: 'Run collector',
  mtn1: 'New horizon', mtn2: 'Explorer', mtn3: 'Mountain collector', ctry1: 'Border hopper', ctry2: 'World tour',
  early1: 'Early bird', early2: 'Morning person', full1: 'Full day out', row1: 'Three in a row', row2: 'Snow week',
  season1: 'Back again', season2: 'Winter tradition', dist1: 'Marathon', dist2: 'Long haul',
};

const TIER_NAMES = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', diamond: 'Diamond' };

/** ctx: {sessions: src/store.js, place(id): the mountain list's entry, resortOf(s), fmtVert, fmtDist, fmtDay(day): a date as YYYY-MM-DD in words, toast(text), quiet(): not now, changed()} */
export function createBadges(ctx) {
  let days = null, loading = null;
  const take = (all) => { days = all.filter((s) => !s.active).map((s) => sessionSummary({ ...s, resort: ctx.resortOf(s) }, ctx.place(ctx.resortOf(s)))); };
  async function load() {
    try { take(await ctx.sessions.list()); } catch { days ||= []; /* storage unavailable */ }
    ctx.changed();
  }

  const amount = (b, n) => (b.metric === 'vert' ? ctx.fmtVert(n) : b.metric === 'dist' ? ctx.fmtDist(n) : String(Math.floor(n)));
  const NEEDS = {
    days: (b) => (b.need === 1 ? t('Your first saved ski day') : t('{0} ski days', b.need)),
    vert: (b) => t('{0} of vertical in all', amount(b, b.need)), dist: (b) => t('{0} skied in all', amount(b, b.need)),
    runs: (b) => t('{0} runs in all', b.need), mountains: (b) => t('{0} different mountains', b.need), countries: (b) => t('{0} different countries', b.need),
    early: (b) => (b.need === 1 ? t('A lift ride before 9:00 in the morning') : t('A lift ride before 9:00 on {0} days', b.need)),
    full: () => t('Five hours from your first ride to your last, between 7:00 and 17:00'),
    row: (b) => t('{0} ski days in a row', b.need), seasons: (b) => t('Ski days in {0} seasons', b.need),
  };
  // the medal in its tier's colour: earned with a ribbon, still to earn as an outline
  const medal = (b) => `<span class="medal ${/* safe: a word from TIERS */ b.tier}${b.at === null ? '' : ' won'}"><i>${/* safe: our own drawings above */ ICONS[b.metric]}</i></span>`;
  const tierName = (b) => `<span class="tier ${/* safe: a word from TIERS */ b.tier}">${t(TIER_NAMES[b.tier])}</span>`;
  /** One medal per tier with how many of it are earned, highest first. */
  const shelf = (list) => `<div class="card shelf">${[...TIERS].reverse().map((tier) => {
    const all = list.filter((b) => b.tier === tier), got = all.filter((b) => b.at !== null).length;
    return `<div>${medal({ tier, metric: 'seasons', at: got ? 0 : null })}<b>${t(TIER_NAMES[tier])}</b><span>${esc(t('{0} of {1}', got, all.length))}</span></div>`;
  }).join('')}</div>`;
  const name = (b) => t(NAMES[b.id]);
  const row = (b) => {
    const pct = Math.floor((100 * b.have) / b.need);
    return `<li class="badge">${medal(b)}<div class="grow"><b>${esc(name(b))}</b>${tierName(b)}<div class="sub">${esc(NEEDS[b.metric](b))}</div>${b.at !== null ? `<div class="when">${esc(t('Earned on {0}', ctx.fmtDay(b.day)))}</div>`
      : b.need > 1 ? `<div class="bar" aria-hidden="true"><i style="width:${Math.min(pct, 100)}%"></i></div><div class="when">${esc(t('{0} of {1}', amount(b, b.have), amount(b, b.need)))}</div>` : ''}</div></li>`;
  };

  return {
    /** Every saved day as a summary, or null until they are read (then changed() is called). */
    days() { if (!days && !loading) loading = load().finally(() => { loading = null; }); return days; },
    /** History has just read the saved days: use the same ones. */
    take,
    /** Put the badge row on top of the History panel. */
    onHistory([title, html, small]) {
      const all = this.days();
      if (!all) return [title, html, small];
      const { list, earned, next } = badgeState(all), best = [...TIERS].reverse().find((x) => list.some((b) => b.tier === x && b.at !== null));
      const sub = next && earned ? t('Next: {0}', name(next)) : t('Earned from your saved ski days');
      return [title, `<button class="day-card" data-act="open-sheet" data-s="badges">${medal({ tier: best || TIERS[0], metric: 'seasons', at: earned ? 0 : null })}<div class="grow"><div class="t">${t('Badges')} · ${esc(t('{0} of {1}', earned, list.length))}</div><div class="s">${esc(sub)}</div></div><span class="chev" aria-hidden="true">›</span></button>${/* safe: the finished History panel from src/main.js */ html}`, small];
    },
    sheet() {
      const all = this.days();
      if (!all) return [t('Badges'), `<p class="sub">${t('Loading…')}</p>`];
      const { list } = badgeState(all), won = list.filter((b) => b.at !== null).sort((a, b) => b.at - a.at), open = list.filter((b) => b.at === null);
      return [t('Badges'), `${shelf(list)}${won.length ? `<div class="card"><h3>${t('Earned')}</h3><ul class="badges">${won.map(row).join('')}</ul></div>` : ''}
        ${open.length ? `<div class="card"><h3>${t('Still to earn')}</h3><ul class="badges">${open.map(row).join('')}</ul></div>` : ''}
        <p class="note">${t('Worked out on this phone from your saved ski days at every mountain; nothing is sent. Simulated days do not count. Deleting a saved day takes away what it added.')}</p>`];
    },
    /** On a saved day: the badges it brought, or nothing. */
    dayCard(id) {
      const got = days ? badgesFrom(days, id) : [];
      return got.length ? `<div class="card"><h3>${t('Badges from this day')}</h3><ul class="badges">${got.map((b) => `<li class="badge">${medal(b)}<div class="grow"><b>${esc(name(b))}</b>${tierName(b)}<div class="sub">${esc(NEEDS[b.metric](b))}</div></div></li>`).join('')}</ul></div>` : '';
    },
    /** A day was saved: once its own message has been read, say which badge it brought. Not while the skier moves or a
     *  new day records: the badge is on the saved day and in the list anyway. */
    async saved(id, wait = 3400) {
      await load();
      const got = badgesFrom(days, id);
      if (!got.length) return;
      setTimeout(() => { if (!ctx.quiet()) ctx.toast(got.length === 1 ? t('New badge: {0}', name(got[0])) : t('{0} new badges. See them in History.', got.length)); }, wait);
    },
  };
}
