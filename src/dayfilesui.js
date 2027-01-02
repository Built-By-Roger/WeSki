// The screens for ski days as files (#1024): "Import ski days" and "Export all my days" in History, "Export this day" on a
// saved day. Everything happens on this phone; the only thing fetched is the map of the mountain a day was skied on.
// Reading and writing the files themselves: src/dayfiles.js.
import { Geo } from './geo.js';
import { fetchHeights } from './heights.js';
import { repairEdges } from './seam.js';
import { esc } from './safetext.js';
import { t } from './i18n.js';
import { DayFileError, MAX_BYTES, MAX_DAYS, PART_BYTES, GPX_HEAD, GPX_TAIL, parseGpx, splitDays, nearPlaces, shareInside, daySession, alreadySaved, dayTrack, flatGeo } from './dayfiles.js';
import { dayGeo } from './frames.js';

const WHY = {
  notgpx: 'This is not a GPX file.',
  broken: 'This file is damaged or cut short.',
  unsafe: 'This file contains instructions of its own, so it was not opened.',
  points: 'This file has too many points.',
  empty: 'There is no track in this file.',
  notime: 'This file has no times, so runs and speeds cannot be worked out.',
  map: 'The mountain’s map could not be loaded. Check your connection and try again.',
  shorter: 'A shorter version of this day is already saved. Delete it first to bring this one in.',
  storage: 'The day could not be saved: the phone’s storage may be full.',
};
const reason = (code) => (code === 'big' ? t('This file is too big. The limit is {0} MB.', MAX_BYTES / 1e6) : code === 'days' ? t('This file holds more than {0} days. Split it into smaller files.', MAX_DAYS) : t(WHY[code] || WHY.broken));
const MIN_SHARE = 0.1;   // a day belongs to a mountain when at least this share of it is on its map (the drive there may be in the file)
const TYPE = 'application/gpx+xml';
// Not every phone knows GPX, so plain data files are allowed too and the content decides. Without a list an iPhone also
// offers the camera and photos, which the app has no permission text for.
const ACCEPT = `.gpx,${TYPE},application/xml,text/xml,application/octet-stream`;

async function getJson(url) {
  const r = await fetch(url).catch(() => null);
  if (!r?.ok) throw new DayFileError('map');
  return r.json().catch(() => { throw new DayFileError('map'); });
}

/**
 * Hands a file on: the Android app's own share sheet (window.SkiWithMeFile, ios-beta/native.js), the phone's share sheet
 * where it takes files, else a download. Returns 'shared', 'cancelled', 'saved' or 'failed'. Call it straight from a tap.
 */
export async function saveFile(blob, name, { nav = globalThis.navigator, native = globalThis.SkiWithMeFile, inApp = false, touch = globalThis.matchMedia?.('(pointer: coarse)').matches } = {}) {
  if (native) { try { await native.save(blob, name); return 'shared'; } catch { return 'failed'; } }
  const files = [new File([blob], name, { type: TYPE })];
  if ((touch || inApp) && nav?.share && nav.canShare?.({ files })) {
    try { await nav.share({ files }); return 'shared'; } catch (e) { if (e?.name === 'AbortError' || e?.name === 'InvalidStateError') return 'cancelled'; }
  }
  if (inApp) return 'failed';   // an app's web view cannot save a download
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'saved';
}

/**
 * ctx: {sessions, places(): the mountain list, here(): the open mountain {id, geo, resort} or null, saved(): saved days
 * changed, resolves once the list is read again, redraw(), toast(text), modal(html), closeModal(), fmtDate(ms), inApp}.
 */
export function createDayFiles(ctx) {
  let busy = '', results = [], ready = [];
  const grids = new Map();      // the last few mountains used, so a season at one mountain loads its map once
  const placeName = (id) => ctx.places().find((r) => r.id === id)?.name;
  const show = (text) => { busy = text; ctx.redraw(); };

  async function resortOf(id) {
    const here = ctx.here();
    if (here?.id === id) return here;
    if (!grids.has(id)) {
      const resort = await getJson(`/data/${encodeURIComponent(id)}/resort.json`);
      if (grids.size > 5) grids.delete(grids.keys().next().value);
      grids.set(id, { id, resort, geo: new Geo(resort, null) });
    }
    return grids.get(id);
  }
  async function mapFor(day) {
    let best = null, share = 0;
    for (const id of nearPlaces(day.points, ctx.places(), day.own?.resort)) {
      const m = await resortOf(id), s = id === day.own?.resort && shareInside(day.points, m.geo) > 0 ? 1 : shareInside(day.points, m.geo);
      if (s > share) { best = m; share = s; }
      if (share > 0.9) break;
    }
    if (!best || share < MIN_SHARE) return null;
    if (!best.geo.h) {
      const { grid } = best.resort;
      const h = new Uint16Array(await fetchHeights(`/data/${encodeURIComponent(best.id)}/terrain`, grid).catch(() => { throw new DayFileError('map'); }));
      repairEdges(h, grid.nx, grid.ny);
      best.geo = new Geo(best.resort, h);
    }
    return { id: best.id, geo: best.geo, lifts: best.resort.lifts };
  }

  async function importOne(file, known) {
    if (file.size > MAX_BYTES) throw new DayFileError('big');
    const text = await file.text().catch(() => { throw new DayFileError('broken'); });
    for (const day of splitDays(await parseGpx(text))) {
      const line = { file: file.name, at: day.points[0].t };
      results.push(line);
      try {
        if (alreadySaved(known, day)) { line.dup = true; continue; }
        const s = await daySession(day, await mapFor(day));
        // the id comes from the start time: an import never writes over a saved day
        if (await ctx.sessions.get(s.id).catch(() => { throw new DayFileError('storage'); })) throw new DayFileError('shorter');
        await ctx.sessions.put(s).catch(() => { throw new DayFileError('storage'); });
        known.push(s);
        Object.assign(line, { ok: true, place: placeName(s.resort) || s.place, runs: s.stats.runCount, noHeights: s.noHeights });
      } catch (e) { line.code = codeOf(e); }
    }
  }
  const codeOf = (e) => { if (!(e instanceof DayFileError)) console.warn('day file', e); return e.code in WHY || e.code === 'big' || e.code === 'days' ? e.code : 'broken'; };

  async function importFiles(files) {
    if (busy || !files.length) return;
    results = [];
    show(t('Reading file {0} of {1}…', 1, files.length));
    let known;
    try { known = await ctx.sessions.list(); } catch { results.push({ file: '', code: 'storage' }); show(''); return; }
    for (let i = 0; i < files.length; i++) {
      show(t('Reading file {0} of {1}…', i + 1, files.length));
      try { await importOne(files[i], known); } catch (e) { results.push({ file: files[i].name, code: codeOf(e) }); }
    }
    const added = results.filter((r) => r.ok).length, bad = results.find((r) => !r.ok);
    if (added) await ctx.saved();
    show('');
    // the button was switched off meanwhile, which drops the focus
    if (document.activeElement === document.body) document.querySelector('[data-act="days-import"]')?.focus({ preventScroll: true });
    ctx.toast([t('Ski days added: {0}', added), bad && said(bad)].filter(Boolean).join('. '));   // the toast is read out
  }

  /** Makes the file or files, then asks for a tap: a phone's share sheet only opens straight from one. */
  async function make(list, name) {
    if (busy) return;
    show(t('Making the file…'));
    const parts = [];
    let texts = [], size = 0, days = 0, left = 0;
    const close = () => { if (texts.length) parts.push(new Blob([GPX_HEAD, ...texts, GPX_TAIL], { type: TYPE })); texts = []; size = 0; };
    for (const s of list) {
      try {
        const id = s.resort || 'jay-peak', geo = s.origin ? flatGeo(s.origin) : dayGeo(s, await resortOf(id));
        const text = new Blob([dayTrack(s, geo, s.origin ? s.place : placeName(id))]);
        if (texts.length >= MAX_DAYS || (size && size + text.size > PART_BYTES)) close();
        texts.push(text); size += text.size; days++;
      } catch (e) { console.warn('day file', e); left++; }
      await new Promise((r) => { setTimeout(r, 0); });
    }
    close();
    ready = parts.map((blob, i) => ({ blob, name: `${name}${parts.length > 1 ? `-${i + 1}` : ''}.gpx` }));
    show('');
    const mb = parts.reduce((n, b) => n + b.size, 0) / 1e6;
    const missing = left ? `<p>${esc(t('Days left out because their mountain’s map could not be loaded: {0}. Check your connection and try again.', left))}</p>` : '';
    ctx.modal(`<div class="modal-box"><h2>${esc(parts.length ? t('Ready to save') : t('The file could not be made.'))}</h2>
      ${parts.length ? `<p>${esc(t('Ski days in it: {0}. Size: {1} MB.', days, mb < 0.1 ? '0.1' : mb.toFixed(1)))}</p><p>${esc(t('It holds your exact track and times, and can show where you started and ended, such as your home or hotel. Share it only with people you trust.'))}</p>` : ''}${missing}
      ${parts.length ? `<p class="note">${esc(t('For Strava: save the file, then choose it on Strava’s upload page. That works best on a computer.'))} <a href="https://www.strava.com/upload/select" target="_blank" rel="noopener noreferrer">${esc(t('Strava’s upload page'))}</a></p>` : ''}
      ${ready.map((_, i) => `<button class="btn" data-act="dayfile-save" data-i="${i}">${esc(ready.length > 1 ? t('Save file {0} of {1}', i + 1, ready.length) : t('Save file'))}</button>`).join('')}
      <button class="btn alt" data-act="modal-cancel">${esc(t('Close'))}</button></div>`);
  }

  const actions = {
    'days-import': () => {
      if (busy) return;
      const input = document.createElement('input');
      input.type = 'file'; input.accept = ACCEPT; input.multiple = true; input.hidden = true; input.id = 'dayfile-input';
      document.querySelector('#dayfile-input')?.remove();
      input.addEventListener('change', () => { const files = [...input.files]; input.remove(); importFiles(files); });
      document.body.append(input);
      input.click();
    },
    'days-export': async () => { const all = await ctx.sessions.list().catch(() => []); await make(all.filter((s) => !s.active && s.points?.length > 1), 'skiwithme-days'); },
    'day-export': async ({ id }) => { const s = await ctx.sessions.get(id).catch(() => null); if (s) await make([s], `skiwithme-${new Date(s.start).toLocaleDateString('en-CA')}`); },
    'dayfile-save': async ({ i }) => {
      const f = ready[+i];
      if (!f) return;
      const how = await saveFile(f.blob, f.name, { inApp: ctx.inApp });
      if (how === 'failed') ctx.toast(t('The file could not be saved on this phone.'));
      if (how === 'saved') ctx.toast(t('File saved.'));
      if (ready.length === 1 && (how === 'saved' || how === 'shared')) ctx.closeModal();
    },
  };

  const said = (r) => (r.dup ? t('Already saved, so not added again.') : reason(r.code));
  const row = (r) => {
    const text = r.ok ? [r.place || t('Another mountain'), t('{0} runs', r.runs)].join(' · ') : said(r);
    return `<div class="dayfile-row"><b>${r.at ? esc(ctx.fmtDate(r.at)) : ''}</b> <span translate="no">${esc(text)}</span>${r.noHeights ? `<div class="sub">${esc(t('This file has no heights, so runs and vertical are missing.'))}</div>` : ''}<div class="sub" translate="no">${esc(r.file)}</div></div>`;
  };

  return {
    /** The map a saved day lies on: {geo, name} (src/sendday.js). */
    place: async (s) => { const id = s.resort || 'jay-peak'; return { geo: dayGeo(s, await resortOf(id)), name: placeName(id) || '' }; },
    /** Handles one of this file's buttons; false when the button is not ours. */
    act(name, data) { if (!Object.hasOwn(actions, name)) return false; actions[name](data); return true; },
    /** The card in History. */
    card: (hasDays) => `<div class="card" id="dayfiles"><h3>${esc(t('Import and export'))}</h3>
      <p class="sub" style="margin-top:0">${esc(t('Bring in ski days from another app or a watch, saved as GPX files. They are read on this phone and never sent to us.'))}</p>
      <button class="btn outline" data-act="days-import" ${busy ? 'disabled' : ''}>${esc(t('Import ski days'))}</button>
      ${hasDays ? `<button class="btn alt" data-act="days-export" ${busy ? 'disabled' : ''}>${esc(t('Export all my days'))}</button>` : ''}
      ${busy ? `<p class="note">${esc(busy)}</p>` : results.map(row).join('')}</div>`,
    /** The button on a saved day. */
    exportButton: (id) => `<button class="btn outline" data-act="day-export" data-id="${esc(id)}" ${busy ? 'disabled' : ''}>${esc(t('Export this day'))}</button>`,
    /** The line at the top of an imported day. */
    note: (s) => `<p class="note">${esc(t('Imported from a file'))}${s.origin ? ` · ${esc(s.place || t('Another mountain'))}. ${esc(t('There is no map of this mountain here, so the day has no replay.'))}` : ''}</p>`,
    /** Adds an "Imported" tag to the imported days of a list already on the page. */
    markList(root, days) {
      const at = (el) => el.querySelector('.t, .nm');
      const mark = (el) => {
        if (at(el).querySelector('.imported')) return;
        const tag = document.createElement('span');
        tag.className = 'tag imported'; tag.textContent = 'Imported';   // put into the app's language by the page watcher
        at(el).append(' ', tag);
      };
      const ids = new Set((days || []).filter((s) => s.imported).map((s) => s.id));
      if (!ids.size) return;
      for (const el of root.querySelectorAll('.day-card[data-id], .mrow.day[data-id]')) if (ids.has(el.dataset.id)) mark(el);
    },
  };
}
