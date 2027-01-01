// Spoken directions. Guide decides what to say and when (pure logic, unit-tested);
// Speaker says it through the phone's built-in speech voice, which follows headphones.

export const LEAD_S = 9;        // say a turn about this many seconds before reaching it
export const GPS_SLACK = 15;    // metres: GPS fixes arrive about a second late and a few metres off
export const PREP_S = 25;       // early "in 300 feet…" heads-up

import { t, nameText, gap, speechLang, onLangChange } from './i18n.js';
import { walkNote, downNote, gateNote, hikeText, hikeTotal, footText } from './routesteps.js';

/** A lift step's text, with where to get off when that is not the top (config lift_unloading). */
export const getOff = (s, ride) => (s.off ? t('{0}, get off at the middle station', ride) : ride);

/** "ski Upper Northway", "bear left onto Taxi", "ride the Jet Triple"… (whole phrases, so each language can order them its own way) */
export function phrase(s, fmtDist, withTurn = false) {
  const name = nameText(s.name), to = nameText(s.to);   // the app's own stand-in names in the skier's language
  const a = s.turn ?? 0, mag = Math.abs(a), left = a < 0;
  if (s.kind === 'ski') {
    if (!withTurn) return t('ski {0}', name);
    if (mag < 25) return t('continue onto {0}', name);
    return mag < 60 ? (left ? t('bear left onto {0}', name) : t('bear right onto {0}', name))
      : (left ? t('turn left onto {0}', name) : t('turn right onto {0}', name));
  }
  if (s.kind === 'lift') return getOff(s, /^the /i.test(name) ? t('ride {0}', name) : t('ride the {0}', name));
  if (s.kind === 'walk' && s.hike) return hikeText(s, fmtDist, fmtDist, true);
  if (s.kind === 'walk') return t('walk {0}', fmtDist(s.dist));
  if (s.kind === 'join') return t('link {0} off the marked runs', fmtDist(s.dist));
  if (s.kind === 'offwalk') return to ? t('walk {0} off the trail to {1}', fmtDist(s.dist), to) : t('walk {0} off the trail to the finish', fmtDist(s.dist));
  if (s.kind === 'up') {
    const d = fmtDist(s.dist);
    if (s.grade <= 0) return name ? t('skate back {0} along {1}', d, name) : t('skate back {0}', d);
    if (s.grade === 1) return name ? t('climb back {0} on {1}', d, name) : t('climb back {0}', d);
    return name ? t('sidestep back up {0} on {1}', d, name) : t('sidestep back up {0}', d);
  }
  if (s.kind === 'cross') {
    const d = fmtDist(s.dist), turn = withTurn && mag >= 25 ? (left ? 'left' : 'right') : '';
    if (to) return turn === 'left' ? t('cut across to the left {0} to {1}', d, to) : turn ? t('cut across to the right {0} to {1}', d, to) : t('cut across {0} to {1}', d, to);
    return turn === 'left' ? t('cut across to the left {0}', d) : turn ? t('cut across to the right {0}', d) : t('cut across {0}', d);
  }
  return t('continue {0}', fmtDist(s.dist));
}

const cap = (x) => x[0].toUpperCase() + x.slice(1);
const cautions = (s, w = walkNote(s), down = downNote(s)) => (s.over ? gap() + t('Caution: that is above your limit.') : '') + (w ? gap() + w.say : '') + (down ? gap() + down : '');

/** The sentence for a moment on the way (the kinds of TurnCues in src/watchlink.js), spoken and on the watch:
 *  "prep" (a turn is coming), "turn" (turn now), "arrive". `nav` has {route, name}; caution: what to add for a step. */
export function cueLine(kind, nav, fmtDist, caution = cautions) {
  if (kind === 'arrive') return t('You have arrived at {0}.', nameText(nav.name));
  const [cur, next] = nav.route.steps;
  if (!next) return t('{0} is just ahead.', nameText(nav.name));
  const then = phrase(next, fmtDist, true);
  if (kind === 'prep') return t('In {0}, {1}.', fmtDist(cur.dist), then);
  if (cur.kind === 'lift') return (cur.off ? t('At the middle station, {0}.', then) : cur.down ? t('At the bottom, {0}.', then) : t('At the top, {0}.', then)) + caution(next);
  return t('{0}.', cap(then)) + caution(next);
}

export class Guide {
  /** @param fmtDist metres -> spoken distance, e.g. "300 feet" */
  constructor(fmtDist) { this.fmt = fmtDist; this.reset(); }

  reset() { this.said = new Set(); }

  /**
   * Call on every position update while navigating.
   * @param nav {route, name, arrived, fresh (new route or reroute), rerouted}
   * @param speed metres per second
   * @returns sentences to speak now (usually none)
   */
  update(nav, speed) {
    const out = [], r = nav.route, name = nameText(nav.name), once = (k) => (this.said.has(k) ? false : (this.said.add(k), true));
    if (nav.arrived) { if (once('arrived')) out.push(cueLine('arrive', nav, this.fmt)); return out; }
    if (!r || !r.steps.length) return out;
    const steps = r.steps, id = (i) => `${steps.length - i}:${steps[i].kind}:${steps[i].name}`;
    const cur = steps[0], next = steps[1], left = cur.dist, v = Math.max(speed || 0, 1);
    // a walk off the runs over steep ground, at the start or the end: said once, as soon as the way includes one
    const steepWalk = r.steepWalk && once('steep walk:' + nav.name) ? t('Caution: part of the way is off the runs, over steep ground. The app does not know a safe way.') : '';
    // a marked hike: how long and how high, once as soon as the way includes it (not the numbers when it is the step said now), and the gate of a walk or hike
    const hikes = steps.filter((s) => s.hike), total = hikeTotal(hikes);
    const gated = steps.find((s) => s.gate);
    const hike = (hikes.length || gated) && once('hike:' + nav.name) ? [!hikes.length || (nav.fresh && cur.hike) ? '' : t('Part of the way is a hike: {0}.', footText(total, this.fmt, this.fmt)), gateNote(gated)].filter(Boolean).join(gap()) : '';
    const caution = (s) => { const down = downNote(s); return cautions(s, s.steep && steepWalk ? null : walkNote(s), down && once('down:' + s.ref) ? down : ''); };   // once per lift
    if (nav.fresh) {
      this.said.add('now:' + id(0));
      const mins = Math.max(1, Math.round(r.time / 60));
      const first = cap(phrase(cur, this.fmt));
      const what = next ? t('{0}, then {1}.', first, phrase(next, this.fmt, true)) : t('{0}.', first);
      const time = mins === 1 ? t('1 minute to {0}.', name) : t('{0} minutes to {1}.', mins, name);
      out.push(`${nav.rerouted ? t('Rerouting.') + gap() : ''}${what}${gap()}${time}${caution(cur)}`);
      if (steepWalk) out.push(steepWalk);
      if (hike) out.push(hike);
      // the way on from the destination is above the limit (#665), or there is none: said once, when spoken directions start
      if (nav.wayOn && once('way on:' + nav.name)) {
        out.push(nav.wayOn.none ? t('Caution: the app finds no way on from {0} to a lift.', name)
          : nav.wayOn.ride ? t('Caution: the only easy way on from {0} is riding a chairlift down.', name)
            : t('Caution: the way on from {0} is above your limit.', name));
      }
      return out;
    }
    if (steepWalk) out.push(steepWalk);
    if (hike) out.push(hike);
    const lead = Math.min(160, Math.max(35, v * LEAD_S + GPS_SLACK));
    if (!next) {
      if (left <= lead && once('final')) out.push(cueLine('turn', nav, this.fmt));
      return out;
    }
    if (cur.kind === 'lift') {
      // riding: say what to do at the top (riding down: at the bottom; or at the middle station) shortly before unloading
      if (left <= 150 && once('now:' + id(1))) out.push(cueLine('turn', nav, this.fmt, caution));
      return out;
    }
    if (left <= lead) {
      if (once('now:' + id(1))) out.push(cueLine('turn', nav, this.fmt, caution));
    } else if (left <= Math.min(450, Math.max(150, v * PREP_S)) && left > lead * 1.6) {
      if (once('prep:' + id(1))) out.push(cueLine('prep', nav, this.fmt));
    }
    return out;
  }
}

export class Speaker {
  constructor() { this.ok = typeof speechSynthesis !== 'undefined'; this.unlocked = false; }

  /** iOS only lets speech start from a tap: call this from one. */
  unlock() {
    if (!this.ok || this.unlocked) return;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
    this.unlocked = true;
  }

  say(text, urgent = false) {
    if (!this.ok || !text) return;
    if (urgent) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechLang(); u.rate = 1.05;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  /** Several sentences one after the other: an urgent start cuts off what is being said, never its own next sentence. */
  sayAll(lines, urgent = false) { lines.forEach((line, i) => this.say(line, urgent && !i)); }

  stop() { if (this.ok) speechSynthesis.cancel(); }
}

/**
 * A phone voice for the app's language: the exact one (de-DE) if installed, else any voice of that
 * language (pt-BR for pt-PT), preferring the phone's default and better-quality voices. None found:
 * leave it to the phone, which still reads the text with the language set on it.
 */
export function pickVoice(lang, list = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : []) {
  if (!list || !list.length) return null;
  const norm = (l) => String(l || '').replace('_', '-').toLowerCase();
  const want = norm(lang), base = want.slice(0, 2);
  const score = (v) => (v.default ? 2 : 0) + (/premium|enhanced|natural|neural/i.test(v.name) ? 1 : 0);
  const best = (vs) => vs.sort((a, b) => score(b) - score(a))[0] || null;
  return best(list.filter((v) => norm(v.lang) === want)) || best(list.filter((v) => norm(v.lang).slice(0, 2) === base));
}

// a new language: drop anything still waiting to be said in the old one
onLangChange(() => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); });
