// The facts on a run's card (issue #1023), free for everyone and made on the phone from the saved map, so it works offline.
// The rating itself is shown above this card and comes from the resort; nothing here changes it. Numbers: src/runfacts.js.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { runLine, runShape, runSun } from './runfacts.js';

const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
let last = {};     // the run worked out last: the sheet is drawn again every time something else on it changes

function factsOf(resort, geo, place, run) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz }).format(new Date());
  if (last.run === run && last.geo === geo && last.date === date) return last;
  const elev = (x, y) => geo.elev(x, y), line = runLine(resort.trails, run, elev), shape = runShape(line.pts, elev);
  const sun = shape && runSun(line.pts, { elev, W: geo.W, H: geo.H, zmax: resort.grid.zmax, date, tz: place.tz, lat: place.lat, lon: place.lon });
  last = { run, geo, date, whole: line.whole, shape, sun };
  return last;
}

/** The card's HTML, or '' for a stretch too short to measure. fmt: { dist, height, dur (seconds), clock (a moment) }. */
export function runCard({ resort, geo, place, run, fmt }) {
  const { shape: s, sun, whole } = factsOf(resort, geo, place, run);
  if (!s) return '';
  const deg = (x) => `${Math.round(Math.max(0, x))}°`;
  const lit = sun.reduce((sum, [a, b]) => sum + b - a, 0) / 1000;
  const rows = [
    ['Length', fmt.dist(s.len)],
    ['Vertical', fmt.height(Math.max(0, s.drop))],
    ['Steepest part', s.steepAt < 20 ? t('{0}, at the top', deg(s.steep)) : t('{0}, {1} from the top', deg(s.steep), fmt.dist(s.steepAt))],
    ['Average steepness', deg(s.avg)],
    ['Direction it faces', t(s.faces == null ? 'More than one direction' : DIRS[s.faces])],
    ['In the sun today', lit ? `${fmt.dur(lit)} · ${sun.map(([a, b]) => `${fmt.clock(a)} – ${fmt.clock(b)}`.replace(/ /g, '\u00a0')).join(', ')}` : t('Not today')],
  ];
  const notes = [!whole && 'The map holds more than one stretch of this run. These numbers are for one of them.',
    place.coarse && 'Lower-detail terrain for this mountain: the 3D slopes look smoother than they are.',
    'Steepness: measured along the run over 50 m (about 160 ft). Short drops can be steeper. It does not change the rating, and it is not avalanche information.',
    'Sun: when at least half of the run is in it, if the sky is clear. Trees and mountains outside this map are not counted and can bring shade sooner.'].filter(Boolean);
  return `<div class="card run-facts"><h3>${t('About this run')}</h3><dl>${rows.map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${notes.map((n) => `<p class="note">${esc(t(n))}</p>`).join('')}</div>`;
}
