// The layers button on the map (issue #1013, a beta): tapping it unfolds icons, an icon colours the 3D mountain, and a
// panel at the bottom shows the colour scale, the numbers and the day and hour. The numbers and colours themselves are in
// src/maplayers.js, the painting in SkiMap.setLayer. Text goes through the translator like every other screen.
import { t, getLang } from './i18n.js';
import { esc } from './safetext.js';
import { outlookDays, outlookRainAt, outlookSnowAt, rangeText } from './forecast/outlook.js';
import { amountAt, fallDay, fallOver, fallRange } from './fallmap.js';
import { outlookRamp, siteAt, hourPrecipAt, precipColour, fallStrip, DRY, DRY_DAY, DRY_HOUR, MIXED, LAYERS, SCALES, layerOf, layerOpen, layerDays, hoursOf, rampFor, scaleAt, colourAt, dayPrecipAt, tempAt, windAt, freezingAt, sunAt, zonedMs, siteNow } from './maplayers.js';

const svg = (d) => `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LOOK = {
  snow: ['Snow and rain', svg('<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250 3.800 16.750"/><path d="m9.500 4.500 2.500 2 2.500-2M9.500 19.500l2.500-2 2.500 2"/>'), 'Forecast by height, not run by run: wind moves snow around.', 'The change from rain to snow can be higher or lower than shown.'],
  freeze: ['Freezing level', svg('<path d="M2.500 20 9 8l4 6 2.500-3.500L21.500 20z"/><path d="M2 5h2.500M7 5h2.500M12 5h2.500M17 5h2.500" /><path d="M5 15.500h13.500"/>'), 'The dark line is where the air is forecast to be at freezing.'],
  temp: ['Temperature', svg('<path d="M14 13.800V5a2.500 2.500 0 0 0-5 0v8.800a4.500 4.500 0 1 0 5 0z"/><path d="M11.500 9v8"/>'), 'Air temperature by height, without wind chill.'],
  wind: ['Wind', svg('<path d="M3 9h11a2.700 2.700 0 1 0-2.600-3.500M3 13h15.500a2.500 2.500 0 1 1-2.400 3.300M3 17h8a2.200 2.200 0 1 1-2.100 2.900"/>'), 'Average wind by height. Gusts on ridges are stronger.'],
  steep: ['Steepness', svg('<path d="M3 20h18L6.500 4z"/><path d="M14.500 20a6.500 6.500 0 0 0-1.800-5"/>'), 'Steepness of the ground, from the terrain model. Short cliffs can be steeper than shown. Not avalanche information.', 'Colours show how steep the ground is, not how a run is rated.'],
  sun: ['Sun and shade', svg('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>'), 'Where the sun reaches at this hour if the sky is clear.'],
};
const PLAY = svg('<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>'), PAUSE = svg('<path d="M9 6v12M15 6v12" stroke-width="3.200"/>');
const HOUR_MS = 550;        // how long an hour of the day takes while playing: a whole day in 13 seconds
const END_MS = 900;         // the last picture stays a moment before the day starts again
const MORE = svg('<path d="m5 15 7-7 7 7" stroke-width="2.600"/>');
const LOCK = svg('<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>');
const STRIPS = [];         // the colour scales for the map: of a day, of an hour
const css = (c) => `rgba(${c.slice(0, 3).map(Math.round).join(',')},1)`;

/**
 * d: { map(), place(), weather(), refresh(), pass(), upsell(why), fmt: { temp, wind, snow, snowHour, rain, height, time, day }, busy(), changed(), snowMap(id), geo() }
 * Returns { act(name, data), render(), reset() }.
 */
export function createLayersUi(d) {
  const st = { open: false, id: null, hourly: false, day: 0, date: null, hour: null, painted: '', playing: false, more: false };   // more: the large panel, for this layer only: each layer opens small, so the map shows (Connor, 2027-01-01). date: the day picked, whose place in the list (day) moves with the forecast; null for today. hour: the time of day chosen, 14.5 is half past two; null the usual one
  // the grid of snow and rain from place to place: { id, at, grid } (null: it did not come), the day of it made ready, the
  // picture last painted and the spot whose amount is read
  const fall = { grid: null, day: null, pic: null, spot: null };
  const GRID_MS = 3600e3, GRID_AGAIN_MS = 3 * 60e3;
  const $ = (s) => document.querySelector(s);
  const adds = () => st.id === 'snow' && !st.hourly;   // snow and rain add up over the day, or are shown hour by hour
  const failed = () => { const w = d.weather(); return !!w && !w.loading && (!!w.error || !wx()); };
  /** The forecast with its present hour by the clock, not by when it was loaded; worked out once an hour. */
  let seen = {};
  const wx = () => {
    const data = d.weather()?.data, hour = Math.floor(Date.now() / 3600e3);
    if (!data?.summit?.hourly || !data.base?.hourly) return null;
    if (seen.data !== data || seen.hour !== hour) seen = { data, hour, now: { ...data, summit: siteNow(data.summit, d.place()?.tz), base: siteNow(data.base, d.place()?.tz) } };
    return seen.now;
  };

  /** The days after the forecast's own, up to day 15: snow and rain, as a range from two models (issue #1014). */
  const later = () => { const w = wx(); if (!w || !adds()) return []; const last = layerDays(w.summit).at(-1); return outlookDays(w.outlook).filter((x) => x.date > last && x.summit.snow && x.base.snow && x.summit.rain && x.base.rain); };
  const laterDay = (date) => later().find((x) => x.date === date) || null;

  const days = () => { const w = wx(), list = w ? [...layerDays(w.summit), ...later().map((x) => x.date)] : []; return list.length ? list : [new Intl.DateTimeFormat('en-CA', { timeZone: d.place()?.tz }).format(new Date())]; };
  /** The date shown: the day picked, wherever it now stands in the list, else today. */
  const shown = () => { const list = days(); if (st.date) st.day = Math.max(0, list.indexOf(st.date)); return list[Math.min(st.day, list.length - 1)]; };
  /**
   * The times that can be chosen on a day: { lo, hi } in hours of the day (24 is midnight at the end), at(h), the place of a
   * time in the forecast's hourly list, and mins(h), the minutes to show on the clock. null when there is nothing to choose.
   * The sun needs no forecast. On the day the clocks change, hours are counted back from the day's last one: from the change
   * on h is what the clock says, and before it only mins(h) is, read from the forecast's own hour.
   */
  function span(date) {
    if (layerOf(st.id)?.time == null || laterDay(date)) return null;
    if (st.id === 'sun') return { lo: 6, hi: 20, at: (h) => h, mins: (h) => Math.round(h * 6) * 10 };
    const w = wx(), idx = w ? hoursOf(w.summit, date) : [];
    if (!idx.length) return null;
    const { time } = w.summit.hourly, end = idx.at(-1), last = +time[end].slice(11, 13), at = (h) => end + h - last;
    const mins = (h) => { const x = Math.round(at(h) * 6), i = Math.min(end, Math.floor(x / 6)); return time[i].slice(11, 13) * 60 + +time[i].slice(14, 16) + (x - i * 6) * 10; };
    return { lo: last - (end - idx[0]), hi: last + (adds() || time.length > end + 1 ? 1 : 0), at, mins };
  }
  /** The chosen time: the one picked, else the whole day for a sum, now for today, noon for another day. */
  function chosen(date) {
    const s = span(date);
    if (!s) return null;
    const cur = wx()?.summit.current?.time;
    let h = st.hour ?? (adds() ? s.hi : st.day === 0 && cur ? (st.id === 'sun' ? +cur.slice(11, 13) : s.lo) : 12);
    h = Math.min(s.hi, Math.max(s.lo, h));
    if (st.hour == null && st.id === 'snow' && st.hourly) {   // dry at that time: the next time something falls that day, else the first
      const w = wx(), wet = (i) => ['summit', 'base'].some((k) => (w[k].hourly.snowfall?.[i] || 0) + (w[k].hourly.rain?.[i] || 0) >= DRY_HOUR);
      const list = Array.from({ length: Math.ceil(s.hi - s.lo) }, (_, k) => s.lo + k).filter((x) => wet(s.at(x)));
      if (list.length && !wet(Math.floor(s.at(h)))) h = list.find((x) => x > h) ?? list[0];
    }
    return { ...s, h, x: s.at(h) };
  }
  /** "9:40a", to the nearest ten minutes. */
  const clock = (c) => { const m = c.mins(c.h); return d.fmt.time(Math.floor(m / 60) % 24, m % 60); };
  /** The forecast at the chosen time: a sum needs the whole day's hours, the others the one moment between two of them. */
  function inputs(date) {
    const w = wx(), p = d.place(), c = chosen(date);
    if (!w) return null;
    const day = adds() || !c;
    return { summit: day ? w.summit : siteAt(w.summit, c.x), base: day ? w.base : siteAt(w.base, c.x), top: p.top, bot: p.base, date, hourly: st.hourly, hour: c ? 0 : undefined, upTo: c?.x };   // no time to choose: unknown
  }

  /** Ask for the grid of snow and rain when there is none, it is an hour old, or some of it was missing a while ago. */
  function loadFall() {
    const id = d.place()?.id, have = fall.grid?.id === id ? fall.grid : null;
    if (!d.snowMap || !id || have?.loading || (have && Date.now() - have.at < (have.grid && !have.grid.missing ? GRID_MS : GRID_AGAIN_MS))) return;
    const mine = fall.grid = { id, at: Date.now(), grid: have?.grid || null, loading: true };
    Promise.resolve(d.snowMap(id)).catch(() => null).then((grid) => {
      if (fall.grid !== mine) return;
      fall.grid = { id, at: Date.now(), grid: grid || mine.grid, loading: false };
      if (st.id === 'snow') { said = ''; if (st.playing) moved(); else render(); }
    });
  }
  /** The chosen day of the grid, made ready once; null when the layer has to be drawn by height. */
  function fallOf(date) {
    const w = wx(), p = d.place(), grid = fall.grid?.id === p?.id ? fall.grid.grid : null, geo = d.geo?.();
    if (st.id !== 'snow' || !grid || !w || !geo || laterDay(date)) return null;
    const [lo, hi] = d.map().layerRange(), key = [date, lo, hi].join('|'), old = fall.day;
    if (old?.key !== key || old.grid !== grid || old.w !== w || old.geo !== geo) fall.day = { key, grid, w, geo, day: fallDay({ grid, geo, summit: w.summit, base: w.base, top: p.top, bot: p.base, tz: p.tz, date, at: geo.toLocal(p.lat, p.lon), lo, hi }) };
    return fall.day.day;
  }
  /** Snow and rain at a height on a later day of the outlook or by height: [lowest, highest] each, or null. */
  function byHeight(date, z) {
    const o = inputs(date), far = laterDay(date);
    if (!o) return null;
    if (far) { const snow = outlookSnowAt(far, z, o.top, o.bot), rain = outlookRainAt(far, z, o.top, o.bot); return snow && rain && { snow, rain }; }
    const p = st.hourly ? hourPrecipAt(z, o.summit, o.base, o.hour, o.top, o.bot) : dayPrecipAt(z, o.summit, o.base, date, o.top, o.bot, o.upTo);
    return p && { snow: [p.snow, p.snow], rain: [p.rain, p.rain] };
  }

  /** Paint the mountain for the chosen layer, day and hour. false: the forecast does not know it (the mountain keeps its own look). */
  function paint(date) {
    const map = d.map();
    if (!map) return true;
    let l = null, ok = true;
    if (st.id === 'steep') {
      const strip = new Uint8Array(256 * 4);
      for (let i = 0; i < 256; i++) scaleAt(SCALES.steep, ((i + 0.5) / 256) * 60).forEach((v, c) => { strip[i * 4 + c] = c === 3 ? v * 255 : v; });
      l = { steep: strip };
    } else if (st.id === 'sun') {
      const p = d.place();
      l = { sun: sunAt(zonedMs(`${date}T12:00`, p.tz) + (chosen(date).h - 12) * 3600e3, p.lat, p.lon) };
    } else if (st.id) {
      const o = inputs(date), [lo, hi] = map.layerRange(), far = laterDay(date), c = chosen(date), day = c && fallOf(date);
      const key = day && `${st.hourly}|${c.x}`;
      if (day && (fall.pic?.day !== day || fall.pic.key !== key)) fall.pic = { day, key, pic: fallOver(day, st.hourly ? { at: c.x } : { upTo: c.x }, fall.pic?.pic.data) };
      if (!day) fall.pic = null;
      const ramp = day ? null : far ? outlookRamp(far, o.top, o.bot, lo, hi) : o && rampFor(st.id, o, lo, hi);
      ok = !!(ramp || day);
      if (day) l = { fall: fall.pic.pic, scales: STRIPS[+st.hourly] ||= fallStrip(st.hourly) };
      if (ramp) l = { ramp, line: st.id === 'freeze' ? freezingAt(o.summit, o.base, o.hour, o.top, o.bot) : null };
    }
    const key = l ? [d.place().id, st.id, st.hourly, date, st.id === 'steep' ? '' : chosen(date)?.h, d.weather()?.data?.at, wx()?.summit.current?.time, map.mode, l.fall ? fall.grid.at : ''].join('|') : '';
    if (key !== st.painted || st.map !== map) { map.setLayer(l); st.painted = key; st.map = map; }
    readSpot(date, ok);
    return ok;
  }

  // the scale's steps stand at even distances, whatever the numbers, so none of the labels run into each other
  const at = (stops, i) => ((i / (stops.length - 1)) * 100).toFixed(1);
  const bar = (stops) => `linear-gradient(90deg, ${stops.map((s, i) => `${css(s.slice(1))} ${at(stops, i)}%`).join(', ')})`;
  const scale = (stops, label, each = 1) => `<div class="ly-scale"><i style="background:${/* safe: colours and numbers of our own scales */ bar(stops)}"></i><span>${stops.map((s, i) => i % each ? '' : `<b style="left:${/* safe: a number */ at(stops, i)}%">${esc(label(s[0]))}</b>`).join('')}</span></div>`;
  const keys = (list) => `<div class="ly-keys">${list.map(([c, text]) => `<span><i style="background:rgb(${/* safe: colours of our own scales */ c})"></i>${esc(t(text))}</span>`).join('')}</div>`;

  function legend() {
    const f = d.fmt;
    if (st.id === 'snow') return [['Snow', st.hourly ? SCALES.snowHour : SCALES.snow, st.hourly ? f.snowHour : f.snow], ['Rain', st.hourly ? SCALES.rainHour : SCALES.rain, f.rain]]
      .map(([name, s, say]) => `<div class="ly-two"><b>${esc(t(name))}</b>${scale(s, say, 2)}</div>`).join('') + keys([[MIXED.slice(0, 3), 'Mixed'], [DRY.slice(0, 3), 'Dry']]);
    if (st.id === 'temp') return scale(SCALES.temp.filter((s) => s[0] !== -1), f.temp);
    if (st.id === 'wind') return scale(SCALES.wind, f.wind);
    if (st.id === 'steep') return scale(SCALES.steep, (v) => (v === 45 ? '45°+' : `${v}°`));
    if (st.id === 'freeze') return keys([['96,168,238', 'Below freezing'], ['244,150,66', 'Above freezing']]);
    return keys([['250,210,90', 'In the sun'], ['62,78,148', 'In the shade']]);
  }

  /** What falls at a tapped spot, as a label on the map: it follows the slider, and goes when nothing is known there. */
  function readSpot(date, ok) {
    const map = d.map(), s = fall.spot;
    if (!map.setProbe) return;
    if (!s || st.id !== 'snow' || !ok) { map.setProbe(null); return; }
    const z = d.geo().elev(s.x, s.y), p = fall.pic && amountAt(fall.pic.pic, s.x, s.y, z), a = p ? { snow: [p.snow, p.snow], rain: [p.rain, p.rain] } : byHeight(date, z);
    map.setProbe(a && { ...s, text: parts(a).map(([, sign, , say]) => `${sign} ${say}`).join('  ') || t('Dry') });
  }
  /** What is worth saying of [lowest, highest] snow and rain: [[which, sign, name, text]]; none when all of it is dry. */
  function parts(a) {
    const dry = st.hourly ? DRY_HOUR : DRY_DAY, all = a.snow[1] + a.rain[1];
    if (all < dry) return [];
    const list = [['snow', '❄', 'Snow', st.hourly ? d.fmt.snowHour : d.fmt.snow], ['rain', '💧', 'Rain', d.fmt.rain]];
    return list.filter(([k]) => a[k][1] >= dry).map(([k, sign, name, f]) => [k, sign, name, a[k][0] < dry && f(a[k][0]) !== f(a[k][1]) ? t('up to {0}', f(a[k][1])) : rangeText(a[k], f)]);
  }
  /** The lowest and the highest on the map at that time, each with its stretch of the colour scale. */
  function extent(date, full) {
    const o = inputs(date), day = fall.pic;
    if (!o) return '';
    const from = day ? d.map().layerSpots().map(([x, y, z]) => amountAt(day.pic, x, y, z)) : Array.from({ length: 13 }, (_, i) => byHeight(date, o.bot + ((o.top - o.bot) * i) / 12));
    if (from.includes(null)) return '';
    const low = day ? null : fallRange(from.map((x) => ({ snow: x.snow[0], rain: x.rain[0] }))), high = fallRange(day ? from : from.map((x) => ({ snow: x.snow[1], rain: x.rain[1] })));
    const a = { snow: [(low || high).snow[0], high.snow[1]], rain: [(low || high).rain[0], high.rain[1]] }, list = parts(a);
    const shade = (k, v) => css(precipColour({ snow: k === 'snow' ? v : 0, rain: k === 'rain' ? v : 0 }, st.hourly));
    const say = list.map(([k, sign, name, text]) => `<span class="ly-p"><i style="background:linear-gradient(90deg, ${/* safe: colours of our own scales */ [0, 0.25, 0.5, 0.75, 1].map((q) => shade(k, a[k][0] + (a[k][1] - a[k][0]) * q)).join(', ')})"></i><span aria-hidden="true">${esc(sign)}</span> ${esc(t(name))} <b>${esc(text)}</b></span>`).join('');
    // drawn by height instead of from place to place: always said, and why
    const why = day ? '' : laterDay(date) ? 'These days are coloured by height only.' : fall.grid?.loading ? 'By height for now: the forecast for each place is loading.' : 'By height only: there is no forecast for each place now.';
    return `<div class="ly-line ly-span${full ? ' big' : ''}">${say || `<span><i style="background:${/* safe: a colour of our own scales */ css(DRY)}"></i>${esc(t('Dry'))}</span>`}</div>${why && `<p class="ly-note">${esc(t(why))}</p>`}`;
  }

  /** The numbers at the summit, half way and the base. */
  function numbers(date, full) {
    if (st.id === 'steep' || st.id === 'sun') return '';
    if (st.id === 'snow') return extent(date, full);
    const o = inputs(date), f = d.fmt;
    if (!o) return '';
    if (st.id === 'freeze') {
      const z = freezingAt(o.summit, o.base, o.hour, o.top, o.bot);   // null here: more than one (an unknown hour never gets this far)
      if (z == null) return `<div class="ly-one"><span>${esc(t('The valley is colder than the summit, so the air is at freezing at more than one height. No line is drawn: go by the colours.'))}</span></div>`;
      const say = z <= o.bot ? 'Below freezing from top to bottom' : z > o.top ? 'Above freezing from top to bottom' : '';
      return `<div class="ly-one">${z > 0 ? `<b>${esc(f.height(z))}</b>` : ''}${say ? `<span>${esc(t(say))}</span>` : ''}</div>`;
    }
    const cell = ([name, z]) => {
      let v = '–';
      if (st.id === 'temp') { const x = tempAt(z, o.summit.hourly.temperature_2m[o.hour], o.base.hourly.temperature_2m[o.hour], o.top, o.bot); if (x != null) v = esc(f.temp(x)); }
      else if (st.id === 'wind') { const x = windAt(z, o.summit, o.base, o.hour, o.top, o.bot); if (x != null) v = esc(f.wind(x)); }
      if (full) return `<div><span>${esc(t(name))}</span><b>${/* safe: escaped where made */ v}</b><small>${esc(f.height(z))}</small></div>`;
      const c = colourAt(st.id, z, o);   // the dot is the mountain's colour at that height: the small panel's colour key
      return `<span>${c ? `<i style="background:${/* safe: a colour of our own scales */ `rgba(${c.map((v, i) => (i === 3 ? v : Math.round(v))).join(',')})`}"></i>` : ''}${esc(t(name))} <b>${/* safe: escaped where made */ v}</b></span>`;
    };
    return `<div class="${full ? 'ly-nums' : 'ly-line'}">${[['Base', o.bot], ['Middle', (o.top + o.bot) / 2], ['Summit', o.top]].map(cell).join('')}</div>`;
  }

  /** The small panel: one line that also explains the colours. The large one: the numbers with their heights, and the scale. */
  const facts = (date) => (st.more ? numbers(date, true) + legend() : `${numbers(date, false)}${['steep', 'sun', 'freeze'].includes(st.id) ? legend() : ''}`);

  function panel() {
    const L = layerOf(st.id), date = shown(), list = days(), pass = d.pass();
    const known = paint(date), w = wx(), c = chosen(date);
    const needs = st.id !== 'steep' && st.id !== 'sun';
    const body = needs && !w ? `<p class="ly-note">${esc(t(failed() ? 'The forecast could not be loaded.' : 'Loading the forecast…'))}</p>${failed() ? `<button class="btn alt" data-act="layer-retry">${t('Try again')}</button>` : ''}`
      : !known ? `<p class="ly-note">${t('The forecast does not cover all of this day, so the mountain is not coloured.')}</p>`
        : facts(date);
    const chips = !L.time ? '' : `<div class="ly-days" role="group" aria-label="${t('Day')}">${list.map((x, i) => {
      const open = layerOpen(st.id, i, pass), rough = !!laterDay(x);
      return `<button data-act="layer-day" data-i="${i}" class="${i === st.day ? 'on' : ''}${rough ? ' rough' : ''}" aria-pressed="${i === st.day}">${esc(i === 0 && L.time === 'day' ? t('Rest of today') : d.fmt.day(x, i, rough))}${open ? '' : LOCK}</button>`;
    }).join('')}</div>`;
    const slider = c && c.hi > c.lo ? `<div class="ly-hour"><button data-act="layer-play"${st.playing ? ' data-on="1"' : ''} aria-label="${t(st.playing ? 'Pause' : 'Play the day')}">${st.playing ? PAUSE : PLAY}</button><input type="range" id="ly-hour" min="${/* safe: a number */ c.lo * 60}" max="${/* safe: a number */ c.hi * 60}" step="10" value="${/* safe: a number */ Math.round(c.h * 60)}" aria-label="${t('Time')}" aria-valuetext="${esc(clock(c))}"/><b aria-hidden="true">${esc(clock(c))}</b></div>` : '';
    const far = laterDay(date);
    const rough = far && (far.models === 1 ? 'Rough outlook from one weather model, so there is nothing to compare it with.' : 'Rough outlook from two weather models, lowest to highest. The colour shows the middle.');
    // the small panel keeps only what must never be missed; how each layer is worked out is in the large one
    const notes = rough ? [rough] : !st.more ? (st.id === 'steep' ? ['Not avalanche information.', LOOK.steep[3]] : []) : [...(adds() ? ['Adds up to the chosen time.'] : []), ...LOOK[st.id].slice(2), ...(needs ? ['Hourly forecast, filled in between the hours.'] : [])];
    if (st.id === 'snow' && st.more && fall.pic) { notes[notes.indexOf(LOOK.snow[2])] = 'From the forecast for each place and height, not run by run: wind moves snow around.'; notes.push('The numbers are the lowest and highest on the map. Tap the ground to read one place.'); }
    const saved = needs && w?.stale ? `${esc(t('This is a saved forecast, from {0}.', new Date(w.at).toLocaleString(getLang(), { timeZone: d.place()?.tz, weekday: 'long', hour: 'numeric', minute: '2-digit' })))} ` : '';
    const said = saved + notes.map((x) => t(x)).join(' ');
    return { head: `<div class="ly-head"><b>${esc(t(LOOK[st.id][0]))}</b>${st.id === 'snow' ? `<span class="ly-by" role="group" aria-label="${t('Amounts')}">${[[false, 'Total'], [true, 'Hourly']].map(([h, name]) => `<button data-act="layer-by" data-i="${h ? 1 : 0}" aria-pressed="${/* safe: true or false */ st.hourly === h}">${t(name)}</button>`).join('')}</span>` : `<em>${t('Beta')}</em>`}<button class="ly-more${st.more ? ' on' : ''}" data-act="layer-more" aria-expanded="${/* safe: true or false */ st.more}" aria-label="${t(st.more ? 'Show less' : 'Show more')}">${MORE}</button><button class="x" data-act="layer-off" aria-label="${t('Take the layer off the map')}">✕</button></div>`, body, slider, chips, note: said && `<p class="ly-note">${/* safe: escaped where made */ said}</p>` };
  }

  /** The buttons stand above the panel, however tall it is. */
  const measure = () => { const h = $('#layer-panel').offsetHeight; if (h) document.documentElement.style.setProperty('--ly-h', `${h}px`); };
  if (globalThis.ResizeObserver) new ResizeObserver(measure).observe($('#layer-panel'));   // a turned phone, a line that wraps

  function render() {
    const root = $('#layers');
    if (!root) return;
    if (st.id === 'snow') loadFall();
    if (st.id && d.busy()) { pause(); st.id = null; st.open = false; }
    if (!d.map()) { root.classList.add('hidden'); return; }
    root.classList.remove('hidden');
    shown();
    if (st.id && !layerOpen(st.id, st.day, d.pass())) {   // the pass ended: back to today, or off
      pause(); sliding = false; st.day = 0; st.date = null; st.hour = null;
      if (!layerOpen(st.id, 0, d.pass())) st.id = null;
    }
    document.body.classList.toggle('layer-on', !!st.id && !st.open);   // the open icons need the room: the panel steps aside
    const btn = $('#layers-btn'), tray = $('#layers-tray'), box = $('#layer-panel');
    btn.classList.toggle('on', !!st.id || st.open);
    btn.setAttribute('aria-expanded', String(st.open));
    tray.classList.toggle('open', st.open);
    tray.inert = !st.open;
    const pass = d.pass();
    const html = LAYERS.map((l) => `<button data-act="layer-pick" data-id="${esc(l.id)}" class="${l.id === st.id ? 'on' : ''}" aria-pressed="${l.id === st.id}"><i>${LOOK[l.id][1]}</i><span>${esc(t(LOOK[l.id][0]))}</span>${layerOpen(l.id, 0, pass) ? '' : LOCK}</button>`).join('');
    if (tray.dataset.h !== html) { tray.dataset.h = html; tray.innerHTML = html; }
    box.classList.toggle('hidden', !st.id || st.open);
    if (st.id !== 'snow') { fall.spot = null; d.map().setProbe?.(null); }
    if (!st.id) { if (st.painted) { d.map().setLayer(null); st.painted = ''; } box.innerHTML = ''; box.dataset.h = ''; return; }
    const p = panel(), out = p.head + p.body + p.slider + p.chips + p.note;
    if (box.dataset.h === out || (st.playing && box.dataset.id === st.id && box.querySelector('[data-act="layer-play"]')?.dataset.on)) { measure(); return; }   // while playing, moved() keeps it up to date
    const scroll = box.querySelector('.ly-days')?.scrollLeft || 0, act0 = box.contains(document.activeElement) ? document.activeElement : null;
    const back = act0?.id === 'ly-hour' ? '#ly-hour' : act0?.dataset.act ? `[data-act="${act0.dataset.act}"]${act0.dataset.i ? `[data-i="${act0.dataset.i}"]` : ''}` : '';
    if (!sliding || box.dataset.id !== st.id) {   // never swap the slider while a finger is on it
      box.innerHTML = `${p.head}<div class="ly-body">${p.body}</div>${p.slider}${p.chips}${p.note}`;
      if (back) box.querySelector(back)?.focus({ preventScroll: true });
      const row = box.querySelector('.ly-days');
      if (row) row.scrollLeft = scroll;
      box.dataset.h = out;
    }
    box.dataset.id = st.id;
    measure();
  }

  /** Only what the time changes: the mountain, the numbers and the clock. Many times a second while playing or sliding. */
  let sliding = false, said = '';
  function moved() {
    const date = shown(), c = chosen(date), box = $('#layer-panel'), bar = $('#ly-hour');
    if (!c || !bar) return;
    const known = paint(date), label = clock(c);
    if (!sliding) bar.value = c.h * 60;
    if (label === said) return;
    said = label;
    box.querySelector('.ly-hour b').textContent = label;
    bar.setAttribute('aria-valuetext', label);
    if (known) box.querySelector('.ly-body').innerHTML = facts(date); else { pause(); render(); }
  }

  let frame = 0;
  /** Run through the chosen day, again and again, until paused. A slow phone draws fewer pictures, at the same pace. */
  function play() {
    const c = chosen(shown());
    if (!c) return;
    st.playing = true;
    let from = c.h >= c.hi - 0.02 ? c.lo : c.h, t0 = performance.now(), next = 0;
    cancelAnimationFrame(frame);
    const step = (now) => {
      if (!st.playing) return;
      frame = requestAnimationFrame(step);
      if (now < next) return;
      const s = span(shown());
      if (!st.id || !s || !d.map()) { pause(); return; }
      from = Math.max(from, s.lo);
      const h = from + (now - t0) / HOUR_MS;
      if (h > s.hi + END_MS / HOUR_MS) { from = s.lo; t0 = now; }
      st.hour = Math.min(s.hi, h > s.hi + END_MS / HOUR_MS ? s.lo : h);
      const begun = performance.now();
      moved();
      next = now + Math.max(45, 3 * (performance.now() - begun));   // at least two thirds of the time stays free for the map
    };
    frame = requestAnimationFrame(step);
  }
  function pause() { st.playing = false; cancelAnimationFrame(frame); }

  // sliding pauses, and the time stays where it is let go
  document.addEventListener('input', (e) => {
    if (e.target?.id !== 'ly-hour') return;
    const was = st.playing;
    pause(); sliding = true; st.hour = e.target.value / 60;
    moved();
    if (was) { const b = $('#layer-panel [data-act="layer-play"]'); b.innerHTML = PLAY; b.setAttribute('aria-label', t('Play the day')); }
  });
  // a browser sends no `change` when the slider is let go where it was taken: the release itself counts too. A mouse can be let
  // go anywhere on the page; a touch belongs to the slider it began on
  const release = () => { if (sliding) { sliding = false; render(); } };
  document.addEventListener('mouseup', release);
  for (const name of ['change', 'touchend', 'touchcancel']) document.addEventListener(name, (e) => { if (e.target?.id === 'ly-hour') release(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && st.playing) { pause(); render(); } });

  function act(name, data = {}) {
    if (name === 'layers') { st.open = !st.open; if (st.open) pause(); }
    else if (name === 'layer-pick') {
      if (!layerOf(data.id)) return;
      if (!layerOpen(data.id, 0, d.pass())) { d.upsell('layers'); return; }
      pause(); sliding = false; st.more = false;
      if (!fall.grid?.grid && !fall.grid?.loading) fall.grid = null;   // it did not come last time: ask again
      if ([st.id, data.id].includes('snow')) { st.hour = null; st.hourly = false; }   // a sum over the day: its time means something else
      if (st.id === data.id) st.id = null;
      else { st.id = data.id; if (st.day >= days().length || !layerOpen(data.id, st.day, d.pass())) { st.day = 0; st.date = null; } if (!d.weather()?.loading) d.refresh(); }
      st.open = false;
    } else if (name === 'layer-day') {
      const i = +data.i;
      if (!layerOpen(st.id, i, d.pass())) { d.upsell('layers'); return; }
      const on = st.playing;
      pause(); sliding = false; st.day = i; st.date = days()[i]; st.hour = null;
      if (on) { const s = span(days()[i]); if (s) { st.hour = s.lo; play(); } }
    } else if (name === 'layer-by') { pause(); sliding = false; st.hour = null; st.hourly = data.i === '1'; if (!days().includes(st.date)) { st.date = null; st.day = 0; } }
    else if (name === 'layer-play') { sliding = false; if (st.playing) pause(); else play(); }
    else if (name === 'layer-more') st.more = !st.more;
    else if (name === 'layer-retry') d.refresh();
    else if (name === 'layer-off') { pause(); st.id = null; st.open = false; }
    render(); d.changed();
    if (name === 'layer-pick' && st.id) $('#layer-panel .x')?.focus({ preventScroll: true });
    if (name === 'layer-off') $('#layers-btn')?.focus({ preventScroll: true });
  }
  /** Read the amount at a spot of the map (metres), or with null take the label away. false when there is nothing to read. */
  function probe(x, y) {
    fall.spot = x == null || st.id !== 'snow' || !wx() ? null : { x, y };
    if (d.map() && st.id === 'snow') readSpot(shown(), paint(shown())); else d.map()?.setProbe?.(null);
    return !!d.map()?.probe;
  }
  return { act, render, probe, reset() { pause(); sliding = false; fall.spot = null; fall.day = null; fall.pic = null; d.map()?.setProbe?.(null); if (st.painted) d.map()?.setLayer(null); st.id = null; st.more = false; st.hourly = false; st.open = false; st.day = 0; st.date = null; st.hour = null; st.painted = ''; st.map = null; }, isOpen: () => st.open, close() { st.open = false; render(); }, layer: () => st.id };
}
