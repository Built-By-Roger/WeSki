// The layers button on the map (issue #1013, a beta): tapping it unfolds icons, an icon colours the 3D mountain, and a
// panel at the bottom shows the colour scale, the numbers and the day and hour. The numbers and colours themselves are in
// src/maplayers.js, the painting in SkiMap.setLayer. Text goes through the translator like every other screen.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { outlookDays, outlookSnowAt, rangeText } from './forecast/outlook.js';
import { outlookRamp, LAYERS, SCALES, layerOf, layerOpen, layerDays, hoursOf, rampFor, scaleAt, dayPrecipAt, tempAt, windAt, freezingAt, sunAt, zonedMs } from './maplayers.js';

const svg = (d) => `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LOOK = {
  snow: ['New snow', svg('<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250 3.800 16.750"/><path d="m9.500 4.500 2.500 2 2.500-2M9.500 19.500l2.500-2 2.500 2"/>'), 'Forecast by height, not run by run: wind moves snow around.'],
  rain: ['Snow or rain', svg('<path d="M7 13.500a4 4 0 0 1 .4-8A5.200 5.200 0 0 1 17.300 7a3.300 3.300 0 0 1-.3 6.500z"/><path d="M8 17l-1 3M13 17l-1 3"/><path d="M17.500 16.500v4M15.800 17.500l3.400 2M19.200 17.500l-3.400 2"/>'), 'Forecast by height. The change from rain to snow can be higher or lower than shown.'],
  freeze: ['Freezing level', svg('<path d="M2.500 20 9 8l4 6 2.500-3.500L21.500 20z"/><path d="M2 5h2.500M7 5h2.500M12 5h2.500M17 5h2.500" /><path d="M5 15.500h13.500"/>'), 'The dark line is where the air is forecast to be at freezing.'],
  temp: ['Temperature', svg('<path d="M14 13.800V5a2.500 2.500 0 0 0-5 0v8.800a4.500 4.500 0 1 0 5 0z"/><path d="M11.500 9v8"/>'), 'Air temperature by height, without wind chill.'],
  wind: ['Wind', svg('<path d="M3 9h11a2.700 2.700 0 1 0-2.600-3.500M3 13h15.500a2.500 2.500 0 1 1-2.400 3.300M3 17h8a2.200 2.200 0 1 1-2.100 2.900"/>'), 'Average wind by height. Gusts on ridges are stronger.'],
  steep: ['Steepness', svg('<path d="M3 20h18L6.500 4z"/><path d="M14.500 20a6.500 6.500 0 0 0-1.800-5"/>'), 'Steepness of the ground, from the terrain model. Not avalanche information.'],
  sun: ['Sun and shade', svg('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>'), 'Where the sun reaches at this hour if the sky is clear.'],
};
const LOCK = svg('<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>');
const css = (c) => `rgba(${c.slice(0, 3).map(Math.round).join(',')},1)`;

/**
 * d: { map(), place(), weather(), refresh(), pass(), upsell(why), fmt: { temp, wind, snow, height, hour, day }, busy(), changed() }
 * Returns { act(name, data), render(), reset() }.
 */
export function createLayersUi(d) {
  const st = { open: false, id: null, day: 0, hour: null, painted: '' };
  const $ = (s) => document.querySelector(s);
  const failed = () => { const w = d.weather(); return !!w && !w.loading && (!!w.error || !wx()); };
  const wx = () => { const w = d.weather(); return w?.data?.summit?.hourly && w.data.base?.hourly ? w.data : null; };

  /** The days after the forecast's own, up to day 15: snow only, as a range from two models (issue #1014). */
  const later = () => { const w = wx(); if (!w || st.id !== 'snow') return []; const last = layerDays(w.summit).at(-1); return outlookDays(w.outlook).filter((x) => x.date > last && x.summit.snow && x.base.snow); };
  const laterDay = (date) => later().find((x) => x.date === date) || null;

  const days = () => { const w = wx(); return w ? [...layerDays(w.summit), ...later().map((x) => x.date)] : [new Intl.DateTimeFormat('en-CA', { timeZone: d.place()?.tz }).format(new Date())]; };
  /** The hours that can be chosen, as "YYYY-MM-DDTHH" labels with their index in the forecast (null for the sun, which needs none). */
  function hours(date) {
    if (st.id === 'sun') return Array.from({ length: 15 }, (_, k) => ({ iso: `${date}T${String(k + 6).padStart(2, '0')}:00`, i: null }));
    const w = wx();
    return w ? hoursOf(w.summit, date).map((i) => ({ iso: w.summit.hourly.time[i], i })) : [];
  }
  /** The chosen hour: the one picked, else now for today and noon for another day. */
  function chosen(date) {
    const list = hours(date);
    if (!list.length) return null;
    const now = wx()?.summit.current?.time?.slice(11, 13);
    const want = st.hour ?? (st.day === 0 && now != null ? +now : 12);
    return list.reduce((a, b) => (Math.abs(+b.iso.slice(11, 13) - want) < Math.abs(+a.iso.slice(11, 13) - want) ? b : a));
  }
  const inputs = (date) => { const w = wx(), p = d.place(); return w && { summit: w.summit, base: w.base, top: p.top, bot: p.base, date, hour: chosen(date)?.i }; };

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
      const p = d.place(), h = chosen(date);
      l = { sun: sunAt(zonedMs(h.iso, p.tz), p.lat, p.lon) };
    } else if (st.id) {
      const o = inputs(date), [lo, hi] = map.layerRange(), far = laterDay(date);
      const ramp = far ? outlookRamp(far, o.top, o.bot, lo, hi) : o && rampFor(st.id, o, lo, hi);
      ok = !!ramp;
      if (ramp) l = { ramp, line: st.id === 'freeze' ? freezingAt(o.summit, o.base, o.hour) : null };
    }
    const key = l ? [d.place().id, st.id, date, st.id === 'steep' ? '' : chosen(date)?.iso, d.weather()?.data?.at, map.mode].join('|') : '';
    if (key !== st.painted || st.map !== map) { map.setLayer(l); st.painted = key; st.map = map; }
    return ok;
  }

  // the scale's steps stand at even distances, whatever the numbers, so none of the labels run into each other
  const at = (stops, i) => ((i / (stops.length - 1)) * 100).toFixed(1);
  const bar = (stops) => `linear-gradient(90deg, ${stops.map((s, i) => `${css(s.slice(1))} ${at(stops, i)}%`).join(', ')})`;
  const scale = (stops, label) => `<div class="ly-scale"><i style="background:${/* safe: colours and numbers of our own scales */ bar(stops)}"></i><span>${stops.map((s, i) => `<b style="left:${/* safe: a number */ at(stops, i)}%">${esc(label(s[0]))}</b>`).join('')}</span></div>`;
  const keys = (list) => `<div class="ly-keys">${list.map(([c, text]) => `<span><i style="background:rgb(${c})"></i>${esc(t(text))}</span>`).join('')}</div>`;

  function legend() {
    const f = d.fmt;
    if (st.id === 'snow') return scale(SCALES.snow, f.snow);
    if (st.id === 'temp') return scale(SCALES.temp.filter((s) => s[0] !== -1), f.temp);
    if (st.id === 'wind') return scale(SCALES.wind, f.wind);
    if (st.id === 'steep') return scale(SCALES.steep.slice(2), (v) => (v === 45 ? '45°+' : `${v}°`));
    if (st.id === 'rain') return keys([['70,150,240', 'Snow'], ['226,140,44', 'Rain'], ['150,162,174', 'Dry']]);
    if (st.id === 'freeze') return keys([['96,168,238', 'Below freezing'], ['244,150,66', 'Above freezing']]);
    return keys([['250,210,90', 'In the sun'], ['62,78,148', 'In the shade']]);
  }

  /** The numbers at the summit, half way and the base. */
  function numbers(date) {
    if (st.id === 'steep' || st.id === 'sun') return '';
    const o = inputs(date), f = d.fmt, far = laterDay(date);
    if (!o) return '';
    if (st.id === 'freeze') {
      const z = freezingAt(o.summit, o.base, o.hour);
      if (z == null) return '';
      const say = z <= o.bot ? 'Below freezing from top to bottom' : z >= o.top ? 'Above freezing from top to bottom' : '';
      return `<div class="ly-one"><b>${esc(f.height(z))}</b>${say ? `<span>${esc(t(say))}</span>` : ''}</div>`;
    }
    const cell = ([name, z]) => {
      let v = '–';
      if (far) return `<div><span>${esc(t(name))}</span><b class="r">${esc(rangeText(outlookSnowAt(far, z, o.top, o.bot), f.snow))}</b><small>${esc(f.height(z))}</small></div>`;
      if (st.id === 'temp') { const x = tempAt(z, o.summit.hourly.temperature_2m[o.hour], o.base.hourly.temperature_2m[o.hour], o.top, o.bot); if (x != null) v = esc(f.temp(x)); }
      else if (st.id === 'wind') { const x = windAt(z, o.summit, o.base, o.hour, o.top, o.bot); if (x != null) v = esc(f.wind(x)); }
      else {
        const p = dayPrecipAt(z, o.summit, o.base, date, o.top, o.bot);
        if (p && st.id === 'snow') v = esc(f.snow(p.snow));
        else if (p) { const all = p.snow + p.rain; v = esc(t(all < 0.2 ? 'Dry' : p.snow / all > 0.85 ? 'Snow' : p.snow / all < 0.15 ? 'Rain' : 'Mixed')); }
      }
      return `<div><span>${esc(t(name))}</span><b>${/* safe: escaped where made */ v}</b><small>${esc(f.height(z))}</small></div>`;
    };
    return `<div class="ly-nums">${[['Base', o.bot], ['Middle', (o.top + o.bot) / 2], ['Summit', o.top]].map(cell).join('')}</div>`;
  }

  function panel() {
    const L = layerOf(st.id), list = days(), date = list[Math.min(st.day, list.length - 1)], pass = d.pass();
    const known = paint(date), w = wx(), h = L.time === 'hour' ? chosen(date) : null, hs = L.time === 'hour' ? hours(date) : [];
    const needs = st.id !== 'steep' && st.id !== 'sun';
    const body = needs && !w ? `<p class="ly-note">${esc(t(failed() ? 'The forecast could not be loaded.' : 'Loading the forecast…'))}</p>${failed() ? `<button class="btn alt" data-act="layer-retry">${t('Try again')}</button>` : ''}`
      : !known ? `<p class="ly-note">${t('The forecast does not cover all of this day, so the mountain is not coloured.')}</p>`
        : numbers(date) + legend();
    const chips = !L.time ? '' : `<div class="ly-days" role="group" aria-label="${t('Day')}">${list.map((x, i) => {
      const open = layerOpen(st.id, i, pass);
      return `<button data-act="layer-day" data-i="${i}" class="${i === st.day ? 'on' : ''}" aria-pressed="${i === st.day}">${esc(i === 0 && L.time === 'day' ? t('Rest of today') : d.fmt.day(x, i))}${open ? '' : LOCK}</button>`;
    }).join('')}</div>`;
    const slider = h && hs.length > 1 ? `<div class="ly-hour"><output>${esc(d.fmt.hour(h.iso))}</output><input type="range" id="ly-hour" min="0" max="${hs.length - 1}" step="1" value="${hs.findIndex((x) => x.iso === h.iso)}" aria-label="${t('Hour')}" aria-valuetext="${esc(d.fmt.hour(h.iso))}"/></div>` : '';
    return { head: `<div class="ly-head"><b>${esc(t(LOOK[st.id][0]))}</b><em>${t('Beta')}</em><button class="x" data-act="layer-off" aria-label="${t('Take the layer off the map')}">✕</button></div>`, body, slider, chips, note: `<p class="ly-note">${esc(t(laterDay(date) ? 'Rough outlook from two weather models, lowest to highest. The colour shows the middle.' : LOOK[st.id][2]))}</p>` };
  }

  /** The buttons stand above the panel, however tall it is. */
  const measure = () => { const h = $('#layer-panel').offsetHeight; if (h) document.documentElement.style.setProperty('--ly-h', `${h}px`); };

  function render() {
    const root = $('#layers');
    if (!root) return;
    if (st.id && d.busy()) { st.id = null; st.open = false; }
    if (!d.map()) { root.classList.add('hidden'); return; }
    root.classList.remove('hidden');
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
    if (!st.id) { if (st.painted) { d.map().setLayer(null); st.painted = ''; } box.innerHTML = ''; box.dataset.h = ''; return; }
    const p = panel(), out = p.head + p.body + p.slider + p.chips + p.note;
    if (box.dataset.h === out) { measure(); return; }
    const old = $('#ly-hour'), held = old && document.activeElement === old, scroll = box.querySelector('.ly-days')?.scrollLeft || 0;
    if (old && p.slider && box.dataset.id === st.id && +old.max === +(/max="(\d+)"/.exec(p.slider)?.[1])) {
      // the slider stays the same element while a finger is on it: only what it changes is written again
      box.querySelector('.ly-body').innerHTML = p.body;
      const lab = d.fmt.hour(chosen(days()[st.day]).iso);
      box.querySelector('.ly-hour output').textContent = lab; old.setAttribute('aria-valuetext', lab);
    } else {
      box.innerHTML = `${p.head}<div class="ly-body">${p.body}</div>${p.slider}${p.chips}${p.note}`;
      if (held) $('#ly-hour')?.focus({ preventScroll: true });
    }
    const row = box.querySelector('.ly-days');
    if (row) { if (old && p.chips !== box.dataset.chips) row.outerHTML = p.chips; const r2 = box.querySelector('.ly-days'); r2.scrollLeft = scroll; }
    box.dataset.chips = p.chips; box.dataset.h = out; box.dataset.id = st.id;
    measure();
  }

  document.addEventListener('input', (e) => {
    if (e.target?.id !== 'ly-hour') return;
    const date = days()[st.day], h = hours(date)[+e.target.value];
    if (h) { st.hour = +h.iso.slice(11, 13); render(); }
  });

  function act(name, data = {}) {
    if (name === 'layers') st.open = !st.open;
    else if (name === 'layer-pick') {
      if (!layerOf(data.id)) return;
      if (!layerOpen(data.id, 0, d.pass())) { d.upsell('layers'); return; }
      if (st.id === data.id) st.id = null;
      else { st.id = data.id; if (st.day >= days().length || !layerOpen(data.id, st.day, d.pass())) st.day = 0; if (!wx() && !d.weather()?.loading) d.refresh(); }
      st.open = false;
    } else if (name === 'layer-day') {
      const i = +data.i;
      if (!layerOpen(st.id, i, d.pass())) { d.upsell('layers'); return; }
      st.day = i; st.hour = null;
    } else if (name === 'layer-retry') d.refresh();
    else if (name === 'layer-off') { st.id = null; st.open = false; }
    render(); d.changed();
    if (name === 'layer-pick' && st.id) $('#layer-panel .x')?.focus({ preventScroll: true });
    if (name === 'layer-off') $('#layers-btn')?.focus({ preventScroll: true });
  }
  return { act, render, reset() { st.id = null; st.open = false; st.day = 0; st.hour = null; st.painted = ''; st.map = null; }, isOpen: () => st.open, close() { st.open = false; render(); }, layer: () => st.id };
}
