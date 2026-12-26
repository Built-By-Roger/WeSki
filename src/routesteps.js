// How a step of directions is shown: its colour, its level in words, and the warning when it is above the limit.
import { scheme, cls, levelName } from './rating.js';
import { COLORS } from './mapstyle.js';
import { t } from './i18n.js';

/** Background of a step's icon (a ski step has its run's colour). The symbol on it is white: the walking and climbing
 *  orange gives 4.5:1 (#218). */
export const stepColor = (kind) => (kind === 'lift' ? COLORS.lift : ['up', 'cross', 'walk', 'offwalk', 'join'].includes(kind) ? '#b2610a' : '#59636e');

/** The level a ski step counts as against the limit, in words: a blue-black run says so (it counts above a blue
 *  limit), and a run whose rating is a guess says the rating is unconfirmed (it counts one level harder). */
export function stepLevel(R, s) {
  const tr = R.trails[s.ref], sc = scheme(R), name = tr ? sc.names[cls(R, tr)] : levelName(R, s.d);
  if (tr?.bb && sc.id === 'us' && s.d < 3) return `${name} / ${sc.names[s.d + 1]}`;
  if (tr?.u) return t('{0}, rating unconfirmed', name);
  return name;
}

/** What the warnings call the steps above the limit, each once. A join (#657), skied or walked, is not a run: it is
 *  named as a link off the marked runs, with the level that decides whether it is used (between two levels, as beside a
 *  blue-black run: the harder). The warning comes sooner than that (JOIN_TELL_DEG): a link inside the limit by that level
 *  is called steep, without a level. */
const linkName = (R, lvl, max) => (lvl > max ? `${t('a link off the marked runs')} (${levelName(R, Math.ceil(lvl))})`
  : t('a steep link off the marked runs'));
const overNames = (R, over, max) => [...new Set(over.flatMap((s) => (['join', 'walk'].includes(s.kind) ? linkName(R, s.named ?? s.lvl, max)
  : s.kind === 'cross' ? s.on.map((ref) => `${R.trails[ref].name || 'Connector trail'} (${stepLevel(R, { ref, d: R.trails[ref].d })})`)
    : `${s.name} (${stepLevel(R, s)})`)))].join(', ');
/** Metres above the limit in all: of a cut-across only those on harder runs. */
const overDist = (over) => over.reduce((n, s) => n + (s.hard ?? s.dist), 0);

/** Warning text when a route has to use trails above the skier's chosen maximum. fmtDist: metres to text. */
export function overWarning(R, r, maxDiff, fmtDist) {
  if (!r.over.length) return null;
  const names = overNames(R, r.over, maxDiff);
  const dist = fmtDist(overDist(r.over)), lim = levelName(R, maxDiff);
  const later = r.over.filter((s) => !(r.overNow && s === r.steps[0]));
  if (r.overNow && !later.length) return { title: `You're on a trail above your ${lim} limit`, text: `This route gets you off ${names} the quickest way (${dist}), then stays within your limit.` };
  if (r.overNow) return { title: `Above your ${lim} limit`, text: `You're on a harder trail now, and there is no other way from here: ${dist} on ${names}. Take it slow or ask patrol for help.` };
  return { title: `No ${lim}-only way there`, text: `The only route includes ${dist} above your limit: ${names}. Everything else stays within it.` };
}

const WAY_ON_MIN = 10;   // metres above the limit: less is where two lines meet, not a run to ski

/** Warning shown before the start when the only way on from the destination to a lift is above the limit (#665):
 *  w is Router.wayOn() for the destination. null when the way on stays within the limit (or is above
 *  it for less than WAY_ON_MIN) or there is none. */
export function wayOnWarning(R, w, maxDiff, fmtDist) {
  const far = overDist(w?.over ?? []);
  if (far < WAY_ON_MIN) return null;
  const names = overNames(R, w.over, maxDiff);
  const dist = fmtDist(far), lim = levelName(R, maxDiff);
  return {
    title: `The way on from there is above your ${lim} limit`,
    text: `From there to the nearest lift, the way on includes ${dist} above your limit: ${names}.`,
  };
}

/** Warning shown before the start when no lift can be reached from the destination. why: Router.whyNoWayOn(). */
export function noWayOnWarning(why) {
  const text = {
    none: () => t('The map shows no way from there to a lift. Find out how to get back before you go.'),
    closed: () => t('Every way from there to a lift uses a lift or run that is marked closed.'),
    settings: () => t('With your settings and closures as they are now, there is no way from there to a lift.'),
  }[why];
  return text ? { title: t('No way on from there'), text: text(), none: true } : null;   // none: for the voice, see Guide
}

/** What a steep walk (Router: step.steepOn) says in the list of steps and aloud, or null. strong: shown as a warning. */
export function walkNote(s) {
  if (s.steepOn === 'link') return { text: t('steep walk'), say: t('Caution: steep walk.'), strong: true };
  if (s.steepOn === 'path') return { text: t('may be steep in places'), say: t('This path may be steep in places.'), strong: false };
  return null;
}
