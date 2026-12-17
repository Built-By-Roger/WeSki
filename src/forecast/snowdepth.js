// The "Snow depth" card of the day view (issue #555): the nearest measured snow depth, shown only when a station or a
// snow analysis near the resort gave one. It says where it was measured, how far away and how high. Nothing is estimated.
import { t } from '../i18n.js';
import { esc, locale } from './text.js';

const fmtDepth = (cm, imperial) => (imperial ? `${Math.round(cm / 2.54)} in` : `${Math.round(cm)} cm`);
const fmtChange = (cm, imperial) => `${cm > 0 ? '+' : cm < 0 ? '−' : '±'}${fmtDepth(Math.abs(cm), imperial)}`;
const fmtKm = (km, imperial) => (imperial ? `${(km / 1.609).toFixed(km < 16 ? 1 : 0)} mi` : `${km.toFixed(km < 10 ? 1 : 0)} km`);
const fmtAlt = (m, imperial) => (imperial ? `${Math.round(m * 3.28084).toLocaleString(locale())} ft` : `${Math.round(m).toLocaleString(locale())} m`);
const fmtWhen = (ms) => new Date(ms).toLocaleString(locale(), { weekday: 'short', hour: 'numeric', minute: '2-digit' });
// a daily source (GHCN-Daily) gives one value per UTC date and `at` is that date's end: only the date is known, not the hour
const fmtDay = (ms) => new Date(ms - 1).toLocaleDateString(locale(), { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The card's HTML for `depth` (the history's `snowDepth`), or '' when there is none or the day is not today. */
export function snowDepthCard(depth, day, imperial = false) {
  if (!depth || !Number.isFinite(depth.cm) || day?.daysAhead !== 0) return '';
  const where = depth.analysis
    ? t('From a snow analysis for this spot ({0}), not a station reading.', depth.label)
    : depth.station ? t('Measured at {0} ({1}).', depth.station, depth.label) : t('Measured by {0}.', depth.label);
  const place = [Number.isFinite(depth.km) ? t('{0} away', fmtKm(depth.km, imperial)) : '', Number.isFinite(depth.alt) ? t('at {0}', fmtAlt(depth.alt, imperial)) : ''].filter(Boolean).join(', ');
  const change = Number.isFinite(depth.change24h) ? `<span>${esc(t('Change in 24 hours: {0}', fmtChange(depth.change24h, imperial)))}</span>` : '';
  const fresh = Number.isFinite(depth.newSnow24h) ? `<span>${esc(t('New snow in 24 hours: {0}', fmtDepth(depth.newSnow24h, imperial)))}</span>` : '';
  return `<div class="card fc-depth"><h3>${t('Snow depth')}</h3>
    <div class="fc-depth-row"><b>${esc(fmtDepth(depth.cm, imperial))}</b>${change}${fresh}</div>
    <p class="fc-note">${esc(where)}${place ? ` ${esc(place)}.` : ''} ${esc(t('Last reading: {0}.', (depth.daily ? fmtDay : fmtWhen)(depth.at)))}</p></div>`;
}
