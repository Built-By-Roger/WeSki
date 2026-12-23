// How a step of directions is shown: its colour, its level in words, and the warning when it is above the limit.
import { scheme, cls, levelName } from './rating.js';
import { COLORS } from './mapstyle.js';
import { t, nameText } from './i18n.js';

/** Background of a step's icon (a ski step has its run's colour). The symbol on it is white: the walking and climbing
 *  orange gives 4.5:1 (#218). */
export const stepColor = (kind) => (kind === 'lift' ? COLORS.lift : ['up', 'cross', 'walk', 'offwalk', 'join'].includes(kind) ? '#b2610a' : '#59636e');

/** The level a ski step counts as against the limit, in words: a blue-black run says so (it counts above a blue
 *  limit), and a run whose rating is a guess says the rating is unconfirmed (it counts one level harder). */
export function stepLevel(R, s) {
  const tr = R.trails[s.ref], sc = scheme(R), name = t(tr ? sc.names[cls(R, tr)] : levelName(R, s.d));
  if (tr?.bb && sc.id === 'us' && s.d < 3) return `${name} / ${t(sc.names[s.d + 1])}`;
  if (tr?.u) return t('{0}, rating unconfirmed', name);
  return name;
}

/** What the warnings call the steps above the limit, each once. A join (#657) is not a run: it is named as a link off the
 *  marked runs, with the level its steepness counts as (between two levels, as beside a blue-black run: the harder). */
const overNames = (R, over) => [...new Set(over.map((s) => (s.kind === 'join'
  ? `${t('a link off the marked runs')} (${t(levelName(R, Math.ceil(s.lvl)))})` : `${nameText(s.name)} (${stepLevel(R, s)})`)))].join(', ');

/** Warning text when a route has to use trails above the skier's chosen maximum. fmtDist: metres to text. */
export function overWarning(R, r, maxDiff, fmtDist) {
  if (!r.over.length) return null;
  const names = overNames(R, r.over);
  const dist = fmtDist(r.over.reduce((n, s) => n + s.dist, 0)), lim = t(levelName(R, maxDiff));
  const later = r.over.filter((s) => !(r.overNow && s === r.steps[0]));
  if (r.overNow && !later.length) return { title: t("You're on a trail above your {0} limit", lim), text: t('This route gets you off {0} the quickest way ({1}), then stays within your limit.', names, dist) };
  if (r.overNow) return { title: t('Above your {0} limit', lim), text: t("You're on a harder trail now, and there is no other way from here: {0} on {1}. Take it slow or ask patrol for help.", dist, names) };
  return { title: t('No {0}-only way there', lim), text: t('The only route includes {0} above your limit: {1}. Everything else stays within it.', dist, names) };
}

const WAY_ON_MIN = 10;   // metres above the limit: less is where two lines meet, not a run to ski

/** Warning shown before the start when the only way on from the destination to a lift is above the limit (#665):
 *  w is Router.wayOn() for the destination. null when the way on stays within the limit (or is above
 *  it for less than WAY_ON_MIN) or there is none. */
export function wayOnWarning(R, w, maxDiff, fmtDist) {
  const far = w?.over?.reduce((n, s) => n + s.dist, 0) || 0;
  if (far < WAY_ON_MIN) return null;
  const names = overNames(R, w.over);
  const dist = fmtDist(far), lim = t(levelName(R, maxDiff));
  return {
    title: t('The way on from there is above your {0} limit', lim),
    text: t('From there to the nearest lift, the way on includes {0} above your limit: {1}.', dist, names),
  };
}
