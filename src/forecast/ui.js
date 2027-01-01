import { t } from '../i18n.js';
import { prefs } from '../store.js';
import { roundHalfUp } from './score/index.js';
import { loadCatalog, searchResorts, sameName, resortFor, canForecast, hasHeights } from './resorts.js';
import { VIEW_KEY, loadList, saveList, syncList, add, insertAt, sortRows, scoredDay, topPickId, closeCallIds } from './watchlist.js';
import { loadHistory, loadWeather } from '../weather.js';
import { snowDepthCard } from './snowdepth.js';
import { avalancheSlot } from '../avalanche.js';
import { webcamLink } from '../webcams.js';
import { createPinScreen } from './pinscreen.js';
import { setupGrid } from './gridkeys.js';
import { createTripScreen } from './tripscreen.js';
import { createPowderScreen } from './powderscreen.js';
import { MATCH_KM } from './pin.js';
import { loadForecast, withHistory, sourceAgeHours, columnDates, bandOf, timeBlocks, windowSummary, blockOfHour, ageHoursOf, isStale, rescored, localToday, statusAgeHours } from './data.js';
import { outlookCard } from './outlookcard.js';
import { laterDates, outlookDays, rangeText } from './outlook.js';
import { ICON_WORDS, dayWeather, farWeather, weatherIcon } from './dayweather.js';
import { FREE_FORECAST_DAYS, forecastActionPaid, tasteResort, tasteDates, forecastDayOpen } from '../passrules.js';
import { dayStats } from './daystats.js';
import { FC_SHEETS } from './sheets.js';
import { esc, codeText, CODE_TEXT, ageText, fmtHour, fmtHourRange, fmtWeekday, fmtDayNumber, fmtLongDate, fmtShortDate, locale } from './text.js';

const SHEETS = FC_SHEETS;
const FLASH_MS = 4000;

let host = null;
const fc = {
  list: [], data: new Map(), started: false, view: { sortDate: null }, updating: false, footer: '',
  scrollLeft: 0, scrollTop: 0, bodyScroll: 0, focusSel: null,
  catalog: null, catalogError: false, q: '', added: [], saveFailed: null, editRows: [], listSaveFailed: false,
  flash: null, tod: null, pinDraft: null, pinView: null, dayFrom: null, fold: false,
  pick: null,   // without a pass: the mountain chosen with "Change mountain" (shown before the one you are at)
};

/** Errors are spoken at once (the assertive region inside the panel); everything else politely. */
const alertMsg = (msg) => (host.alert ?? host.announce)(msg);
export const isForecastSheet = (name) => SHEETS.includes(name);

export function init(h) {
  host = h;
  fc.list = loadList(prefs);
  fc.view = { sortDate: null, ...prefs.get(VIEW_KEY, {}) };
  window.addEventListener('online', () => { if (isForecastSheet(host.sheet())) { host.announce(t('Back online. Updating forecasts.')); loadAll(true); } });
}

const online = () => typeof navigator === 'undefined' || navigator.onLine !== false;
const regionOf = (r) => (r.pin ? t('Dropped pin') : r.region);
const nameOf = (r) => (sameName(fc.list, r) ? `${r.name}, ${regionOf(r)}` : r.name);
const coords = (r) => `${r.baseLat.toFixed(3)}, ${r.baseLon.toFixed(3)}`;
const place = (r) => (r.pin ? coords(r) : [r.region, r.country].filter(Boolean).join(' · '));
const pinTags = (r) => (r.pin ? `<span class="tag">${t('Pinned')}</span> <span class="tag warn">${t('Terrain unverified')}</span>` : '');
const MISSING = { top: () => t('Summit height estimated'), base: () => t('Base height estimated'), points: () => t('Location approximate') };
const pinNotes = (r) => [
  t('Pinned mountain, terrain unverified: this forecast is for the point you pinned, not for checked lifts and runs.'),
  r.top == null ? t('One point only, so this is one estimate for the whole mountain, with lower confidence.') : '',
  r.tzGuessed ? t('Time zone estimated from the pin’s position.') : '',
].filter(Boolean);
const missingNotes = (r) => (r.pin ? pinNotes(r) : (r.missing ?? []).map((k) => MISSING[k]?.()).filter(Boolean));
const unavailableText = (r) => (hasHeights(r) ? t('Forecast unavailable: no time zone data for this mountain.') : t('Forecast unavailable: no height data for this mountain.'));
const entry = (id) => fc.data.get(id) ?? { state: 'loading' };
function current(resort) {
  const e = entry(resort.id);
  if (e.fc) {
    const next = rescored(e.fc);
    if (next !== e.fc) setEntry(resort, { fc: next });
  }
  return entry(resort.id);
}
// Part of the SkiWithMe Pass (owners, 2026-12-29): without one, the first six days of any mountain, one at a time.
const hasPass = () => host.pass?.() ?? true;
const tasteOf = () => tasteResort(fc.here, fc.list, fc.pick);
const todayOf = (r) => (r?.tz ? localToday(r.tz) : null);

// The mountain the skier is at, when the Forecast opens from inside a resort (setHere): shown first, tagged
// "You're here", even when it is not on their list; "Keep on my list" saves it.
const hereExtra = () => (fc.here && !fc.list.some((r) => r.id === fc.here.id) ? [fc.here] : []);
const rows = () => [...hereExtra(), ...fc.list].map((resort) => { const e = current(resort); return { resort, entry: e, forecast: e.fc }; });
const canonicalId = (id) => fc.catalog?.getResort(id)?.id ?? id;
const onList = (id) => fc.list.some((r) => canonicalId(r.id) === canonicalId(id));
const dayOf = (forecast, date) => scoredDay(forecast, date);
const farOf = (forecast, date) => outlookDays(forecast?.weather?.outlook).find((d) => d.date === date);

// ---------- units
const imperial = () => host.units() === 'imperial';
const fmtTemp = (c) => (c == null ? '–' : `${Math.round(imperial() ? c * 1.8 + 32 : c)}°${imperial() ? 'F' : 'C'}`);
const fmtSpeed = (ms) => (ms == null ? '–' : `${Math.round(imperial() ? ms * 2.23694 : ms * 3.6)} ${imperial() ? 'mph' : 'km/h'}`);
// The very-cold note carries °C from the engine; show it in the viewer's units.
const noteShown = (n) => (n.code === 'NT_VERY_COLD' ? { ...n, params: [fmtTemp(n.params?.[0])] } : n);
const fmtSnow = (cm) => (imperial() ? `${(cm / 2.54).toFixed(cm < 25.4 ? 1 : 0)} in` : `${Math.round(cm)} cm`);
const fmtAmount = (cm) => (imperial() ? `${Math.round(cm / 2.54)} in` : `${Math.round(cm)} cm`);
const fmtRain = (mm) => (imperial() ? `${(mm / 25.4).toFixed(1)} in` : `${Math.round(mm)} mm`);
const fmtAlt = (m) => (imperial() ? `${Math.round(m * 3.28084).toLocaleString(locale())} ft` : `${Math.round(m).toLocaleString(locale())} m`);
const fmtVis = (m) => (m == null ? '–' : imperial() ? `${(m / 1609.34).toFixed(m < 1609 ? 1 : 0)} mi` : `${(m / 1000).toFixed(m < 1000 ? 1 : 0)} km`);

// ---------- loading
function setEntry(resort, patch) {
  fc.data.set(resort.id, { ...entry(resort.id), ...patch });
}

function focusKey() {
  const el = document.activeElement;
  if (!el || el === document.body || !document.querySelector('#sheet-body')?.contains(el)) return null;
  const q = (k, v) => (v == null ? '' : `[${k}="${CSS.escape(v)}"]`);
  const d = el.dataset;
  if (d.act) return `[data-act="${CSS.escape(d.act)}"]${q('data-r', d.r)}${q('data-d', d.d)}${q('data-dir', d.dir)}${q('data-v', d.v)}`;
  if (d.row) return q('data-row', d.row);
  return el.id ? `#${CSS.escape(el.id)}` : null;
}

function redraw() {
  const sheet = host.sheet();
  if (sheet !== 'forecast' && sheet !== 'fcday' && sheet !== 'fctrip') return;
  const own = !fc.focusSel;
  if (own) fc.focusSel = focusKey();
  host.render();
  if (own) fc.focusSel = null;
}

async function loadOne(resort, force) {
  if (!canForecast(resort)) { setEntry(resort, { state: 'nodata' }); redraw(); return; }
  if (!fc.data.has(resort.id)) setEntry(resort, { state: 'loading' });
  try {
    const forecast = await loadForecast(resort, force, (place, again, opts) => loadWeather(place, again, { ...opts, outlook: host.askPassParts?.() ?? true }));
    setEntry(resort, { state: 'ok', fc: forecast, failedRefresh: force && forecast.stale });
    addHistory(resort, forecast, force);
  } catch (e) {
    if (entry(resort.id).fc) setEntry(resort, { failedRefresh: true });
    else setEntry(resort, { state: 'error' });
  }
  redraw();
}

async function addHistory(resort, forecast, force) {
  if (forecast.history && !force) return;
  try {
    const history = await loadHistory(forecast.resort, force);
    const shown = entry(resort.id).fc;
    if (!history || shown?.at !== forecast.at) return;
    setEntry(resort, { fc: withHistory(shown, history) });
    redraw();
  } catch { /* the forecast stays as drawn */ }
}

export async function loadAll(force = false) {
  const watched = [...fc.list];
  if (force && fc.updating) return;
  fc.updating = force;
  fc.footer = '';
  if (force) redraw();
  await Promise.all(watched.map((r) => loadOne(r, force)));
  fc.updating = false;
  if (force) {
    const failed = watched.filter((r) => entry(r.id).state === 'error').length;
    const stale = watched.some((r) => entry(r.id).failedRefresh);
    if (!online() && (failed || stale)) fc.footer = t('You’re offline. Forecasts will refresh when you’re back online.');
    else if (failed) fc.footer = failed === 1 ? t('Updated. 1 mountain couldn’t load.') : t('Updated. {0} mountains couldn’t load.', failed);
    else if (stale) fc.footer = t('Couldn’t refresh. Showing forecasts as of {0}.', clock(Math.min(...watched.map((r) => entry(r.id).fc.at))));
    else host.toast(t('Forecasts updated'), 6000);
    if (fc.footer) host.announce(fc.footer);
  }
  // every mountain failed while online: the error card shows, and is spoken at once (N-S1-04)
  if (watched.length && online() && watched.every((r) => entry(r.id).state === 'error')) alertMsg(t('Couldn’t load any forecasts. Your mountains are saved. Check your connection and try again.'));
  redraw();
}

function syncWatchlist() {
  loadCatalog().then((c) => {
    fc.catalog = c;
    fc.catalogError = false;
    const { list, changed } = syncList(fc.list, (id) => resortFor(c, id));
    if (!changed) return;
    fc.list = list;
    saveList(prefs, list);
    fc.data.clear();
    loadAll(false);
  }).catch(() => {});
}

function start() {
  if (fc.started) return;
  fc.started = true;
  syncWatchlist();
  fc.list.filter((r) => !fc.data.has(r.id)).forEach((r) => setEntry(r, { state: 'loading' }));
  loadAll(false);
}

/** Open the Forecast at this mountain (a resort id), or with none (from the start screen). */
export function setHere(id) {
  fc.pick = null;
  fc.hereId = id || null;
  fc.here = id ? fc.list.find((r) => r.id === id) ?? null : null;
  if (!id || fc.here) return;
  loadCatalog().then((c) => {
    fc.catalog ??= c;
    const resort = resortFor(c, id);
    if (!resort || fc.hereId !== id || !canForecast(resort)) return;
    fc.here = resort;
    if (!fc.data.has(resort.id)) setEntry(resort, { state: 'loading' });
    redraw();
    loadOne(resort, false);
  }).catch(() => {});
}

export function onClose() {
  pin.leave();
  fc.started = false;
  fc.editRows = [];
  fc.added = [];
}

const clock = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });

// ---------- small pieces
const tag = (text) => `<span class="tag">${t(text)}</span>`;

function credits(forecasts) {
  const sources = new Set(forecasts.flatMap((f) => [f?.source, f?.fillSource]).filter(Boolean)); // fillSource: MET Norway past the US horizon (#205)
  // the sources themselves are on the credits page (owner, 2026-12-01): one link here keeps the screen clean, and the
  // CC BY sources (MET Norway, MeteoSwiss) allow credit by a link
  if (!sources.size) return '';
  return `<p data-info="forecast"><b>${t('Forecast')}:</b> <a href="/legal/credits#wx" target="_blank" rel="noopener noreferrer">${t('Credits')}</a>${sources.has('met') ? ` · ${t('gusts estimated')}` : ''}</p>`;
}

const back = (act, label) => `<button class="fc-back" data-act="${esc(act)}">‹ ${esc(t(label))}</button>`;

const offlineBanner = () => (online() ? '' : `<div class="wx-note warn">${t('You’re offline. Showing saved forecasts.')}</div>`);

function windowText(w) {
  if (w.kind === 'exact') return fmtHourRange(w.start, w.end);
  if (w.kind === 'broad') return t(w.block.label);
  return w.kind === 'hidden' ? '' : t('Under 3 h of data');
}


const ageLine = (forecast) => (forecast.serverStale
  ? t('Forecast is {0} h old: the weather service isn’t answering', Math.round(sourceAgeHours(forecast.weather, forecast.at) ?? ageHoursOf(forecast.at)))
  : ageText(ageHoursOf(forecast.at)));

// ---------- S1 calendar
const degrees = (c) => (c == null ? '–' : `${Math.round(imperial() ? c * 1.8 + 32 : c)}°`);

/** The weather lines of a day's box, below its score: high and low, new snow (or rain), wind. */
function weatherLines(w) {
  if (!w) return '';
  const wet = w.snow >= 0.5 ? `<span class="wx-snow">❄ ${esc(fmtSnow(w.snow))}</span>` : w.rain >= 0.5 ? `<span class="wx-rain">${esc(fmtRain(w.rain))}</span>` : `<span class="wx-none">❄ 0 ${imperial() ? 'in' : 'cm'}</span>`;
  return `<span class="wx-t"><b>${degrees(w.hi)}</b> ${degrees(w.lo)}</span>${w.snow == null && w.rain == null ? '' : wet}<span class="wx-w">${esc(fmtSpeed(w.wind))}</span>`;
}

/** The same in words, for screen readers. */
const weatherWords = (w) => (w ? [w.icon ? t(ICON_WORDS[w.icon]) : '', `${fmtTemp(w.hi)} / ${fmtTemp(w.lo)}`, w.snow >= 0.5 ? `${t('New snow')} ${fmtSnow(w.snow)}` : w.rain >= 0.5 ? `${t('Rain')} ${fmtRain(w.rain)}` : '', w.wind == null ? '' : `${t('Wind')} ${fmtSpeed(w.wind)}`].filter(Boolean) : []);

function cellHtml(row, date) {
  const { resort, entry: e } = row;
  const label = nameOf(resort);
  const long = fmtLongDate(date);
  const open = `data-act="fc-day" data-r="${esc(resort.id)}" data-d="${esc(date)}"`;
  if (e.state === 'loading') return `<td><button class="fc-cell skeleton" ${open} aria-label="${esc(t('{0}, {1}: {2}.', label, long, t('Loading forecasts…')))}"><span class="chip"><span class="sk"></span></span></button></td>`;
  const day = dayOf(row.forecast, date), later = farOf(row.forecast, date), w = dayWeather(row.forecast, date) ?? (later ? farWeather(later) : null);
  const box = (cls, act, wx, top, words) => `<td><button class="fc-cell ${cls}" ${act} aria-label="${esc(t('{0}, {1}: {2}.', label, long, [...words, ...weatherWords(wx)].join(', ')))}"><span class="chip">${/* safe: fixed drawings (src/forecast/dayweather.js) */ weatherIcon(wx?.icon) || '<span class="wx-ic"></span>'}${top}${weatherLines(wx)}</span></button></td>`;
  const plain = (cls, top, line) => box(cls, open, w, `<b class="sc st">${top}</b><span class="lb">${line === t('Closed') ? line : ''}</span>`, [line]);
  if (!day) return plain('none', '–', later ? t('No ski score yet') : t('No forecast'));
  if (day.status === 'closed') return plain('closed', '⊘', t('Closed'));
  if (day.status === 'insufficient') return plain('insuff', '–', t('Insufficient data'));
  const { shown, band, label: word } = bandOf(day.score);
  return box(`b${band}`, open, w, `<b class="sc"><span>${estMark(day)}${shown}</span></b><span class="lb">${t(word)}</span>`, scoreWords(day, `${shown} ${t(word)}`));
}

const lowConfidence = (day) => day.confidence?.level === 'Low';
/** Marked with ~ : the estimated days, and the last hourly days (6 and 7) when the engine's confidence in them is Low. */
const uncertain = (day) => day.estimate || (day.daysAhead >= 5 && lowConfidence(day));
const estMark = (day) => (uncertain(day) ? '<i class="est">~</i>' : '');
const scoreWords = (day, score) => (uncertain(day) ? [t('Estimated score {0}', score), ...(day.estimate ? [] : [t('Confidence: {0}', t('Low'))])] : [score]);

const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21h4"/><path class="cut" d="M4 4l16 16"/></svg>';
/** The bell that switches powder alerts on and off for one mountain; none for a dropped pin, which cannot be followed. */
function bellHtml(resort, wide = false) {
  if (!host.powder || !powderList().some((r) => r.id === resort.id)) return '';
  const on = hasPass() && host.powder.follows(resort.id);
  return `<button class="fc-bell${on ? ' on' : ''}${wide ? ' wide' : ''}" data-act="fc-bell" data-r="${esc(resort.id)}" aria-pressed="${on ? 'true' : 'false'}"${wide ? '' : ` aria-label="${esc(t('Powder alerts for {0}', nameOf(resort)))}"`}>${/* safe: a fixed drawing */ BELL}${wide ? `<span>${on ? t('Powder alerts on') : t('Powder alerts off')}</span>` : ''}</button>`;
}
function toggleBell(id) {
  const resort = powderList().find((r) => r.id === id), want = !host.powder.follows(id);
  if (!resort) return;
  focusSel(`[data-act="fc-bell"][data-r="${id}"]`);
  if (!host.powder.bell(id, want)) { host.toast(t('10 mountains at most.')); return; }
  host.render();
  const s = host.powder.state();
  host.toast(want ? `${t('Powder alerts on for {0}: {1} or more.', nameOf(resort), fmtAmount(host.powder.amountOf(id)))}${host.powder.offered() && !s.push ? ` ${t('For a phone notification, open “{0}”.', t('Powder alerts'))}` : ''}` : t('Powder alerts off for {0}.', nameOf(resort)));
}

function rowHtml(row, dates, topId, closeIds = null) {
  const { resort, entry: e } = row;
  const flash = fc.flash?.id === resort.id ? ` flash` : '';
  const newTag = fc.flash?.id === resort.id && fc.flash.isNew ? `<span class="tag fc-new">${t('New')}</span>` : '';
  const here = fc.hereId === resort.id
    ? `<span class="tag fc-here">${t('You’re here')}</span>${fc.list.some((r) => r.id === resort.id) ? '' : `<button class="btn sm alt fc-keep" data-act="fc-keep" data-r="${esc(resort.id)}">${t('Keep on my list')}</button>`}`
    : '';
  // a fresh forecast's age is in the footer; the row only says it when it is old, to keep the rows short (#547)
  const old = row.forecast && (isStale(ageHoursOf(row.forecast.at)) || row.forecast.serverStale);
  const age = old ? `<small class="fc-age old">${ageLine(row.forecast)}</small>` : '';
  const head = `<th scope="row" class="fc-rowhead${flash}" data-row="${esc(resort.id)}" tabindex="-1"><b translate="no">${esc(resort.name)}</b><small translate="no">${esc(resort.pin ? coords(resort) : resort.region)}</small>${pinTags(resort)}${age}${topId === resort.id ? tag('Top pick') : ''}${closeIds?.includes(resort.id) ? tag('Close call') : ''}${newTag}${here}${bellHtml(resort)}</th>`;
  if (e.state === 'nodata') return `<tr>${head}<td colspan="${dates.length}" class="fc-failed"><span>${esc(unavailableText(resort))}</span></td></tr>`;
  if (e.state === 'error') {
    const msg = online() ? t('Couldn’t load the forecast for {0}.', nameOf(resort)) : t('Not saved on this device while you’re offline.');
    return `<tr>${head}<td colspan="${dates.length}" class="fc-failed"><span>${esc(msg)}</span> <button class="btn sm alt" data-act="fc-retry" data-r="${esc(resort.id)}" aria-label="${esc(t('Try again: {0}', nameOf(resort)))}">${t('Try again')}</button></td></tr>`;
  }
  return `<tr>${head}${dates.map((d) => cellHtml(row, d)).join('')}</tr>`;
}

function emptyCalendar() {
  return `<div class="card fc-empty"><h3>${t('Where should you ski?')}</h3><p class="sub">${t('Add mountains to your list and compare their ski scores for the week.')}</p><button class="btn" data-act="fc-add">${t('Add a mountain')}</button></div>`;
}

/** The free forecast: the first days' scores for one mountain at a time, then the way to the full forecast. */
function tasteDayCard(resort, forecast, date, i) {
  const when = i > 1 ? fmtShortDate(date) : `${i ? t('Tomorrow') : t('Today')} · ${fmtShortDate(date)}`;
  const day = dayOf(forecast, date);
  const open = `data-act="fc-day" data-r="${esc(resort.id)}" data-d="${esc(date)}"`;
  if (!day || day.status === 'closed' || day.status === 'insufficient') {
    const word = !day ? t('No forecast') : day.status === 'closed' ? t('Closed') : t('Insufficient data');
    return `<button class="fc-cell none fc-taste-day" ${open}><span class="win">${esc(when)}</span><b class="st">${esc(word)}</b></button>`;
  }
  const { shown, band, label: word } = bandOf(day.score);
  const w = dayWeather(forecast, date);
  return `<button class="fc-cell b${band} fc-taste-day" ${open} aria-label="${esc(t('{0}, {1}: {2}.', resort.name, fmtLongDate(date), [...scoreWords(day, `${shown} ${t(word)}`), ...weatherWords(w)].join(', ')))}"><span class="win">${esc(when)}</span><span class="fc-taste-top">${/* safe: fixed drawings (src/forecast/dayweather.js) */ weatherIcon(w?.icon)}<span class="sc"><b>${estMark(day)}${shown}</b><span class="lb">${t(word)}</span></span></span><span class="fc-taste-wx">${weatherLines(w)}</span></button>`;
}

const tableNote = () => `<p data-info="table">${t('Weather at the summit. A score with ~ is an estimate for a day further ahead.')}</p>`;

function sheetTaste() {
  const resort = tasteOf();
  const lockCard = `<div class="card fc-lock"><h3>${t('See all your mountains and the later days with a pass')}</h3><p class="sub">${esc(t('Free: {0} days starting today, at any mountain, one at a time. With a pass: all your mountains in one calendar, the later days and sorting by day.', FREE_FORECAST_DAYS))}</p><button class="btn" data-act="fc-upsell">${t('See the full forecast')} <span class="pass-badge">${t('Pass')}</span></button></div>`;
  if (!resort) return [t('Forecast'), `<div class="card fc-empty"><h3>${t('Where should you ski?')}</h3><p class="sub">${esc(t('Free: {0} days starting today, at any mountain, one at a time. With a pass: all your mountains in one calendar, the later days and sorting by day.', FREE_FORECAST_DAYS))}</p><button class="btn" data-act="fc-choose">${t('Choose a mountain')}</button></div>${lockCard}`, false];
  if (!fc.started) { fc.started = true; syncWatchlist(); }
  if (!fc.data.has(resort.id)) { setEntry(resort, { state: 'loading' }); loadOne(resort, false); }
  const e = current(resort);
  const forecast = e.fc;
  let body;
  if (e.state === 'nodata') body = `<div class="card"><p class="sub">${esc(unavailableText(resort))}</p></div>`;
  else if (!forecast && e.state === 'loading') body = `<div class="card"><span class="sk big"></span><p class="sub">${t('Loading forecasts…')}</p></div>`;
  else if (!forecast) body = `<div class="card"><p class="sub">${online() ? esc(t('Couldn’t load the forecast for {0}.', nameOf(resort))) : t('Not saved on this device while you’re offline.')}</p><button class="btn alt" data-act="fc-retry" data-r="${esc(resort.id)}">${t('Try again')}</button></div>`;
  else {
    const dates = tasteDates(forecast.scored.days.map((d) => d.date), todayOf(resort));
    body = dates.length
      ? `<div class="fc-taste">${dates.map((d, i) => tasteDayCard(resort, forecast, d, i)).join('')}</div>`
      : `<div class="card"><p class="sub">${t('No forecast')}</p><button class="btn alt" data-act="fc-retry" data-r="${esc(resort.id)}">${t('Try again')}</button></div>`;
  }
  const here = fc.hereId === resort.id ? `<span class="tag fc-here">${t('You’re here')}</span>` : '';
  const more = fc.list.length > 1 || (fc.here && fc.list.length) ? `<p class="fc-note">${t('Your other mountains are kept on your list for when you have a pass.')}</p>` : '';
  return [t('Forecast'), `${offlineBanner()}
    <div class="card fc-taste-head"><b translate="no">${esc(resort.name)}</b> <small translate="no">${esc(resort.pin ? coords(resort) : resort.region || '')}</small> ${here}<button class="btn sm alt fc-change" data-act="fc-choose">${t('Change mountain')}</button></div>
    ${body}${more}${lockCard}${forecast ? tableNote() + credits([forecast]) : ''}`, false];
}

export function sheetCalendar() {
  if (!hasPass()) return sheetTaste();
  start();
  if (!fc.list.length && !fc.here && !fc.editRows.some((r) => r.removed)) return [t('Forecast'), emptyCalendar(), false];
  const all = rows();
  const forecasts = all.map((r) => r.forecast).filter(Boolean);
  const dates = columnDates(forecasts);
  const cols = [...dates, ...laterDates(dates, forecasts.map((f) => f.weather?.outlook))];   // days 8 to 15, further to the right
  const sortDate = cols.includes(fc.view.sortDate) ? fc.view.sortDate : null;
  const shown = sortRows(all, sortDate);
  // in your own order, the mountain you are at comes first
  const hi = !sortDate && fc.hereId ? shown.findIndex((r) => r.resort.id === fc.hereId) : -1;
  if (hi > 0) shown.unshift(...shown.splice(hi, 1));
  const closeIds = sortDate ? closeCallIds(all, sortDate) : null;
  const topId = sortDate && !closeIds ? topPickId(all, sortDate) : null;
  const failedAll = all.length > 0 && all.every((r) => r.entry.state === 'error');
  const todays = [...hereExtra(), ...fc.list].filter((r) => r.tz).map((r) => localToday(r.tz)).sort();
  // short labels keep the columns narrow: "Tomorrow" is the weekday name, and still spoken in each cell's date
  const dayLabel = (d) => (d === todays[0] ? t('Today') : fmtWeekday(d));
  const head = cols.map((d) => `<th scope="col" aria-sort="${d === sortDate ? 'descending' : 'none'}"><button class="fc-datehead${d === sortDate ? ' on' : ''}" data-act="fc-sort" data-d="${esc(d)}"><span>${dayLabel(d)}</span><b>${fmtDayNumber(d)}</b><i aria-hidden="true">${d === sortDate ? '↓' : '↕'}</i></button></th>`).join('');
  const table = dates.length
    ? `<div class="fc-scroll"><table class="fc-grid${cols.length > dates.length ? ' more' : ''}"><caption class="sr">${t('Ski score for each mountain on your list, by date')}</caption><thead><tr><th scope="col" class="fc-corner"><span class="sr">${t('Mountain')}</span></th>${head}</tr></thead><tbody>${shown.map((r) => rowHtml(r, cols, topId, closeIds)).join('')}</tbody></table></div>`
    : `<div class="fc-scroll"><table class="fc-grid"><tbody>${shown.map((r) => rowHtml(r, ['·'], null)).join('')}</tbody></table></div>`;
  const sortLine = sortDate
    ? `<p class="fc-sortline">${t('Sorted by {0}', fmtShortDate(sortDate))} <button class="btn sm alt" data-act="fc-unsort">${t('Show your order')}</button></p>`
    : '';
  const ages = forecasts.map((f) => f.at);
  const updated = ages.length ? ageText(ageHoursOf(Math.min(...ages))) : '';
  const stale = forecasts.some((f) => isStale(ageHoursOf(f.at)));
  const refreshLabel = fc.updating ? t('Updating…') : online() ? t('Refresh') : t('Refresh when online');
  return [t('Forecast'), `
    ${offlineBanner()}
    ${failedAll && online() ? `<div class="card"><p class="sub">${t('Couldn’t load any forecasts. Your mountains are saved. Check your connection and try again.')}</p><button class="btn alt" data-act="fc-refresh">${t('Try again')}</button></div>` : ''}
    <div class="fc-top"><div class="fc-actions" role="group" aria-label="${esc(t('Forecast actions'))}"><button class="btn sm alt" data-act="fc-add">${t('Add a mountain')}</button><button class="btn sm alt" data-act="fc-edit">${t('Edit list')}</button>${host.powder ? `<button class="btn sm alt" data-act="fc-powder">${t('Powder alerts')}</button>` : ''}</div>
    <div class="fc-fresh"><small${stale ? ' class="old"' : ''}>${esc(fc.updating ? t('Updating…') : updated)}</small><button class="fc-reload${fc.updating ? ' on' : ''}" data-act="fc-refresh" aria-label="${esc(refreshLabel)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/></svg></button></div></div>
    ${fc.footer ? `<p class="fc-line">${esc(fc.footer)}</p>` : ''}
    ${sortLine}
    ${table}
    ${tableNote()}
    ${credits(forecasts)}`, false];
}

/** No published opening hours or season for this resort: the score assumes the lifts are running (issue #50). */
export const seasonUnknown = (forecast) => !forecast?.status || forecast.status.assumed === true || !forecast.status.season;

// ---------- S2 day view
function chartSvg(day) {
  const ski = day.hours.filter((h) => h.ski);
  const W = 320, H = 150, top = 24, bottom = 112, pad = 6, slot = (W - pad * 2) / ski.length, bw = slot * 0.62;
  const inWin = (h) => day.window && h.hour >= day.window.start && h.hour < day.window.end;
  const bar = (h, i) => {
    const x = pad + i * slot + (slot - bw) / 2;
    if (h.score == null) return `<text x="${x + bw / 2}" y="${bottom - 4}" text-anchor="middle" class="fc-t">–</text>`;
    const ht = Math.max(2, (h.score / 100) * (bottom - top));
    const peak = day.peakHour && h.hour === day.peakHour.hour;
    return `<rect x="${x}" y="${bottom - ht}" width="${bw}" height="${ht}" rx="3" class="fc-bar${inWin(h) ? ' best' : ''}"/><text x="${x + bw / 2}" y="${bottom - ht - 4}" text-anchor="middle" class="fc-t">${roundHalfUp(h.score)}</text>${peak ? `<text x="${x + bw / 2}" y="${top - 8}" text-anchor="middle" class="fc-peak">▲</text>` : ''}`;
  };
  const labels = ski.map((h, i) => `<text x="${pad + i * slot + slot / 2}" y="${bottom + 14}" text-anchor="middle" class="fc-t small">${esc(fmtHour(h.hour))}</text>`).join('');
  const first = ski.findIndex(inWin), last = ski.length - 1 - [...ski].reverse().findIndex(inWin);
  const bracket = first >= 0 ? `<path d="M${pad + first * slot + 3} ${bottom + 22}v5h${(last - first + 1) * slot - 6}v-5" class="fc-bracket"/>` : '';
  const label = t('Hourly ski score from {0} to {1}.', fmtHour(ski[0].hour), fmtHour(ski[ski.length - 1].hour + 1));
  return `<svg class="fc-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${ski.map(bar).join('')}${labels}${bracket}</svg>`;
}

function hourList(day) {
  return `<ol class="fc-hours" role="list">${day.hours.filter((h) => h.ski).map((h) => {
    if (h.score == null) return `<li><b>${esc(fmtHour(h.hour))}</b><span>${t('No data')}</span></li>`;
    const { shown, label } = bandOf(h.score);
    const tags = [day.window && h.hour >= day.window.start && h.hour < day.window.end ? tag('Best window') : '', day.peakHour?.hour === h.hour ? tag('Peak hour') : ''].join('');
    return `<li><b>${esc(fmtHour(h.hour))}</b><span>${shown} ${t(label)}</span><span class="sub">${esc(codeText(h.factor, 'Not in forecast'))}</span>${tags}</li>`;
  }).join('')}</ol>`;
}

function siteCard(resort, forecast, day) {
  const blocks = timeBlocks(day);
  if (!blocks.length) return '';
  const peak = day.peakHour ? blockOfHour(day.peakHour.hour) : blocks[0];
  const pick = blocks.find((b) => b.id === fc.tod) ?? blocks.find((b) => b.id === peak?.id) ?? blocks[0];
  const rep = day.hours.find((h) => h.ski && h.hour === pick.from + Math.floor((pick.to - pick.from) / 2)) ?? day.hours.find((h) => h.ski && h.score != null);
  const single = forecast.scored.siteMode === 'single';
  const singleKey = forecast.scored.siteReason === 'base_missing' ? 'summit' : 'base';
  const col = (title, siteKey, hourSite) => {
    const w = forecast.weather[siteKey]?.hourly;
    const i = w ? w.time.indexOf(rep.time) : -1;
    const v = (k) => (i >= 0 ? w[k][i] : null);
    const none = !hourSite || i < 0;
    const val = (x) => (none ? '–' : x);
    return `<div class="fc-site"><h4>${title}</h4>
      <dl><dt>${t('Temperature')}</dt><dd>${val(fmtTemp(v('temperature_2m')))}</dd>
      <dt>${t('Wind')}</dt><dd>${val(fmtSpeed(v('wind_speed_10m')))}</dd>
      <dt>${t('Gusts')}</dt><dd>${val(fmtSpeed(v('wind_gusts_10m')))}</dd>
      <dt>${t('Precipitation')}</dt><dd>${none ? t('Not in forecast') : esc(codeText(hourSite.precip, 'Not in forecast'))}</dd>
      <dt>${t('Visibility')}</dt><dd>${val(fmtVis(v('visibility')))}</dd>
      <dt>${t('Snow surface')}</dt><dd>${none ? t('Not in forecast') : esc(codeText(hourSite.surface, 'Not in forecast'))}</dd></dl></div>`;
  };
  const cols = single ? col(t('Mountain (one estimate)'), singleKey, rep.base ?? rep.upper) : col(t('Base'), 'base', rep.base) + col(t('Summit'), 'summit', rep.upper);
  const switcher = `<div class="seg solid fc-tod" role="group" aria-label="${esc(t('Time of day'))}">${blocks.map((b) => `<button data-act="fc-tod" data-v="${esc(b.id)}" aria-pressed="${b.id === pick.id}" class="${b.id === pick.id ? 'on' : ''}">${esc(t(b.label))}</button>`).join('')}</div>`;
  return `<div class="card"><h3>${t('Base and summit')}</h3>${switcher}<p class="sub">${esc(fmtHour(rep.hour))}</p><div class="fc-sites${single ? ' one' : ''}">${cols}</div></div>`;
}

// ---------- the day view's parts (issue #547): score ring, key-stat tiles, best time, why, details folded away
const RING_R = 42, RING_C = 2 * Math.PI * RING_R;

function ringHtml(shown, band) {
  const len = (Math.max(0, Math.min(100, shown)) / 100) * RING_C;
  return `<div class="fc-ring b${band}" role="img" aria-label="${esc(`${shown}, ${t('Score out of 100')}`)}"><svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${RING_R}" class="trk"/><circle cx="50" cy="50" r="${RING_R}" class="val" stroke-dasharray="${len.toFixed(1)} ${RING_C.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div class="in" aria-hidden="true"><b>${shown}</b><small>${t('of 100')}</small></div></div>`;
}

const HOLD_TEXT = { unlikely: 'Wind holds unlikely', possible: 'Wind holds possible', likely: 'Wind holds likely' };

/** The key-stat tiles: only figures the forecast has. A tile with no data is left out. */
function statTiles(forecast, day) {
  const st = dayStats(forecast, day);
  if (!st) return '';
  const tile = (label, value, sub) => `<div class="fc-tile"><small>${label}</small><b>${value}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  const where = st.single ? '' : `${st.site === 'summit' ? t('Summit') : t('Base')} · `;
  const tiles = [
    st.newSnow == null ? '' : tile(t('New snow'), esc(fmtSnow(st.newSnow)), t('24 h before the lifts open')),
    st.surface ? tile(t('Snow surface'), esc(codeText(st.surface, 'Not in forecast')), where + t(st.surface.share === 1 ? 'all day' : st.surface.share >= 0.5 ? 'most of the day' : 'part of the day')) : '',
    st.feels ? tile(t(st.single ? 'Feels like' : 'Summit feels like'), esc(fmtTemp(st.feels.main)), st.feels.other == null ? t('coldest ski hour') : esc(t('Base {0}, coldest ski hour', fmtTemp(st.feels.other)))) : '',
    st.gust ? tile(t(st.single ? 'Gusts' : 'Summit gusts'), esc(fmtSpeed(st.gust.ms)), st.gust.confirmed ? t('Lift hold confirmed') : st.gust.risk ? t(HOLD_TEXT[st.gust.risk]) : '') : '',
    st.visibility == null ? '' : tile(t('Visibility'), esc(fmtVis(st.visibility)), t('lowest in ski hours')),
    st.sunHours == null ? '' : tile(t('Sun'), esc(t('{0} h', st.sunHours)), t('clear or partly cloudy')),
  ].filter(Boolean);
  return tiles.length ? `<div class="fc-tiles">${tiles.join('')}</div>` : '';
}

/** Ski hours as a strip coloured by score, with the best window outlined. */
function bestStrip(day) {
  const ski = day.hours.filter((h) => h.ski);
  if (!ski.length) return '';
  const inWin = (h) => day.window && h.hour >= day.window.start && h.hour < day.window.end;
  const every = ski.length > 9 ? 2 : 1;
  const cells = ski.map((h) => `<i class="${h.score == null ? 'nd' : `b${bandOf(h.score).band}`}${inWin(h) ? ' win' : ''}"></i>`).join('');
  const labels = ski.map((h, i) => `<span>${i % every ? '' : esc(fmtHour(h.hour))}</span>`).join('');
  const label = t('Hourly ski score from {0} to {1}.', fmtHour(ski[0].hour), fmtHour(ski[ski.length - 1].hour + 1));
  return `<div class="fc-strip" role="img" aria-label="${esc(label)}" style="--n:${ski.length}"><div class="cells">${cells}</div><div class="hrs" aria-hidden="true">${labels}</div></div>`;
}

/** Up to three reasons: the day's sentence, then the factors that moved it most. */
function whyPoints(day) {
  const seen = new Set();
  // the snow age of a mountain with no snow data of its own is the weather model's estimate (score 2.1.0): say so
  const est = day.snowpack?.ageSource === 'model' ? ` (${t('weather model estimate')})` : '';
  const items = [day.explain, ...(day.factors ?? [])].filter((x) => x && CODE_TEXT[x.code]).map((x) => codeText(x) + (/^(EX|F)_OLD_SNOW$/.test(x.code) ? est : '')).filter((x) => !seen.has(x) && seen.add(x));
  return items.length ? `<h3 class="fc-subhead">${t('Why')}</h3><ul class="fc-whylist">${items.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
}

/** A day after the hourly forecast: the estimated score, if there is one, and the models' ranges for the day. */
function farBody(day, later) {
  if (day?.status === 'closed') return dayBody(null, null, day);
  const s = later.summit, tile = (label, range, fmt) => (range ? `<div class="fc-tile"><small>${label}</small><b>${esc(rangeText(range, fmt))}</b></div>` : '');
  const tiles = tile(t('New snow'), s.snow, fmtSnow) + (s.rain?.[1] >= 0.5 ? tile(t('Rain'), s.rain, fmtRain) : '') + (s.tMin && s.tMax ? tile(t('Temperature'), [s.tMin[0], s.tMax[1]], fmtTemp) : '') + tile(t('Wind'), s.wind, fmtSpeed);
  const { shown, band, label } = day ? bandOf(day.score) : {};
  return `${day ? `<div class="fc-hero b${band}">${ringHtml(shown, band)}<div class="meta"><b class="word">${t(label)}</b><span>${t('Estimated score')}</span></div></div>${alertNotes(day)}` : `<div class="card"><h3>${t('No ski score yet')}</h3></div>`}
    <div class="fc-tiles">${tiles}</div>
    <p class="fc-note">${t('Summit weather from two long-range models. This far ahead there is only one figure for the whole day, so a score is an estimate and can still change a lot.')}</p>`;
}

function dayBody(resort, forecast, day) {
  const f = forecast;
  if (!day) return `<div class="card"><p class="sub">${t('No forecast for this date.')}</p></div>`;
  if (day.status === 'closed') return `<div class="card"><h3>${t('Closed on this day')}</h3>${day.closureSource && CODE_TEXT[day.closureSource.code] ? `<p class="sub">${esc(codeText(day.closureSource))}</p>` : ''}</div>`;
  if (day.status === 'insufficient') return `<div class="card fc-insuff"><h3>${t('Insufficient data')}</h3><p>${esc(codeText(day.insufficientReason, 'No explanation is available for this day.'))}</p></div>`;
  const { shown, band, label } = bandOf(day.score);
  const w = windowSummary(day);
  const { from, to, assumed } = day.skiHours;
  const range = fmtHourRange(from, to);
  const blocks = timeBlocks(day);
  const blockList = () => `<p class="sub">${t('Hourly detail is less reliable this far ahead, so scores are shown in time blocks.')}</p><ul class="fc-blocks" role="list">${blocks.map((b) => { const s = bandOf(b.score); return `<li><b>${esc(t(b.label))}</b><span>${esc(fmtHourRange(b.from, b.to))}</span><span>${s.shown} ${t(s.label)}</span>${day.broadWindow?.part === b.id ? tag('Best window') : ''}</li>`; }).join('')}</ul>`;
  const hourly = () => `<div class="card"><h3>${t('Hourly scores')}</h3>${chartSvg(day)}<p class="fc-legend"><span aria-hidden="true">▲</span> ${t('Peak hour')} · <span aria-hidden="true">▬</span> ${t('Best window')}</p>${hourList(day)}</div>`;
  const hidden = w.kind === 'hidden';
  const winLine = w.kind === 'exact' && day.window
    ? `<p class="fc-winline">${t('Best window {0}, score {1}', `<b>${esc(fmtHourRange(w.start, w.end))}</b>`, roundHalfUp(day.window.mean))}${day.peakHour ? ` · ${t('Peak hour')} ${esc(fmtHour(day.peakHour.hour))}` : ''}</p>`
    : hidden ? '' : `<p class="fc-winline">${t('Best window')}: <b>${esc(windowText(w))}</b></p>`;
  const best = `<h3 class="fc-subhead">${t('Best time')}</h3>
    ${day.detail === 'hourly' ? bestStrip(day) : day.detail === 'windows' && blocks.length ? blockList() : ''}
    ${winLine}
    <p class="fc-note">${t('Ski hours')}: ${esc(assumed ? t('Assumed {0}', range) : range)}</p>`;
  const foldable = day.detail === 'hourly' || day.detail === 'windows';
  const fold = foldable
    ? `<button class="fc-fold" data-act="fc-fold" aria-expanded="${fc.fold ? 'true' : 'false'}" aria-controls="fc-folded"><span>${t('Base and summit, hour by hour')}</span><span class="chev" aria-hidden="true">${fc.fold ? '⌃' : '›'}</span></button>
    <div id="fc-folded"${fc.fold ? '' : ' hidden'}>${fc.fold ? `${day.detail === 'hourly' ? hourly() : ''}${siteCard(resort, f, day)}` : ''}</div>`
    : '';
  return `
    <div class="fc-hero b${band}">${ringHtml(shown, band)}<div class="meta"><b class="word">${t(label)}</b>${lowConfidence(day) ? `<span class="conf">${t('Confidence: {0}', t('Low'))}</span><span class="why">${esc(codeText(day.confidence.reason))}</span>` : ''}${day.range ? `<span>${t('Likely range: {0}–{1}', roundHalfUp(day.range.low), roundHalfUp(day.range.high))}</span>` : ''}</div></div>
    ${alertNotes(day)}
    ${statTiles(f, day)}
    ${best}
    ${whyPoints(day)}
    ${fold}`;
}

const isAlert = (n) => n.code === 'NT_WEATHER_ALERT';
const noticeHtml = (n) => `<p class="fc-notice">${esc(codeText(noteShown(n)))}</p>`;
/** Official weather alerts: directly under the score, never at the end with the other notes. */
const alertNotes = (day) => (day.notes ?? []).filter(isAlert).map(noticeHtml).join('');

/** What is good to know about a day, at the very end so that the forecast comes first (Connor, 2026-12-30). */
function dayNotes(resort, forecast, day) {
  const status = forecast?.status, scored = day && day.status !== 'closed' && day.status !== 'insufficient';
  const old = scored && status && !status.assumed && isStale(statusAgeHours(status, Date.now()));
  const notes = scored ? (day.notes ?? []).filter((n) => !isAlert(n)) : [];
  return `${notes.map(noticeHtml).join('')}
    ${old ? `<p class="fc-notice">${t('Opening hours and closures are from an older check, so they are treated as assumed.')}</p>` : ''}
    ${scored && day.range ? `<p class="fc-note">${t('The range shows how the score moves if the temperature, snow or wind ends up at the low or high end of the MeteoSwiss ensemble forecast.')}</p>` : ''}
    ${scored && seasonUnknown(forecast) ? `<p class="fc-note">${t('Season dates unknown. This score assumes the lifts are running.')}</p>` : ''}
    ${missingNotes(resort).map((n) => `<p class="fc-note">${esc(n)}</p>`).join('')}`;
}

export function sheetDay(arg) {
  // the mountain you're at opens like any on your list, without having to keep it first
  const resort = fc.list.find((r) => r.id === arg?.id) ?? (fc.here?.id === arg?.id ? fc.here : null);
  if (!resort) return sheetCalendar();
  const free = !hasPass();
  if (free && tasteOf()?.id !== resort.id) return sheetCalendar();
  if (!free) start();
  const e = current(resort);
  const forecast = e.fc;
  const near = forecast ? forecast.scored.days.filter((d, i, all) => d.status !== 'insufficient' || all.slice(i).some((x) => x.status !== 'insufficient')).map((d) => d.date) : [];
  const later = laterDates(near, [forecast?.weather?.outlook]);
  const dates = later.length ? [...near, ...later] : forecast?.scored.days.map((d) => d.date) ?? [];
  const i = dates.indexOf(arg.date);
  const locked = (d) => free && !forecastDayOpen(false, dates, d, todayOf(resort));
  const step = (dir, d) => (d && locked(d) ? `<button class="btn sm alt" data-act="fc-upsell">${esc(fmtWeekday(d))} › <span class="pass-badge">${t('Pass')}</span></button>` : d ? `<button class="btn sm alt" data-act="fc-step" data-dir="${dir}" data-r="${esc(resort.id)}" data-d="${esc(d)}" aria-label="${esc(t(dir === 'prev' ? 'Previous day, {0}' : 'Next day, {0}', fmtLongDate(d)))}">${dir === 'prev' ? `‹ ${esc(fmtWeekday(d))}` : `${esc(fmtWeekday(d))} ›`}</button>` : '<span></span>');
  const stepper = i >= 0 || forecast ? `<div class="fc-stepper" role="group" aria-label="${esc(t('Change day'))}">${step('prev', dates[i - 1])}${step('next', dates[i + 1])}</div>` : '';
  let body, notes = '';
  if (e.state === 'nodata') body = `<div class="card"><p class="sub">${esc(unavailableText(resort))}</p></div>`;
  else if (e.state === 'loading' && !forecast) body = `<div class="card"><span class="sk big"></span><span class="sk"></span><p class="sub">${t('Loading forecasts…')}</p></div>`;
  else if (!forecast) body = `<div class="card"><p class="sub">${online() ? t('Couldn’t load this day. Check your connection and try again.') : t('This day isn’t saved on this device. It will load when you’re back online.')}</p><button class="btn alt" data-act="fc-retry" data-r="${esc(resort.id)}">${t('Try again')}</button></div>`;
  else if (locked(arg.date)) body = `<div class="card fc-lock"><p>${t('See all your mountains and the later days with a pass')}</p><button class="btn" data-act="fc-upsell">${t('See the full forecast')} <span class="pass-badge">${t('Pass')}</span></button></div>`;
  else {
    const day = dayOf(forecast, arg.date);
    body = (later.includes(arg.date) ? farBody(day, farOf(forecast, arg.date)) : dayBody(resort, forecast, day)) + /* safe: the card escapes every value (src/forecast/snowdepth.js) */ snowDepthCard(forecast.history?.snowDepth, day, imperial(), forecast.weather?.snowpack)
      + (free ? '' : /* safe: the card escapes every value (src/forecast/outlookcard.js) */ outlookCard(forecast.weather?.outlook, near.at(-1) ?? dates.at(-1), { snow: fmtSnow, rain: fmtRain, temp: fmtTemp, day: fmtShortDate }));
    notes = dayNotes(resort, forecast, day);
  }
  // the official avalanche level is safety information: there on a locked day and without a forecast too (#1055)
  const extras = /* safe: both escape every value (src/avalanche.js, src/webcams.js) */ avalancheSlot(resort, { height: fmtAlt, locale: locale(), date: arg.date }) + webcamLink(resort.id);
  const hours = forecast ? ageHoursOf(forecast.at) : 0;
  const foot = forecast ? `<div class="wx-foot fc-foot"><div class="grow"><b>${ageLine(forecast)}</b>${isStale(hours) || forecast.serverStale ? `<br>${t('Some forecasts are older than usual.')}` : ''}</div><button class="btn" data-act="fc-refresh">${esc(fc.updating ? t('Updating…') : online() ? t('Refresh') : t('Refresh when online'))}</button></div>${credits([forecast])}` : '';
  return [resort.name, `${fc.dayFrom === 'trip' ? back('fc-trip-back', 'Plan a trip') : back('fc-home', 'Forecast')}${offlineBanner()}
    <p class="fc-dateline"><b>${esc(fmtLongDate(arg.date))}</b><br><span class="sub">${esc(t('Times are local to the mountain ({0}).', resort.tz))}</span></p>
    ${stepper}${bellHtml(resort, true)}${body}${extras}${notes || dayNotes(resort)}${foot}`, false];
}

// ---------- S3 add a mountain
function resultsHtml() {
  if (fc.catalogError) return `<div class="card"><p class="sub">${t('Couldn’t load the list of mountains.')}</p><button class="btn alt" data-act="fc-catalog">${t('Try again')}</button></div>`;
  if (!fc.catalog) return `<p class="sub">${t('Loading…')}</p>`;
  if (!fc.q.trim()) return `<p class="sub">${t('Search by mountain name, town or nickname.')}</p>`;
  const found = searchResorts(fc.catalog, fc.q);
  if (!found.length) return `<p class="sub">${esc(t('No mountain called “{0}” found.', fc.q))}</p>`;
  return `<ul class="fc-results" role="list">${found.map((r) => {
    const label = [r.name, r.region, r.country].filter(Boolean).join(', ');
    const full = resortFor(fc.catalog, r.id);
    const notes = full ? [...missingNotes(full), ...(canForecast(full) ? [] : [unavailableText(full)])] : [];
    const alias = r.match && r.match.field !== 'name' ? `<small translate="no">${esc(t('Also known as “{0}”', r.match.text))}</small>` : '';
    const added = fc.added.includes(r.id), listed = onList(r.id) && !added;
    const control = !hasPass()
      ? `<button class="btn sm" data-act="fc-pick" data-r="${esc(r.id)}" aria-label="${esc(t('Choose {0}', label))}">${t('Choose')}</button>`
      : listed
      ? `<span class="sub">${t('On your list')}</span><button class="btn sm alt" data-act="fc-show" data-r="${esc(r.id)}" aria-label="${esc(t('Show {0} on the calendar', label))}">${t('Show')}</button>`
      : added
        ? `<span class="sub">${t('Added')}</span><button class="btn sm alt" data-act="fc-unadd" data-r="${esc(r.id)}" aria-label="${esc(t('Remove {0}', label))}">${t('Remove')}</button>`
        : `<button class="btn sm" data-act="fc-doadd" data-r="${esc(r.id)}" aria-label="${esc(t('Add {0}', label))}">${t('Add')}</button>`;
    const failed = fc.saveFailed === r.id ? `<p class="fc-error" role="alert">${esc(t('Couldn’t save {0}. This device may be in private browsing or out of space.', r.name))} <button class="btn sm alt" data-act="fc-doadd" data-r="${esc(r.id)}">${esc(t('Try again: add {0}', r.name))}</button></p>` : '';
    return `<li class="fc-res"><div class="grow"><b translate="no">${esc(r.name)}</b><small translate="no">${esc(place(r))}</small>${alias}${notes.map((n) => `<small class="fc-miss">${esc(n)}</small>`).join('')}</div><div class="ctl">${control}</div>${failed}</li>`;
  }).join('')}</ul>`;
}

function ensureCatalog() {
  if (fc.catalog || fc.catalogLoading) return;
  fc.catalogLoading = true;
  loadCatalog().then((c) => { fc.catalog = c; fc.catalogError = false; }).catch(() => { fc.catalogError = true; }).finally(() => {
    fc.catalogLoading = false;
    updateResults();
    if (host.sheet() === 'fcedit') host.render();
    else if (host.sheet() === 'fcpin') pin.refresh();
  });
}

const catalogIfAvailable = async () => fc.catalog ?? loadCatalog().catch(() => null);

const pin = createPinScreen({
  fc,
  host: () => host,
  back,
  offlineBanner,
  ensureCatalog,
  catalogIfAvailable,
  focusSel: (sel) => focusSel(sel),
  commitPin: (resort, edit) => commitPin(resort, edit),
  useCatalog: (catalogId, pinId, fromPinScreen) => useCatalog(catalogId, pinId, fromPinScreen),
  removeRow: (id) => removeRow(id),
});

function updateResults() {
  const el = document.querySelector('#fc-results');
  if (el) el.innerHTML = resultsHtml();
}

export function sheetAdd() {
  ensureCatalog();
  const free = !hasPass();   // without a pass the search chooses the one free mountain instead of adding to a list
  // Back is the way out; after adding, it lands on the first mountain added (the floating button is gone, #547)
  const backBtn = fc.added.length ? back('fc-home', 'Forecast').replace('data-act="fc-home"', `data-act="fc-home" data-first="${esc(fc.added[0])}"`) : back('fc-home', 'Forecast');
  return [free ? t('Choose a mountain') : t('Add a mountain'), `${backBtn}
    <label class="lbl" for="fc-q">${t('Search mountains')}</label>
    <input class="field" id="fc-q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(fc.q)}" placeholder="${esc(t('Search mountains'))}" />
    ${free ? '' : `<p class="fc-pinlink"><button class="btn sm alt" data-act="fc-pin-new">${t('Can’t find it? Add by map pin')}</button></p>`}
    <div id="fc-results" aria-live="polite">${resultsHtml()}</div>`, false];
}

function persist() {
  fc.listSaveFailed = !saveList(prefs, fc.list);
  host.powder?.refresh();
  return !fc.listSaveFailed;
}

function addResort(id) {
  const resort = fc.catalog ? resortFor(fc.catalog, id) : null;
  if (!resort || onList(resort.id)) return;
  const next = add(fc.list, resort);
  const before = fc.list;
  fc.list = next;
  if (!persist()) { fc.list = before; fc.saveFailed = id; alertMsg(t('Couldn’t save {0}. This device may be in private browsing or out of space.', resort.name)); host.render(); return; }
  fc.saveFailed = null;
  if (!fc.added.includes(id)) fc.added.push(id);
  setEntry(resort, { state: 'loading' });
  loadOne(resort, false);
  host.announce(t('{0} added to your list.', resort.name));
  host.render();
  focusSel(`[data-act="fc-unadd"][data-r="${id}"]`);
}

/** Without a pass: show this mountain's free forecast. It goes first on the list, so the start screen opens it next time. */
function pickResort(id) {
  const resort = fc.catalog ? resortFor(fc.catalog, id) : null;
  if (!resort) return;
  const before = fc.list;
  fc.list = insertAt(fc.list.filter((r) => r.id !== resort.id), resort, 0);
  if (!persist()) fc.list = before;   // still shown for now, just not remembered
  fc.pick = resort;
  if (!fc.data.has(resort.id)) setEntry(resort, { state: 'loading' });
  loadOne(resort, false);
  host.announce(t('{0} chosen for the free forecast.', resort.name));
  openCalendar();
}

function dropAdded(id) {
  const resort = fc.list.find((r) => r.id === id);
  fc.list = fc.list.filter((r) => r.id !== id);
  fc.added = fc.added.filter((x) => x !== id);
  persist();
  if (resort) host.announce(t('{0} removed from your list.', resort.name));
  host.render();
  focusSel(`[data-act="fc-doadd"][data-r="${id}"]`);
}

// ---------- S5 edit list
function syncEditRows() {
  if (fc.editRows.filter((r) => !r.removed).map((r) => r.resort.id).join() !== fc.list.map((r) => r.id).join()) {
    fc.editRows = fc.list.map((resort) => ({ resort, removed: false }));
  }
}

const trip = createTripScreen({ fc, host: () => host, back, offlineBanner, rows, nameOf, pinTags, unavailableText, start, focusSel: (sel) => focusSel(sel) });

const powderList = () => fc.list.filter((r) => !r.pin && canForecast(r));
const powder = createPowderScreen({ host: () => host, back, offlineBanner, nameOf, list: () => powderList(), focusSel: (sel) => focusSel(sel) });

export function sheetEdit() {
  syncEditRows();
  if (fc.list.some((r) => r.pin)) ensureCatalog();
  const live = fc.editRows.filter((r) => !r.removed);
  const items = fc.editRows.map((r) => {
    const nm = nameOf(r.resort);
    if (r.removed) return `<li class="fc-edit-row undo"><span>${esc(t('{0} removed.', nm))}</span><button class="btn sm alt" data-act="fc-undo" data-r="${esc(r.resort.id)}" aria-label="${esc(t('Undo removing {0}', nm))}">${t('Undo')}</button></li>`;
    const k = live.indexOf(r);
    const mv = (dir, ok) => (ok ? `<button class="btn sm alt" data-act="fc-move" data-dir="${dir}" data-r="${esc(r.resort.id)}" aria-label="${esc(t(dir === 'up' ? 'Move up: {0}' : 'Move down: {0}', nm))}">${t(dir === 'up' ? 'Move up' : 'Move down')}</button>` : '<span class="spacer"></span>');
    const near = r.resort.pin && fc.catalog ? fc.catalog.nearby(r.resort.baseLat, r.resort.baseLon, { maxKm: MATCH_KM, limit: 1 })[0] : null;
    const pinPart = r.resort.pin ? `<p class="fc-pinline">${pinTags(r.resort)}</p>${near ? `<p class="fc-match">${pin.matchHtml(near, r.resort.id)}</p>` : ''}` : '';
    const editPin = r.resort.pin ? `<button class="btn sm alt wide" data-act="fc-pin-edit" data-r="${esc(r.resort.id)}" aria-label="${esc(t('Edit pin: {0}', nm))}">${t('Edit pin')}</button>` : '';
    return `<li class="fc-edit-row"><div class="grow"><b translate="no">${esc(r.resort.name)}</b><small translate="no">${esc(place(r.resort))}</small>${pinPart}</div><div class="ctl">${mv('up', k > 0)}${mv('down', k < live.length - 1)}<button class="btn sm danger" data-act="fc-remove" data-r="${esc(r.resort.id)}" aria-label="${esc(t('Remove {0}', nm))}">${t('Remove')}</button>${editPin}</div></li>`;
  }).join('');
  return [t('Edit list'), `${back('fc-home', 'Forecast')}
    ${fc.listSaveFailed ? `<div class="wx-note bad" role="alert">${t('Couldn’t save your changes. They’ll last until you close the app. This device may be in private browsing or out of space.')}</div>` : ''}
    ${live.length ? `<p class="sub">${t('Use the arrows to reorder. The calendar shows mountains in this order.')}</p>` : `<div class="card"><h3>${t('Your list is empty')}</h3><p class="sub">${t('Add a mountain to start comparing ski days.')}</p><button class="btn" data-act="fc-add">${t('Add a mountain')}</button></div>`}
    <ul class="fc-edit" role="list">${items}</ul>
    <button class="btn" data-act="fc-home">${t('Done')}</button>`, false];
}

// ---------- interaction
function focusSel(sel) {
  fc.focusSel = sel;
}

function removeRow(id) {
  syncEditRows();
  const name = fc.list.find((r) => r.id === id)?.name ?? '';
  const before = { rows: fc.editRows, list: fc.list };
  fc.editRows = fc.editRows.map((r) => (r.resort.id === id ? { ...r, removed: true } : r));
  fc.list = fc.editRows.filter((r) => !r.removed).map((r) => r.resort);
  if (!persist()) {
    fc.editRows = before.rows;
    fc.list = before.list;
    alertMsg(t('Couldn’t save {0}. This device may be in private browsing or out of space.', name));
    return false;
  }
  focusSel(`[data-act="fc-undo"][data-r="${id}"]`);
  host.announce(t('{0} removed. Undo is available.', name));
  host.open('fcedit');
  return true;
}

function applyList(rowsNext) {
  fc.editRows = rowsNext;
  fc.list = rowsNext.filter((r) => !r.removed).map((r) => r.resort);
  persist();
  host.render();
}

function clearFlash() {
  fc.flash = null;
  document.querySelectorAll('.fc-rowhead.flash').forEach((el) => el.classList.toggle('flash', false));
  document.querySelectorAll('.fc-new').forEach((el) => { el.hidden = true; });
}

function openCalendar() {
  host.open('forecast');
}

function showNew(id) {
  fc.flash = { id, isNew: true };
  fc.added = [];
  openCalendar();
  focusSel(`[data-row="${id}"]`);
  setTimeout(clearFlash, FLASH_MS);
}

function commitPin(resort, edit) {
  const before = fc.list;
  fc.list = edit ? fc.list.map((r) => (r.id === resort.id ? resort : r)) : add(fc.list, resort);
  if (!persist()) { fc.list = before; return false; }
  fc.editRows = [];
  setEntry(resort, { state: 'loading', fc: undefined, failedRefresh: false });
  loadOne(resort, edit);
  if (edit) {
    host.announce(t('{0} updated.', resort.name));
    host.open('fcedit');
    focusSel(`[data-act="fc-pin-edit"][data-r="${resort.id}"]`);
  } else {
    host.announce(t('{0} added to your list as a pin.', resort.name));
    showNew(resort.id);
  }
  return true;
}

function useCatalog(catalogId, pinId, fromPinScreen) {
  const resort = fc.catalog ? resortFor(fc.catalog, catalogId) : null;
  if (!resort) return;
  const already = onList(resort.id);
  const at = fc.list.findIndex((r) => r.id === pinId);
  const rest = fc.list.filter((r) => r.id !== pinId);
  const before = fc.list;
  fc.list = already ? rest : insertAt(rest, resort, at < 0 ? rest.length : at);
  if (!persist()) { fc.list = before; alertMsg(t('Couldn’t save {0}. This device may be in private browsing or out of space.', resort.name)); return; }
  fc.editRows = [];
  if (pinId) fc.data.delete(pinId);
  if (!already) { setEntry(resort, { state: 'loading' }); loadOne(resort, false); }
  host.announce(already ? t('{0} is already on your list.', resort.name) : t('{0} is now on your list instead of the pin.', resort.name));
  if (already) { fc.pinDraft = null; fc.flash = { id: resort.id, isNew: false }; fc.added = []; openCalendar(); focusSel(`[data-row="${resort.id}"]`); setTimeout(clearFlash, FLASH_MS); return; }
  if (fromPinScreen) { fc.pinDraft = null; showNew(resort.id); } else { host.render(); focusSel(host.sheet() === 'fcadd' ? '#fc-q' : '[data-act="fc-home"]'); }
}

/** Paid parts of the Forecast without a pass (rules in src/passrules.js). */
function paidAction(act) {
  const shown = fc.list.length + (fc.here && !fc.list.some((r) => r.id === fc.here.id) ? 1 : 0);
  return forecastActionPaid(act, hasPass(), { shown, listed: fc.list.length });
}

export function onClick(b) {
  const d = b.dataset;
  if (paidAction(d.act)) { host.upsell?.('forecast'); return; }
  if (pin.onClick(d.act, d) || trip.onClick(d.act, d) || powder.onClick(d.act)) return;
  switch (d.act) {
    case 'fc-home': {
      const first = d.first;
      fc.editRows = [];
      if (first) fc.flash = { id: first, isNew: true };
      fc.added = [];
      if (!first && host.sheet() === 'fcpowder') focusSel('[data-act="fc-powder"]');
      openCalendar();
      if (first) { focusSel(`[data-row="${first}"]`); setTimeout(clearFlash, FLASH_MS); }
      break;
    }
    case 'fc-add': fc.q = ''; host.open('fcadd'); focusSel('#fc-q'); break;
    case 'fc-choose': fc.q = ''; host.open('fcadd'); focusSel('#fc-q'); break;   // free: pick the one mountain
    case 'fc-pick': pickResort(d.r); break;
    case 'fc-edit': host.open('fcedit'); break;
    case 'fc-bell': toggleBell(d.r); break;
    case 'fc-sort': {
      fc.view.sortDate = fc.view.sortDate === d.d ? null : d.d;
      prefs.set(VIEW_KEY, fc.view);
      focusSel(`[data-act="fc-sort"][data-d="${d.d}"]`);
      if (fc.view.sortDate) {
        const first = sortRows(rows(), d.d)[0];
        host.announce(t('Sorted by {0}, best first. {1} is first.', fmtShortDate(d.d), first?.resort.name ?? ''));
      }
      host.render();
      break;
    }
    case 'fc-unsort': {
      const was = fc.view.sortDate;
      fc.view.sortDate = null;
      prefs.set(VIEW_KEY, fc.view);
      host.announce(t('Back to your order.'));
      focusSel(`[data-act="fc-sort"][data-d="${was}"]`);
      host.render();
      break;
    }
    case 'fc-refresh': if (!fc.updating) loadAll(true); break;
    case 'fc-retry': { const r = fc.list.find((x) => x.id === d.r); if (r) { setEntry(r, { state: 'loading', fc: undefined }); focusSel(`[data-row="${r.id}"]`); host.render(); loadOne(r, true); } break; }
    case 'fc-day': {
      fc.bodyScroll = document.querySelector('#sheet-body')?.scrollTop ?? 0;
      fc.returnSel = `[data-act="fc-day"][data-r="${d.r}"][data-d="${d.d}"]`;
      fc.tod = null;
      fc.fold = false;
      fc.dayFrom = null;
      host.open('fcday', { id: d.r, date: d.d });
      break;
    }
    case 'fc-step': fc.tod = null; focusSel(`[data-act="fc-step"][data-dir="${d.dir}"]`); host.open('fcday', { id: d.r, date: d.d }); break;
    case 'fc-fold': fc.fold = !fc.fold; focusSel('[data-act="fc-fold"]'); host.render(); break;
    case 'fc-tod': fc.tod = d.v; focusSel(`[data-act="fc-tod"][data-v="${d.v}"]`); host.render(); break;
    case 'fc-doadd': addResort(d.r); break;
    case 'fc-keep': {
      if (!fc.here || fc.list.some((r) => r.id === fc.here.id)) break;
      const before = fc.list;
      fc.list = insertAt(fc.list, fc.here, 0);
      if (!persist()) { fc.list = before; alertMsg(t('Couldn’t save {0}. This device may be in private browsing or out of space.', fc.here.name)); break; }
      host.announce(t('{0} added to your list.', fc.here.name));
      host.render();
      break;
    }
    case 'fc-unadd': dropAdded(d.r); break;
    case 'fc-show': { fc.flash = { id: d.r, isNew: false }; openCalendar(); focusSel(`[data-row="${d.r}"]`); host.announce(t('{0} is already on your list.', fc.list.find((r) => r.id === d.r)?.name ?? '')); setTimeout(clearFlash, FLASH_MS); break; }
    case 'fc-catalog': fc.catalogError = false; updateResults(); ensureCatalog(); break;
    case 'fc-remove': {
      syncEditRows();
      const name = fc.list.find((r) => r.id === d.r)?.name ?? '';
      focusSel(`[data-act="fc-undo"][data-r="${d.r}"]`);
      host.announce(t('{0} removed. Undo is available.', name));
      applyList(fc.editRows.map((r) => (r.resort.id === d.r ? { ...r, removed: true } : r)));
      break;
    }
    case 'fc-undo': {
      const name = fc.editRows.find((r) => r.resort.id === d.r)?.resort.name ?? '';
      focusSel(`[data-act="fc-remove"][data-r="${d.r}"]`);
      host.announce(t('{0} is back on your list.', name));
      applyList(fc.editRows.map((r) => (r.resort.id === d.r ? { ...r, removed: false } : r)));
      break;
    }
    case 'fc-move': {
      const liveIds = fc.editRows.filter((r) => !r.removed).map((r) => r.resort.id);
      const k = liveIds.indexOf(d.r), otherId = liveIds[k + (d.dir === 'up' ? -1 : 1)];
      if (otherId == null) break;
      const a = fc.editRows.findIndex((r) => r.resort.id === d.r), c = fc.editRows.findIndex((r) => r.resort.id === otherId);
      const next = [...fc.editRows];
      [next[a], next[c]] = [next[c], next[a]];
      focusSel(`[data-act="fc-move"][data-dir="${d.dir}"][data-r="${d.r}"], [data-act="fc-move"][data-r="${d.r}"]`);
      host.announce(t('{0} moved to position {1} of {2}.', fc.editRows[a].resort.name, k + (d.dir === 'up' ? 0 : 2), liveIds.length));
      applyList(next);
      break;
    }
    default:
  }
}

export function onInput(el, type = 'input') {
  if (el.id !== 'fc-q') { if (!powder.onInput(el, type) && !trip.onInput(el, type)) pin.onInput(el, type); return; }
  if (type !== 'input') return;
  fc.q = el.value;
  clearTimeout(onInput.timer);
  updateResults();
  onInput.timer = setTimeout(() => host.announce(fc.catalog ? t('{0} mountains found.', searchResorts(fc.catalog, fc.q).length) : ''), 500);
}

/** A selector that finds the same grid stop after a redraw. */
function gridSelOf(el) {
  const d = el.dataset ?? {};
  if (d.row) return `[data-row="${d.row}"]`;
  if (!d.act) return null;
  return `[data-act="${d.act}"]${d.r ? `[data-r="${d.r}"]` : ''}${d.d ? `[data-d="${d.d}"]` : ''}`;
}

export function afterRender(name) {
  if (name === 'fcpin') pin.startMap(); else pin.leave();
  const body = document.querySelector('#sheet-body');
  if (name === 'forecast') {
    const s = document.querySelector('.fc-scroll');
    if (s) {
      s.scrollLeft = fc.scrollLeft; s.scrollTop = fc.scrollTop;
      s.onscroll = () => { fc.scrollLeft = s.scrollLeft; fc.scrollTop = s.scrollTop; };
    }
    if (fc.returnSel && !fc.focusSel) { fc.focusSel = fc.returnSel; if (body) body.scrollTop = fc.bodyScroll; }
    fc.returnSel = null;
    // the grid is one Tab stop; arrow keys move inside it, and it remembers the last cell across redraws
    setupGrid(document.querySelector('.fc-grid'), { current: fc.focusSel || fc.gridSel, onMove: (el) => { fc.gridSel = gridSelOf(el); } });
  }
  if (fc.focusSel) {
    const el = document.querySelector(fc.focusSel);
    if (el) { if (!el.hasAttribute('tabindex') && el.tagName === 'TH') el.tabIndex = -1; el.focus({ preventScroll: name === 'forecast' }); if (name === 'forecast' && fc.flash) el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    fc.focusSel = null;
  }
}

export const sheets = { forecast: sheetCalendar, fcday: sheetDay, fcadd: sheetAdd, fcedit: sheetEdit, fcpin: pin.sheet, fctrip: trip.sheet, fcpowder: () => (hasPass() ? powder.sheet() : sheetTaste()) };
export const state = fc;
