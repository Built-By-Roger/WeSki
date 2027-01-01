// How a step of directions is shown: its colour, its level in words, and the warning when it is above the limit.
import { scheme, cls, levelName } from './rating.js';
import { COLORS } from './mapstyle.js';
import { t, nameText, getLang, gap } from './i18n.js';
import { overMetres, WAY_ON_MIN } from './routing.js';

/** Background of a step's icon (a ski step has its run's colour). The symbol on it is white: the walking and climbing
 *  orange gives 4.5:1 (#218). */
export const stepColor = (kind) => (kind === 'lift' ? COLORS.lift : ['up', 'cross', 'walk', 'offwalk', 'join'].includes(kind) ? '#b2610a' : '#59636e');

/** The level a ski step counts as against the limit, in words: a blue-black run says so (it counts above a blue
 *  limit), and a run whose rating is a guess says the rating is unconfirmed (it counts one level harder). */
export function stepLevel(R, s) {
  const tr = R.trails[s.ref], sc = scheme(R);
  // drawn black, but harder than the limit Black: the piste colours end there (#651)
  const expert = tr?.d === 3 && sc.id === 'eu' && cls(R, tr) === 3;
  const name = expert ? t('Black, expert') : t(tr ? sc.names[cls(R, tr)] : levelName(R, s.d));
  if (tr?.bb && sc.id === 'us' && s.d < 3) return `${name} / ${t(sc.names[s.d + 1])}`;
  if (tr?.u) return t('{0}, rating unconfirmed', name);
  return name;
}

/** What the warnings call the steps above the limit, each once. A join (#657), skied or walked, is not a run: it is
 *  named as a link off the marked runs, with the level that decides whether it is used (between two levels, as beside a
 *  blue-black run: the harder). The warning comes sooner than that (JOIN_TELL_DEG): a link inside the limit by that level
 *  is called steep, without a level. */
const linkName = (R, lvl, max) => (lvl > max ? `${t('a link off the marked runs')} (${t(levelName(R, Math.ceil(lvl)))})`
  : t('a steep link off the marked runs'));
const overNames = (R, over, max) => [...new Set(over.map((s) => (['join', 'walk'].includes(s.kind)
  ? linkName(R, s.named ?? s.lvl, max) : `${nameText(s.name)} (${stepLevel(R, s)})`)))].join(', ');

/** Warning text when a route has to use trails above the skier's chosen maximum. fmtDist: metres to text. */
export function overWarning(R, r, maxDiff, fmtDist) {
  if (!r.over.length) return null;
  const names = overNames(R, r.over, maxDiff);
  const dist = fmtDist(r.over.reduce((n, s) => n + s.dist, 0)), lim = t(levelName(R, maxDiff));
  const later = r.over.filter((s) => !(r.overNow && s === r.steps[0]));
  if (r.overNow && !later.length) return { title: t("You're on a trail above your {0} limit", lim), text: t('This route gets you off {0} the quickest way ({1}), then stays within your limit.', names, dist) };
  if (r.overNow) return { title: t('Above your {0} limit', lim), text: t("You're on a harder trail now, and there is no other way from here: {0} on {1}. Take it slow or ask patrol for help.", dist, names) };
  return { title: t('No {0}-only way there', lim), text: t('The only route includes {0} above your limit: {1}. Everything else stays within it.', dist, names) };
}

/** Warning shown before the start when the only way on from the destination to a lift is above the limit (#665):
 *  w is Router.wayOn() for the destination. null when the way on stays within the limit (or is above
 *  it for less than WAY_ON_MIN) or there is none. Also when the only way on within the limit is riding a chairlift down
 *  (w.ride): the staff may refuse, so a harder way that is left (w.other) is named too. */
export function wayOnWarning(R, w, maxDiff, fmtDist) {
  if (w?.ride) {
    const lim = t(levelName(R, maxDiff)), lift = nameText(w.ride);
    return { ride: true, title: t('The only easy way on from there is riding a chairlift down'),   // ride: for the voice, see Guide
      text: w.other ? t('From there, the way on within your {0} limit is riding {1} down. Ask the lift staff first: not every resort allows it. Otherwise the way on includes {2} above your limit: {3}.', lim, lift, fmtDist(overMetres(w.other)), overNames(R, w.other.over, maxDiff))
        : t('From there, the way on within your {0} limit is riding {1} down. Ask the lift staff first: not every resort allows it.', lim, lift) };
  }
  const far = overMetres(w);
  if (far < WAY_ON_MIN) return null;
  const names = overNames(R, w.over, maxDiff);
  const dist = fmtDist(far), lim = t(levelName(R, maxDiff));
  return {
    title: t('The way on from there is above your {0} limit', lim),
    text: t('From there to the nearest lift, the way on includes {0} above your limit: {1}.', dist, names),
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

/** Warning when the straight walk between the runs and a place off them crosses steep ground (Router's steepWalk). */
export function steepWalkWarning(r, fmtDist) {
  const w = r?.steepWalk;
  if (!w) return null;
  const d = fmtDist(w.dist), m = fmtDist(w.steep);
  const off = () => t('Off the runs it is {0} on foot, about {1} of it steep. The app does not know a safe way there. Look before you go, follow the resort’s signs and ask ski patrol.', d, m);
  if (w.start && w.end) return { title: t('Parts of the way are off the runs, over steep ground'), text: off() };
  if (w.start) return { title: t('The first part is off the runs, over steep ground'), text: t('To the runs it is {0} on foot, about {1} of it steep. The app does not know a safe way there. Look before you go, follow the resort’s signs and ask ski patrol.', d, m) };
  return { title: t('The last part is off the runs, over steep ground'), text: w.only ? off() : t('From where you leave the runs it is {0} on foot, about {1} of it steep. The app does not know a safe way there. Look before you go, follow the resort’s signs and ask ski patrol.', d, m) };
}

/** What a steep walk (Router: step.steepOn, or step.steep off the runs) says in the list of steps and aloud, or null.
 *  strong: shown as a warning. */
export function walkNote(s) {
  if (s.steep) return { text: t('steep ground, no known safe way'), say: t('Caution: steep ground, no known safe way.'), strong: true };
  if (s.steepOn === 'link') return { text: t('steep walk'), say: t('Caution: steep walk.'), strong: true };
  // plainly on a straight link, on a hike and where the path itself is steep; milder beside a mapped path: the heights beside a
  // building or a road cut can deceive
  if (s.beside && (s.sure || s.hike || s.steepOn)) return { text: t('steep ground close beside'), say: t('Caution: steep ground close beside the way.'), strong: true };
  if (s.beside) return { text: t('may be steep ground beside it'), say: t('There may be steep ground beside this path.'), strong: false };
  if (s.steepOn === 'path') return { text: t('may be steep in places'), say: t('This path may be steep in places.'), strong: false };
  return null;
}

/** The line under a step that rides a chairlift down (Router: step.ask), also spoken, or ''. */
export const downNote = (s) => (s?.ask ? t('Riding down: ask the lift staff first. Not every resort allows it.') : '');

/** Metres a step climbs on foot: a hike along its line, any other step between its ends. */
export const stepClimb = (s) => s.rise ?? s.climb ?? 0;

/** A climb worth a word beside a distance. */
const CLIMB_TELL = 5;
/** A descent on a hike worth a word: less is the ground's ups and downs. */
const DROP_TELL = 10;

/** A step on a marked hike: "Hike 670 m, 77 m up". fmtUp: metres of height to text. */
export function hikeText(s, fmtDist, fmtUp, lower = false) {
  const d = fmtDist(s.dist), up = stepClimb(s);
  if (up < CLIMB_TELL) return lower ? t('hike {0}', d) : t('Hike {0}', d);
  return lower ? t('hike {0}, {1} up', d, fmtUp(up)) : t('Hike {0}, {1} up', d, fmtUp(up));
}

/** The figures under a step: length, time and what is climbed on foot. A hike's own line has its length and climb already. */
export const stepFigures = (s, fmtDist, fmtDur, fmtUp) => (s.hike ? fmtDur(s.time)
  : `${fmtDist(s.dist)} · ${fmtDur(s.time)}${stepClimb(s) >= 1 ? ` · ${fmtUp(stepClimb(s))} climb` : ''}`);

/** A step's line after "then": its first letter small, unless it starts with the name of a run or lift. German keeps its
 *  nouns large ("Aufstieg zu Fuß"): only the words that open a German step and are no noun get a small letter. */
export function midSentence(line, name = '') {
  const small = getLang() === 'de' ? /^(Fahre|Nimm|Skate|Steige|Quere|Gehe?|Weiter)\s/.test(line) : true;
  return small && !(name && line.startsWith(name)) ? line[0].toLowerCase() + line.slice(1) : line;
}

/** The line under a walk or hike through the resort's own gate, or ''. */
export const gateNote = (s) => (s?.gate ? t('Through the resort’s gate: check that it is open.') : '');

/** The hikes among these steps together, for footText(): {dist, up, down}. */
export const hikeTotal = (steps) => ({ ...onFoot({ steps }), down: steps.reduce((n, s) => n + (s.drop || 0), 0) });

/** Warning before the start when the way has a marked hike in it: how long, metres up and down, its gate and steep ground near it. */
export function hikeWarning(r, fmtDist, fmtUp) {
  const all = (r?.steps || []).filter((s) => s.hike);
  if (!all.length) return null;
  const sum = hikeTotal(all);
  const steep = all.some((s) => s.beside || s.steepOn === 'link');
  return { title: t('Part of the way is a hike'), text: [t('{0}.', footText(sum, fmtDist, fmtUp)), gateNote(r.steps.find((s) => s.gate)),
    steep && t('There is steep ground on the way or close beside it. Follow the resort’s signs and ask ski patrol.')].filter(Boolean).join(gap()) };
}

/** How much of a route is on foot: {dist, up} in metres, or null when it is too little to tell. Walks, and what is climbed
 *  back on a run. */
export function onFoot(r) {
  const s = r.steps.filter((x) => x.kind === 'walk' || x.kind === 'offwalk' || stepClimb(x) >= 1);
  const dist = s.reduce((n, x) => n + x.dist, 0), up = s.reduce((n, x) => n + stepClimb(x), 0);
  return dist >= 50 || up >= CLIMB_TELL || s.some((x) => x.hike) ? { dist, up: up >= CLIMB_TELL ? up : 0 } : null;
}

/** onFoot() or hikeTotal() in words: "311 m on foot, 9 m up", with the metres down of a hike that has them. */
export const footText = (f, fmtDist, fmtUp) => (f.down >= DROP_TELL ? t('{0} on foot, {1} up, {2} down', fmtDist(f.dist), fmtUp(f.up), fmtUp(f.down)) : f.up ? t('{0} on foot, {1} up', fmtDist(f.dist), fmtUp(f.up)) : t('{0} on foot', fmtDist(f.dist)));
