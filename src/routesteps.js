// How a step of directions is shown: its colour, its level in words, and the warning when it is above the limit.
import { scheme, cls, levelName } from './rating.js';
import { COLORS } from './mapstyle.js';
import { t } from './i18n.js';

/** Background of a step's icon (a ski step has its run's colour). The symbol on it is white: the walking and climbing
 *  orange gives 4.5:1 (#218). */
export const stepColor = (kind) => (kind === 'lift' ? COLORS.lift : ['up', 'cross', 'join', 'walk', 'offwalk'].includes(kind) ? '#b2610a' : '#59636e');

/** The level a ski step counts as against the limit, in words: a blue-black run says so (it counts above a blue
 *  limit), and a run whose rating is a guess says the rating is unconfirmed (it counts one level harder). */
export function stepLevel(R, s) {
  const tr = R.trails[s.ref], sc = scheme(R), name = tr ? sc.names[cls(R, tr)] : levelName(R, s.d);
  if (tr?.bb && sc.id === 'us' && s.d < 3) return `${name} / ${sc.names[s.d + 1]}`;
  if (tr?.u) return t('{0}, rating unconfirmed', name);
  return name;
}

/** What a route has above the limit: the names with their level (a join or a walk has none) and the metres, as text. */
function hardParts(R, r, fmtDist) {
  const name = (s) => s.name || (s.kind === 'walk' ? t('walk on foot') : t('short link off the marked runs'));
  return { names: [...new Set(r.over.map((s) => `${name(s)} (${stepLevel(R, s)})`))], dist: fmtDist(r.over.reduce((n, s) => n + (s.hard ?? s.dist), 0)) };
}

/** Warning text when a route has to use trails above the skier's chosen maximum. fmtDist: metres to text. */
export function overWarning(R, r, maxDiff, fmtDist) {
  if (!r.over.length) return null;
  const { names, dist } = hardParts(R, r, fmtDist), lim = levelName(R, maxDiff);
  const later = r.over.filter((s) => !(r.overNow && s === r.steps[0]));
  if (r.overNow && !later.length) return { title: `You're on a trail above your ${lim} limit`, text: `This route gets you off ${names.join(', ')} the quickest way (${dist}), then stays within your limit.` };
  if (r.overNow) return { title: `Above your ${lim} limit`, text: `You're on a harder trail now, and this route stays above your limit for ${dist}: ${names.join(', ')}. Take it slow or ask patrol for help.` };
  return { title: `This way goes above your ${lim} limit`, text: `This route includes ${dist} above your limit: ${names.join(', ')}. Everything else stays within it.` };
}

/** Warning when our map shows no way for this skier from the destination to any lift. */
export function deadEndWarning(r) {
  return r.noWayOut ? { title: 'Check the way back first', text: 'Our map shows no lift you can reach from there. Ask ski patrol how to get back before you go.' } : null;
}

/** Said when the way climbs on foot over ground steeper than a blue run: not a level the skier lacks, but hard work. */
export function climbWarning(r, fmtDist) {
  return r.steepUp >= 1 ? { title: 'Steep climb on foot', text: `This way includes ${fmtDist(r.steepUp)} of steep climbing on foot.` } : null;
}

/** Said when a walk of our own keeps its height across ground steeper than the skier's level: a slip goes far there. */
export function acrossWarning(r, fmtDist) {
  return r.across >= 1 ? { title: 'On foot across a steep slope', text: `This way includes ${fmtDist(r.across)} on foot across a steep slope.` } : null;
}

/** Warning shown before the start when the only way on from the destination to a lift is above the limit (#665):
 *  w is Router.wayOn() for the destination. null when the way on stays within the limit or there is none. */
export function wayOnWarning(R, w, maxDiff, fmtDist) {
  if (!w?.over?.length) return null;
  const { names, dist } = hardParts(R, w, fmtDist), lim = levelName(R, maxDiff);
  return {
    title: `The way on from there is above your ${lim} limit`,
    text: `From there to the nearest lift, the way on includes ${dist} above your limit: ${names.join(', ')}.`,
  };
}
