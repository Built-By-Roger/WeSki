// The facts on a run's card (issue #1023), free for everyone and made on the phone from the saved map, so it works offline.
// The rating itself is shown above this card and comes from the resort; nothing here changes it. Numbers: src/runfacts.js.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { named, runLine, runShape, runSun } from './runfacts.js';
import { cls, runCss, runSym, scheme } from './rating.js';
import { unlistedNote } from './ontrail.js';

const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

/** What is not certain about a run's rating, the guess mark first. */
export function ratingNotes(resort, r) {
  const bits = [];
  if (r.u) bits.push('Rating not in the map data: shown as a guess');
  if (r.raised) bits.push('Rating raised: steeper than its OpenStreetMap rating');
  else if (!r.ok && !resort.sources?.ratings) bits.push('Rating not yet checked against the resort’s own list');
  const unl = unlistedNote(r);
  if (unl) bits.push(esc(unl));
  if (r.unof) bits.push('Not on the resort’s trail map: rating unconfirmed, may be ungroomed or unpatrolled');
  return bits;
}

/** The ratings of a run's pieces as HTML, hardest first where they differ, and the notes that belong to them. */
export function runRating(resort, pieces) {
  const signs = [...new Map(pieces.map((r) => [cls(resort, r), r])).entries()].sort((a, b) => b[0] - a[0]);
  return { signs: signs.map(([c, r]) => `<span class="${runCss(resort, r)}">${runSym(resort, r)}</span> ${esc(t(scheme(resort).names[c]))}`), notes: [...new Set(pieces.flatMap((r) => ratingNotes(resort, r)))] };
}

/** The pieces a run's pin stands for, the pinned one first. A pin kept over an update can hold numbers that now belong to
 *  another run, so a piece counts only while it still carries the pin's name. */
export const pinPieces = (resort, pin) => (pin.kind === 'trail' ? (pin.ids || []).map((i) => resort.trails.find((r) => r.id === i)).filter((r) => r && !r.hide && named(r, pin.name)) : []);

let last = {};     // the run worked out last: the sheet is drawn again every time something else on it changes

function factsOf(resort, geo, place, run, name) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz }).format(new Date());
  if (last.run === run && last.name === name && last.geo === geo && last.date === date) return last;
  const elev = (x, y) => geo.elev(x, y), line = runLine(resort.trails, run, elev, name), shape = runShape(line.pts, elev, line.gaps);
  const sun = shape && runSun(line.pts, { elev, W: geo.W, H: geo.H, zmax: resort.grid.zmax, date, tz: place.tz, lat: place.lat, lon: place.lon });
  last = { run, name, geo, date, pieces: line.pieces, whole: line.whole, shape, sun };
  return last;
}

/**
 * The card's HTML, or '' for a stretch too short to measure. run: the piece; name: the run meant, where two share it;
 * above: the pieces whose rating is already shown over the card. The numbers are for the whole run, so when its pieces are
 * rated differently from those, the card names all their ratings before the numbers: a red piece must not stand alone over
 * the steepness of a black one. fmt: { dist, height, dur (seconds), clock (a moment) }.
 */
export function runCard({ resort, geo, place, run, name = run.name, above = [run], fmt }) {
  const { shape: s, sun, whole, pieces } = factsOf(resort, geo, place, run, name);
  if (!s) return '';
  const line = (ts) => { const r = runRating(resort, ts); return [...r.signs, ...r.notes].join(' · '); };
  const rating = line(pieces), rated = rating === line(above) ? '' : `<p class="sub">${/* safe: escaped in runRating */ rating}</p>`;
  const deg = (x) => `${Math.round(Math.max(0, x))}°`;
  const lit = sun.reduce((sum, [a, b]) => sum + b - a, 0) / 1000;
  const rows = [
    ['Length', fmt.dist(s.len)],
    ['Vertical', fmt.height(Math.max(0, s.drop))],
    s.steep != null && ['Steepest part', s.steepAt < 20 ? t('{0}, at the top', deg(s.steep)) : t('{0}, {1} from the top', deg(s.steep), fmt.dist(s.steepAt))],
    ['Average steepness', deg(s.avg)],
    ['Direction it faces', t(s.faces == null ? 'More than one direction' : DIRS[s.faces])],
    ['In the sun today', lit ? `${fmt.dur(lit)} · ${sun.map(([a, b]) => `${fmt.clock(a)} – ${fmt.clock(b)}`.replace(/ /g, '\u00a0')).join(', ')}` : t('Not today')],
  ].filter(Boolean);
  const notes = [!whole && 'The map holds more than one stretch of this run. These numbers are for one of them.',
    place.coarse && 'Lower-detail terrain for this mountain: the 3D slopes look smoother than they are.',
    'Steepness: measured along the run over 50 m (about 160 ft). Short drops can be steeper. It does not change the rating, and it is not avalanche information.',
    'Sun: when at least half of the run is in it, if the sky is clear. Trees and mountains outside this map are not counted and can bring shade sooner.'].filter(Boolean);
  return `<div class="card run-facts"><h3>${t('About this run')}</h3>${rated}<dl>${rows.map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${notes.map((n) => `<p class="note">${esc(t(n))}</p>`).join('')}</div>`;
}
