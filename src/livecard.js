// The card on the phone's lock screen while a ski day is recorded (#1083, docs/LOCK_SCREEN.md): an iPhone Live Activity,
// Android's tracking notification. This file decides what it says and how often it is sent; every text leaves here
// translated and formatted, so the native side (window.SkiWithMeCard, ios-beta/native.js) only draws it.
// Never on it: speed, and children of a family group.
import { t } from './i18n.js';
import { runColor, runName, runSym } from './rating.js';
import { parseLook } from './look.js';
import { hexColor } from './safetext.js';

export const CARD = {
  THERE_M: 75,              // this close to the meeting point counts as "there"
  MEET_MS: 30 * 60000,      // how long a new meeting point takes the place of the friends (longer while directions lead to it)
  FRIENDS: 3,
  EVERY_MS: 8000,           // small changes (a distance, the vertical) are sent this often at most
  BEAT_MS: 5 * 60000,       // sent again after this long without a change, so the phone knows it is still true
  LIFT_S: 20,               // the time left on a lift is corrected only when it is off by more than this
};

const num = (v) => Math.round(v * 10) / 10;

/** Seconds since 1970 when this lift ride began and will end, going by the lift's own ride time. null without one. */
export function rideTimes(lift, ride, now) {
  if (!(lift?.dur > 0) || !Number.isFinite(ride?.frac)) return null;
  const done = Math.min(1, Math.max(0, ride.down ? 1 - ride.frac : ride.frac));
  const from = now / 1000 - done * lift.dur;
  return { from: num(from), to: num(from + lift.dur) };
}

/** What a friend is doing, in the two short lines under their name. */
function friendCard(f, me, fmt) {
  const base = { name: String(f.name || ''), color: hexColor(f.color), pic: picOf(f.avatar) };
  if (f.stale) return { ...base, line1: t('Seen {0}', fmt.age(f.age)), line2: '', old: true };
  return { ...base, old: false, line1: t(f.pos?.st === 'lift' ? 'On a lift' : f.pos?.st === 'ski' ? 'Skiing' : 'Standing'), line2: me ? fmt.dist(Math.hypot(f.x - me.x, f.y - me.y)) : '' };
}
const picOf = (avatar) => { const l = parseLook(avatar); return `${l.who}-${l.ride}`; };

/**
 * The card, or null when nothing is being recorded.
 * s: { now, start, mountain, stats, here ({lift}|{run}|null), ride (LiftSense's {frac, down}), resort, me ({x, y}|null),
 *      kidPhone, showFriends, friends (main.js friends()), meet ({name, by, at, x, y, mine}|null), toMeet (directions lead there) }
 * fmt: { vert, dist: metres -> [value, unit]; distText: metres -> text; age: seconds -> text }
 */
export function cardContent(s, fmt) {
  if (!s.start || !s.stats) return null;
  const [v, vu] = fmt.vert(s.stats.vert), [d, du] = fmt.dist(s.stats.skiDist), runs = s.stats.runCount;
  const runsText = runs === 1 ? t('1 run') : t('{0} runs', runs);
  const f = { dist: fmt.distText, age: fmt.age };

  let place = null, lift = null, label = null;
  if (s.here?.lift) {
    const left = rideTimes(s.here.lift, s.ride, s.now);
    const min = left && Math.max(1, Math.round(left.to / 60 - s.now / 60000));
    lift = { name: s.here.lift.name, left: min ? t('about {0} min left', min) : '', short: min ? t('{0} min', min) : '', ...(left || { from: null, to: null }) };
  } else if (s.here?.run) {
    label = s.stats.state === 1 ? t('Skiing now') : t('You are on');
    place = { name: runName(s.here.run) || t('a connecting run'), sym: runSym(s.resort, s.here.run), color: runColor(s.resort, s.here.run) };
  }

  // the group: grown-ups only, and nobody's name when the skier keeps friends off the lock screen
  const others = s.kidPhone ? [] : (s.friends || []).filter((x) => !x.kid && !x.wait);
  const size = others.length + 1, inGroup = others.length > 0;
  const near = (x) => (s.me ? Math.hypot(x.x - s.me.x, x.y - s.me.y) : 0);
  const seen = others.filter((x) => x.has && x.inBounds).sort((a, b) => a.stale - b.stale || (a.stale ? a.age - b.age : near(a) - near(b)));
  const top = s.showFriends ? seen.slice(0, others.length === CARD.FRIENDS + 1 ? CARD.FRIENDS + 1 : CARD.FRIENDS) : [];
  const rest = others.length - top.length;

  const m = inGroup ? s.meet : null;
  let meet = null;
  if (m && (s.toMeet || s.now - m.at < CARD.MEET_MS)) {
    const at = (x) => !!x && Math.hypot(x.x - m.x, x.y - m.y) <= CARD.THERE_M;
    const there = seen.filter((x) => !x.stale && at(x)).length + (at(s.me) ? 1 : 0);
    meet = { by: m.mine || !s.showFriends ? t('Meeting point') : t('{0} set a meeting point', m.by), name: m.name,
      away: s.me ? t('{0} from you', fmt.distText(Math.hypot(m.x - s.me.x, m.y - s.me.y))) : '', there: t('{0} of {1} are there', there, size) };
  }

  const kind = meet ? 'meet' : top.length ? 'group' : 'solo';
  const first = top[0] && !top[0].stale && s.me ? top[0] : null;
  return {
    mountain: s.mountain, start: num(s.start / 1000), kind,
    pill: inGroup ? t('{0} in group', size) : null,
    label: label || (lift ? null : t('Recording your day')), place, lift,
    stats: [{ v: String(runs), u: '', l: t('Runs') }, { v: String(v), u: vu, l: t('Vertical') }, { v: String(d), u: du, l: t('Distance') }],
    runs: runsText,
    friends: top.map((x) => friendCard(x, s.me, f)),
    more: kind === 'group' && rest > 0 ? { n: `+${rest}`, l: t('More'), s: t('in the app') } : null,
    meet,
    sos: 'SOS', sosSay: t('SOS: open the emergency page'), open: t('Open map'), old: t('Open SkiWithMe to update'),
    // the two ends of the Dynamic Island
    left: lift ? `↑ ${t('Lift')}` : kind === 'solo' ? runsText : String(size),
    right: lift ? lift.short : kind === 'group' && first ? `${first.name} ${fmt.distText(near(first))}` : `${v} ${vu}`,
  };
}

/** Sends the card when it changed: at once for something new (another run, lift, friend or meeting point), else now and then. */
export class LiveCard {
  constructor(native) { this.native = native; this.reset(); }
  reset() { clearTimeout(this.timer); this.timer = 0; this.sent = null; this.at = 0; this.big = ''; this.small = ''; }

  show(card, now = Date.now()) {
    if (!card) { if (this.sent) this.native.end(); this.reset(); return; }
    // the phone counts the ride down by itself, so a second more or less is no news
    const was = this.sent?.lift;
    if (card.lift && was?.name === card.lift.name && Math.abs((was.to || 0) - (card.lift.to || 0)) < CARD.LIFT_S) card = { ...card, lift: { ...card.lift, from: was.from, to: was.to } };
    const big = JSON.stringify([card.start, card.kind, card.pill, card.label, card.place, card.lift?.name, card.friends.map((x) => [x.name, x.old]), card.meet?.name, card.meet?.there, card.old]);
    const small = JSON.stringify(card);
    clearTimeout(this.timer); this.timer = 0;
    const since = now - this.at;
    if (small === this.small && since < CARD.BEAT_MS) return;
    const wait = big !== this.big ? 0 : small === this.small ? 0 : CARD.EVERY_MS - since;
    if (wait > 0) { this.timer = setTimeout(() => this.show(card), wait); return; }
    this.sent = card; this.at = now; this.big = big; this.small = small;
    // not shown yet (the phone was not ready): the next look tries again
    Promise.resolve(this.native.update(card)).then((shown) => { if (shown === false && this.sent === card) this.small = ''; }, () => { if (this.sent === card) this.small = ''; });
  }
}
