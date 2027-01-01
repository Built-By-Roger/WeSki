// Map Studio page (/studio/, docs/MAP_STUDIO.md, issue #179): the owners open a mountain on aerial photos and terrain,
// fix runs and lifts, and Save. The server (worker/studio.js) stores the edits and starts the rebuild; Publish puts the
// rebuilt preview live. Only owner accounts get anything from /api/studio/ (everyone else gets 404).
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './studio.css';
import { Geo } from '../geo.js';
import { fetchHeights, fetchCanopy } from '../heights.js';
import { nameClash } from './apply.js';
import { publicLayers, ownLayers } from './layers.js';
import { describeEdit, US_LEVELS, COLOUR_CLASSES, LIFT_KINDS } from './apply.js';
import { createDraftSaver } from './draft.js';
import { unlistedNote } from '../ontrail.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TRACED_BASE = 9_000_000_000;
const RUN_COLOURS = ['#22a447', '#1f6fd1', '#111111', '#111111'];
const CLASS_COLOURS = ['#22a447', '#1f6fd1', '#d33333', '#111111', '#e8a400'];
const LIFT_COLOUR = '#e8a400';
const LIFT_NAMES = { chair_lift: 'chair', gondola: 'gondola', cable_car: 'cable car / tram', magic_carpet: 'carpet', 't-bar': 'T-bar',
  platter: 'platter', drag_lift: 'drag lift', rope_tow: 'rope tow', 'j-bar': 'J-bar', mixed_lift: 'chair and gondola' };

const S = {
  id: '', src: 'live', R: null, geo: null, canopy: null, edits: [], over: null, sel: null, tool: null,
  index: [], probs: [], pollTimer: 0, scheme: 'us', load: 0, saving: null,
};

async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: 'same-origin', cache: 'no-store', ...opts,
    headers: { ...(opts.body && typeof opts.body === 'string' ? { 'content-type': 'application/json' } : {}), ...(opts.headers || {}) } });
  let data = null;
  try { data = await r.json(); } catch { /* not json */ }
  if (!r.ok) throw Object.assign(new Error(data?.error || `${r.status}`), { status: r.status, data });
  return data;
}

// ---------------------------------------------------------------- map
const map = L.map('map', { preferCanvas: true, zoomControl: true, maxZoom: 20, doubleClickZoom: false }).setView([44.9, -72.5], 6);
const canvas = L.canvas({ tolerance: 6 });
const runsLayer = L.layerGroup().addTo(map), liftsLayer = L.layerGroup().addTo(map), drawLayer = L.layerGroup().addTo(map);
let layerControl = null, baseOn = null;

function setLayers(region) {
  if (layerControl) layerControl.remove();
  map.eachLayer((l) => { if (l instanceof L.TileLayer || l instanceof L.GridLayer) map.removeLayer(l); });
  const all = [...publicLayers(region), ...ownLayers(S.R, S.heights, S.canopy)];
  const bases = {}, overs = {};
  for (const x of all) (x.kind === 'base' ? bases : overs)[x.note ? `${esc(x.name)} <small>(${esc(x.note)})</small>` : esc(x.name)] = x.layer;
  baseOn = all.find((x) => x.kind === 'base');
  baseOn.layer.addTo(map);
  layerControl = L.control.layers(bases, overs, { collapsed: true, position: 'topright' }).addTo(map);
}

const toLL = (x, y) => S.geo.toLatLon(x, y);
const flatToLL = (pts) => { const o = []; for (let i = 0; i + 1 < pts.length; i += 2) o.push(toLL(pts[i], pts[i + 1])); return o; };   // pts: flat [x, y, x, y, ...]
const lonlat = (ll) => [Math.round(ll.lng * 1e6) / 1e6, Math.round(ll.lat * 1e6) / 1e6];
const elevAt = (ll) => { if (!S.heights) return 0; const [x, y] = S.geo.toLocal(ll.lat, ll.lng); return S.geo.elev(x, y); };

// ---------------------------------------------------------------- what the map shows, with the edits not yet saved
function isTraced(t) { return t.traced || t.osm >= TRACED_BASE; }
function liftHandDrawn(l) { return !l.osm; }
/** Does this rename edit rename the item (whose name is `n` at that point)? */
function renameHits(e, item, n, lift) {
  if (e.op !== 'rename') return false;
  if (e.osm != null) return !!item.osm && String(e.osm) === String(item.osm);
  return e.traced != null && e.traced === n && !!e.lift === !!lift && (lift ? liftHandDrawn(item) : isTraced(item));
}
function ratingOf(t) {
  // ratings are kept by name and follow a rename, as src/studio/apply.js does; the newest one wins
  const rated = new Map();
  let n = t.name;
  for (const e of S.edits) {
    if (e.op === 'rating') rated.set(e.name, e.clear ? null : e);
    else if (renameHits(e, t, n, false)) { if (rated.get(n) && !rated.get(e.name)) rated.set(e.name, rated.get(n)); n = e.name; }
  }
  return rated.get(n) || null;
}
function hiddenOf(item) {
  for (let i = S.edits.length - 1; i >= 0; i--) {
    const e = S.edits[i];
    if (String(e.osm) === String(item.osm)) {
      if (e.op === 'hide') return `hidden in the Map Studio: ${e.reason}`;
      if (e.op === 'show' || e.op === 'unhide') return null;
    }
  }
  return item.hide || null;
}
function nameOf(item, lift) {
  let n = item.name;
  for (const e of S.edits) if (renameHits(e, item, n, lift)) n = e.name;
  return n;
}
function movedPts(item, lift) {
  let pts = null;
  for (const e of S.edits) {
    if (e.op !== 'move' || !!e.lift !== !!lift) continue;
    if (e.osm != null && String(e.osm) === String(item.osm) && item.osm) pts = e.pts;
    if (e.traced != null && e.traced === nameOf(item, lift) && (lift ? liftHandDrawn(item) : isTraced(item))) pts = e.pts;
  }
  return pts;
}
function deleted(item, lift) {
  return S.edits.some((e) => e.op === 'delete' && !!e.lift === !!lift && e.traced === nameOf(item, lift) && (lift ? liftHandDrawn(item) : isTraced(item)));
}
function colourOf(t) {
  const r = ratingOf(t);
  if (r) return r.c != null ? CLASS_COLOURS[r.c] : RUN_COLOURS[r.d];
  if (t.isNew) return '#666';
  if (t.c != null && S.scheme === 'colour') return CLASS_COLOURS[Math.min(4, t.c)];
  return RUN_COLOURS[t.d ?? 1];
}
function levelText(t) {
  const r = ratingOf(t) || t;
  if (r.c != null && (S.scheme === 'colour' || ratingOf(t)?.c != null)) return COLOUR_CLASSES[Math.min(4, r.c)];
  return r.bb ? 'blue-black' : US_LEVELS[r.d ?? 1];
}

/** Runs and lifts drawn in this session, as map items, so they can be picked, renamed, redrawn and deleted before
 *  Save like any hand-drawn line (the edits name them by name, as for every hand-drawn line). */
const newCache = new WeakMap();
function newItems(lift) {
  const out = [];
  for (const e of S.edits) {
    if (e.op !== (lift ? 'add_lift' : 'add_run')) continue;
    let it = newCache.get(e);
    if (!it) {
      it = { name: e.name, isNew: true, pts: e.pts.flatMap(([lon, lat]) => S.geo.toLocal(lat, lon)) };
      if (lift) it.kind = LIFT_NAMES[e.kind] || e.kind; else { it.traced = true; if (e.glade) it.glade = true; }
      newCache.set(e, it);
    }
    out.push(it);
  }
  return out;
}
// Everything is drawn on one canvas: a second one (Leaflet's default, made by the first drawing tool) lay on top and
// caught every click, so no run could be picked after drawing one. While drawing a new run or lift, a click on a
// line goes on to the map, so a point can be put on top of an existing run.
const drawingNew = () => S.tool?.type === 'run' || S.tool?.type === 'lift';
const allTrails = () => [...S.R.trails, ...newItems(false)];
const allLifts = () => [...S.R.lifts, ...newItems(true)];

function draw() {
  runsLayer.clearLayers(); liftsLayer.clearLayers();
  if (!S.R) return;
  const showHidden = $('#t-hidden').checked, labels = $('#t-labels').checked;
  const fresh = (x) => (x.isNew ? ' (new, not saved yet)' : '');
  for (const t of allTrails()) {
    if (deleted(t, false)) continue;
    const hidden = hiddenOf(t);
    if (hidden && !showHidden) continue;
    const mp = movedPts(t, false);
    const ll = mp ? mp.map(([lon, lat]) => [lat, lon]) : flatToLL(t.pts);
    const sel = S.sel?.kind === 'trail' && S.sel.item === t;
    const halo = ratingOf(t) || t.own ? '#9b51e0' : isTraced(t) || mp ? '#ff7a00' : null;
    if (halo || sel) L.polyline(ll, { renderer: canvas, color: sel ? '#00e5ff' : halo, weight: sel ? 11 : 8, opacity: 0.7, interactive: false }).addTo(runsLayer);
    const line = L.polyline(ll, {
      renderer: canvas, color: hidden ? '#8a8a8a' : colourOf(t), weight: 4, opacity: hidden ? 0.6 : 0.95,
      dashArray: t.glade ? '10 7' : t.u && !ratingOf(t) ? '2 6' : hidden ? '4 6' : null,
    }).addTo(runsLayer);
    line.on('click', (ev) => { if (drawingNew()) return; L.DomEvent.stop(ev); onPick('trail', t); });
    if (labels && nameOf(t)) line.bindTooltip(esc(nameOf(t)), { permanent: true, direction: 'center', className: 'lbl' });
    else line.bindTooltip(`${esc(nameOf(t) || 'unnamed run')} · ${levelText(t)}${fresh(t)}`, { sticky: true });
  }
  for (const l of allLifts()) {
    if (deleted(l, true)) continue;
    const hidden = hiddenOf(l);
    if (hidden && !showHidden) continue;
    const mp = movedPts(l, true);
    const ll = mp ? mp.map(([lon, lat]) => [lat, lon]) : flatToLL(l.pts);
    const sel = S.sel?.kind === 'lift' && S.sel.item === l;
    if (sel || liftHandDrawn(l) || mp) L.polyline(ll, { renderer: canvas, color: sel ? '#00e5ff' : '#ff7a00', weight: sel ? 10 : 8, opacity: 0.7, interactive: false }).addTo(liftsLayer);
    const line = L.polyline(ll, { renderer: canvas, color: hidden ? '#8a8a8a' : LIFT_COLOUR, weight: 3, dashArray: '1 0' }).addTo(liftsLayer);
    for (const p of [ll[0], ll[ll.length - 1]]) L.circleMarker(p, { renderer: canvas, radius: 4, color: '#222', weight: 1, fillColor: LIFT_COLOUR, fillOpacity: 1, interactive: false }).addTo(liftsLayer);
    line.on('click', (ev) => { if (drawingNew()) return; L.DomEvent.stop(ev); onPick('lift', l); });
    line.bindTooltip(`${esc(nameOf(l, true) || 'unnamed lift')} · ${esc(l.kind)}${fresh(l)}`, { sticky: true });
  }
}

/** The names in use as the map shows them now (with the edits), for the same check src/studio/apply.js makes. */
function viewNames() {
  const n = { runs: new Set(), lifts: new Set(), tracedRuns: new Set(), tracedLifts: new Set() };
  for (const t of allTrails()) { const nm = nameOf(t); if (nm && !deleted(t, false)) { n.runs.add(nm); if (isTraced(t)) n.tracedRuns.add(nm); } }
  for (const l of allLifts()) { const nm = nameOf(l, true); if (nm && !deleted(l, true)) { n.lifts.add(nm); if (liftHandDrawn(l)) n.tracedLifts.add(nm); } }
  return n;
}
function refuseName(name, kind) {
  const why = nameClash(viewNames(), name, kind);
  if (why) alert(`Not done: ${why}. Each run and lift needs its own name, because ratings and joins are kept by name.`);
  return !!why;
}

// ---------------------------------------------------------------- loading a mountain
async function loadIndex() {
  S.index = (await (await fetch('/data/index.json')).json()).filter((r) => r.id).sort((a, b) => a.name.localeCompare(b.name));
  const sel = $('#resort');
  for (const r of S.index) sel.add(new Option(`${r.name} (${r.region})`, r.id));
  const want = new URLSearchParams(location.search).get('m') || localStorage.getItem('studio:last');
  if (want && S.index.some((r) => r.id === want)) { sel.value = want; await openResort(want); }
}

function fileBase(name) { return S.src === 'preview' ? `/api/studio/${S.id}/file/${name}` : `/data/${S.id}/${name}`; }

/** Before leaving a mountain: its draft goes to the server now. False when it could not be kept and the owner chose to
 *  stay (the edits are then still in this tab). */
async function leaveMountain() {
  if (await drafts.flush()) return true;
  if (!confirm('The edits of this mountain could not be kept on the server, so they are only in this tab. Switch anyway and lose them?')) return false;
  drafts.forget(S.id);
  return true;
}

async function openResort(id, keepView = false) {
  const token = ++S.load;
  await drafts.flush();                 // the server's draft must be up to date before it is read back
  if (token !== S.load) return;
  const fresh = S.id !== id;
  if (fresh) S.edits = [];
  S.id = id; S.sel = null; S.tool = null;
  try { localStorage.setItem('studio:last', id); } catch { /* private mode */ }
  history.replaceState(null, '', `?m=${id}`);
  setStatus('Loading…');
  const view = keepView ? { c: map.getCenter(), z: map.getZoom() } : null;
  let over = null;
  try { over = await api(`/api/studio/${id}/state`); } catch (e) { setStatus(`Could not read the Studio state: ${e.message}`); }
  if (token !== S.load) return;
  S.over = over;
  if (S.src === 'preview' && !S.over?.preview) S.src = 'live';
  markSrc();
  const R = await (await fetch(fileBase('resort.json'), { cache: 'no-store' })).json();
  if (token !== S.load) return;
  S.R = R;
  S.scheme = R.trails.some((t) => t.c != null) && !/usa|canada/i.test(R.region || '') ? 'colour' : 'us';
  const [heights, canopy] = await Promise.all([
    fetchHeights(fileBase('terrain'), R.grid).then((b) => new Uint16Array(b)).catch(() => null),
    fetchCanopy(fileBase('canopy')),
  ]);
  if (token !== S.load) return;
  S.canopy = canopy; S.heights = heights;
  S.geo = new Geo(R, heights || new Uint16Array(R.grid.nx * R.grid.ny));
  setLayers(R.region || '');
  // Same mountain: the edits in this tab win while the server's copy may be older (a send waiting, under way or failed).
  // Another mountain: its server draft, plus anything clicked while it loaded.
  const server = S.over?.draft?.edits || [];
  if (fresh) S.edits = [...server, ...S.edits];
  else if (!drafts.unsaved(id)) S.edits = [...server];
  const ll = R.trails.flatMap((t) => [toLL(t.pts[0], t.pts[1]), toLL(t.pts[t.pts.length - 2], t.pts[t.pts.length - 1])]);
  if (view) map.setView(view.c, view.z); else if (ll.length) map.fitBounds(ll, { padding: [20, 20] });
  $('#tools').classList.remove('hidden');
  draw(); renderSel(); renderEdits(); renderStatus(); renderHistory(); renderMaps();
  loadProblems();
}

function markSrc() {
  for (const b of document.querySelectorAll('#src button')) {
    b.classList.toggle('on', b.dataset.src === S.src);
    if (b.dataset.src === 'preview') b.disabled = !S.over?.preview;
  }
}

// ---------------------------------------------------------------- picking and the Selected tab
function onPick(kind, item) {
  if (S.tool?.type === 'join') return finishJoin(kind, item);
  if (S.tool) return;
  S.sel = { kind, item };
  draw(); renderSel(); tab('sel');
}

function piecesWithOsm(osm) { return S.R.trails.filter((t) => t.osm === osm).length; }

function renderSel() {
  const box = $('#tab-sel');
  if (!S.sel) { box.innerHTML = '<p class="muted">Click a run or a lift on the map.</p>'; return; }
  const { kind, item } = S.sel, lift = kind === 'lift';
  const name = nameOf(item, lift), hidden = hiddenOf(item), traced = lift ? liftHandDrawn(item) : isTraced(item);
  const osm = !traced && item.osm ? item.osm : null;
  const facts = [];
  if (item.isNew) facts.push(lift ? esc(item.kind) : levelText(item), 'new, not saved yet');
  else if (lift) facts.push(`${esc(item.kind)}`, `${esc(item.len)} m long`, `${esc(item.bot)} → ${esc(item.top)} m`);
  else facts.push(levelText(item), `${esc(item.len)} m long`, `${esc(item.top)} → ${esc(item.bot)} m`);
  if (osm) facts.push(`<a href="https://www.openstreetmap.org/way/${esc(osm)}" target="_blank" rel="noopener">OpenStreetMap way ${esc(osm)}</a>`);
  if (traced) facts.push('drawn by hand');
  const flags = [];
  if (hidden) flags.push(`<div class="flag grey">Hidden from the app: ${esc(hidden)}</div>`);
  if (!lift && item.ok) flags.push('<div class="flag ok">Rating matches the resort\'s own list</div>');
  if (!lift && item.u) flags.push('<div class="flag warn">No rating anywhere: the map guesses</div>');
  const unl = lift ? null : unlistedNote({ ...item, name: nameOf(item, false) });
  if (unl) flags.push(`<div class="flag">${esc(unl)}</div>`);
  if (!lift && (item.own || ratingOf(item))) flags.push('<div class="flag own">Rated in the Map Studio</div>');

  let html = `<h3>${esc(name || (lift ? 'Unnamed lift' : 'Unnamed run'))}</h3><p class="facts">${facts.join(' · ')}</p>${flags.join('')}`;
  if (!lift) {
    const opts = S.scheme === 'colour'
      ? COLOUR_CLASSES.map((n, i) => `<option value="c${i}">${n}</option>`)
      : ['<option value="d0">green</option>', '<option value="d1">blue</option>', '<option value="bb">blue-black</option>', '<option value="d2">black</option>', '<option value="d3">double black</option>'];
    html += `<div class="row"><label>Rating <select id="s-rate"><option value="">choose…</option>${opts.join('')}<option value="clear">back to the map's own</option></select></label></div>`;
    if (!name) html += '<p class="muted small">Give the run a name first: ratings are kept by name.</p>';
    const same = name ? allTrails().filter((t) => !deleted(t, false) && nameOf(t) === name).length : 0;
    if (same > 1) html += `<p class="muted small">Ratings are kept by name: a rating here applies to all ${same} runs called ${esc(name)}.</p>`;
  }
  html += `<div class="row"><label>Name <input id="s-name" value="${esc(name)}" maxlength="80"></label><button id="s-rename">Rename</button></div>`;
  html += '<div class="row wrap">';
  html += `<button id="s-zoom">Zoom to it</button><button id="s-redraw">Redraw the line</button>`;
  if (osm) html += hidden ? '<button id="s-show">Show it in the app</button>' : '<button id="s-hide">Hide it from the app</button>';
  if (traced) html += `<button id="s-delete" class="warn">Delete this ${lift ? 'lift' : 'run'}</button>`;
  html += lift ? '<button id="s-join-top">Join its top to a run…</button>' : '<button id="s-join-bottom">Join its bottom to…</button><button id="s-join-top">Join its top from a run…</button>';
  html += '</div><label class="small"><input type="checkbox" id="s-hike"> a join is a walk (hike-to or a short walk)</label>';
  const links = joinsOf(name, lift);
  if (links.length) html += `<p class="small">Joins added here: ${links.map(esc).join('; ')}</p>`;
  box.innerHTML = html;

  $('#s-rate')?.addEventListener('change', (ev) => {
    const v = ev.target.value; if (!v) return;
    if (!name) { alert('Give the run a name first.'); ev.target.value = ''; return; }
    const e = v === 'clear' ? { op: 'rating', name, clear: true } : v === 'bb' ? { op: 'rating', name, d: 1, bb: true } : v[0] === 'c' ? { op: 'rating', name, c: +v.slice(1) } : { op: 'rating', name, d: +v.slice(1) };
    addEdit(e);
  });
  $('#s-rename').onclick = () => {
    const n = $('#s-name').value.replace(/\s+/g, ' ').trim();
    if (!n || n === name) return;
    if (refuseName(n, traced ? (lift ? 'lift' : 'run') : lift ? 'osm-lift' : 'osm-run')) return;
    if (traced) addEdit({ op: 'rename', traced: name, name: n, ...(lift ? { lift: true } : {}) });
    else if (osm) {
      // the last line of that name: its joins and rating follow it (src/studio/apply.js)
      const others = name && (lift ? allLifts() : allTrails()).some((x) => x !== item && !deleted(x, lift) && nameOf(x, lift) === name);
      addEdit({ op: 'rename', osm, name: n, ...(name ? { from: name, last: !others } : {}), ...(lift ? { lift: true } : {}) });
    }
  };
  $('#s-zoom').onclick = () => map.fitBounds(L.polyline(currentLL(item, lift)).getBounds(), { padding: [60, 60], maxZoom: 17 });
  $('#s-redraw').onclick = () => startRedraw(item, lift, name, osm, traced);
  $('#s-hide')?.addEventListener('click', () => {
    const reason = prompt('Why is it hidden? (shown in the build and the pull request)', lift ? 'not a public lift' : 'not a public run');
    if (reason !== null) addEdit({ op: 'hide', osm, reason: reason || 'hidden by the owner' });
  });
  $('#s-show')?.addEventListener('click', () => addEdit(item.hide ? { op: 'show', osm, note: 'checked by the owner' } : { op: 'unhide', osm }));
  $('#s-delete')?.addEventListener('click', () => { if (confirm(`Delete ${name}?`)) { addEdit({ op: 'delete', traced: name, ...(lift ? { lift: true } : {}) }); S.sel = null; renderSel(); } });
  $('#s-join-bottom')?.addEventListener('click', () => startJoin(lift ? null : `trail:${name} (bottom)`, null, name));
  $('#s-join-top')?.addEventListener('click', () => (lift ? startJoin(`${name} (top)`, null, name) : startJoin(null, `trail:${name}`, name)));
}

function currentLL(item, lift) {
  const mp = movedPts(item, lift);
  return mp ? mp.map(([lon, lat]) => [lat, lon]) : flatToLL(item.pts);
}
function joinsOf(name, lift) {
  if (!name) return [];
  const key = lift ? `${name} (` : `trail:${name}`;
  return S.edits.filter((e) => e.op === 'link' && (e.from.startsWith(key) || e.to.startsWith(key))).map((e) => `${e.from} → ${e.to}${e.hike ? ' (walk)' : ''}`);
}

// ---------------------------------------------------------------- tools: join, redraw, draw
function hint(text, finish = false) {
  $('#t-hint').textContent = text || '';
  $('#t-finish').classList.toggle('hidden', !finish);
  $('#t-cancel').classList.toggle('hidden', !text);
  document.body.classList.toggle('tooling', !!text);
}
function endTool() { S.tool = null; drawLayer.clearLayers(); hint(''); draw(); }

function startJoin(from, to, name) {
  if (!name) { alert('Name it first: joins are kept by name.'); return; }
  S.tool = { type: 'join', from, to };
  hint(from ? 'Click the run (or the lift, for its bottom station) it should lead to.' : 'Click the run it is reached from.');
}
function finishJoin(kind, item) {
  const { from, to } = S.tool, hike = $('#s-hike')?.checked;
  const lift = kind === 'lift', n = nameOf(item, lift);
  if (!n) { alert('That one has no name: name it first.'); return; }
  let e;
  if (from) e = { op: 'link', from, to: lift ? `${n} (base)` : `trail:${n}` };
  else if (!lift) e = { op: 'link', from: `trail:${n}`, to };
  else { alert('Pick a run.'); return; }
  if (e.from === e.to || e.to === from?.replace(' (bottom)', '')) { alert('Pick a different run.'); return; }
  if (hike) e.hike = true;
  endTool(); addEdit(e);
}

/** Fewer handles, same shape: the built lines carry a point every few metres. Keeps every bend over ~3 m. */
function simplify(ll, maxPts = 60) {
  const xy = ll.map((p) => { const [x, y] = S.geo.toLocal(p.lat, p.lng); return L.point(x, y); });
  for (const tol of [3, 5, 8, 12, 20, 35]) {
    const keep = L.LineUtil.simplify(xy, tol);
    if (keep.length <= maxPts || tol === 35) return keep.map((k) => ll[xy.indexOf(k)]);
  }
  return ll;
}

function startRedraw(item, lift, name, osm, traced) {
  if (!name) { alert('Name it first: a redrawn line is kept as a hand-drawn line with that name.'); return; }
  if (!traced && osm && !lift && piecesWithOsm(osm) > 1) {
    alert('This OpenStreetMap line is drawn as several pieces on the map (the build split it). Redrawing one piece would remove the others: fix it in OpenStreetMap or ask Claude.');
    return;
  }
  if (lift && item.kind && /train|funicular/.test(item.kind)) { alert('Trains and funiculars follow their track: ask Claude to move their stations.'); return; }
  let ll = simplify(currentLL(item, lift).map((p) => L.latLng(p)), lift ? 2 : 60);
  if (lift) ll = [ll[0], ll[ll.length - 1]];
  S.tool = { type: 'redraw', item, lift, name, osm, traced, ll };
  drawLayer.clearLayers();
  const line = L.polyline(ll, { renderer: canvas, color: '#00e5ff', weight: 4 }).addTo(drawLayer);
  const handles = [];
  const rebuild = () => { line.setLatLngs(S.tool.ll); };
  const addHandle = (p, i) => {
    const m = L.marker(p, { draggable: true, icon: L.divIcon({ className: 'vx', iconSize: [12, 12] }) }).addTo(drawLayer);
    m.on('drag', () => { S.tool.ll[handles.indexOf(m)] = m.getLatLng(); rebuild(); });
    m.on('contextmenu', () => { if (lift || S.tool.ll.length <= 2) return; const k = handles.indexOf(m); handles.splice(k, 1); S.tool.ll.splice(k, 1); m.remove(); rebuild(); });
    handles.splice(i, 0, m);
  };
  ll.forEach((p, i) => addHandle(p, i));
  // a click on the line adds a point there
  line.on('click', (ev) => {
    if (lift) return;
    L.DomEvent.stop(ev);
    let best = 0, bd = Infinity;
    for (let i = 0; i < S.tool.ll.length - 1; i++) {
      const a = map.latLngToLayerPoint(S.tool.ll[i]), b = map.latLngToLayerPoint(S.tool.ll[i + 1]);
      const d = L.LineUtil.pointToSegmentDistance(map.latLngToLayerPoint(ev.latlng), a, b);
      if (d < bd) { bd = d; best = i; }
    }
    S.tool.ll.splice(best + 1, 0, ev.latlng); addHandle(ev.latlng, best + 1); rebuild();
  });
  hint('Drag the points. Click the line to add a point, right-click a point to remove it.', true);
}

function startDraw(type) {
  if (!S.R) return;
  S.tool = { type, ll: [] };
  drawLayer.clearLayers();
  S.tool.line = L.polyline([], { renderer: canvas, color: '#00e5ff', weight: 4, dashArray: '6 6', interactive: false }).addTo(drawLayer);
  hint(type === 'run' ? 'Click points from the top of the run to the bottom, then Finish.' : 'Click the bottom station, then the top station.', type === 'run');
}
map.on('click', (ev) => {
  const t = S.tool;
  if (!t || (t.type !== 'run' && t.type !== 'lift')) return;
  t.ll.push(ev.latlng);
  t.line.setLatLngs(t.ll);
  L.circleMarker(ev.latlng, { renderer: canvas, radius: 4, color: '#00e5ff', interactive: false }).addTo(drawLayer);
  if (t.type === 'lift' && t.ll.length === 2) finishTool();
});

function finishTool() {
  const t = S.tool;
  if (!t) return;
  if (t.type === 'redraw') {
    let pts = t.ll.map(lonlat);
    if (!t.lift && elevAt(t.ll[0]) < elevAt(t.ll[t.ll.length - 1]) - 3) pts = pts.reverse();       // runs go top to bottom
    if (t.lift && elevAt(t.ll[0]) > elevAt(t.ll[1]) + 3) pts = pts.reverse();                         // lifts bottom to top
    const e = t.traced ? { op: 'move', traced: t.name, pts } : { op: 'move', osm: t.osm, name: t.name, pts };
    if (t.lift) { e.lift = true; if (!t.traced) e.kind = t.item.kind; }
    if (!t.lift && t.item.glade && !t.traced) e.glade = true;
    endTool(); addEdit(e); return;
  }
  if (t.type === 'run') {
    if (t.ll.length < 2) { alert('Click at least two points.'); return; }
    const name = prompt('Name of the new run (as the resort writes it)')?.replace(/\s+/g, ' ').trim();
    if (!name || refuseName(name, 'run')) return;
    const glade = confirm('Is it a glade or tree run? (OK = glade, Cancel = normal run)');
    let pts = t.ll.map(lonlat);
    if (elevAt(t.ll[0]) < elevAt(t.ll[t.ll.length - 1]) - 3) pts = pts.reverse();
    endTool(); addEdit({ op: 'add_run', name: name.trim(), pts, ...(glade ? { glade: true } : {}) });
    rateNew(name.trim());
    return;
  }
  if (t.type === 'lift') {
    const name = prompt('Name of the new lift')?.replace(/\s+/g, ' ').trim();
    if (!name || refuseName(name, 'lift')) { endTool(); return; }
    const kinds = LIFT_KINDS.map((k, i) => `${i + 1} ${LIFT_NAMES[k]}`).join(', ');
    const k = LIFT_KINDS[(+prompt(`What kind? Type the number: ${kinds}`, '1') || 1) - 1] || 'chair_lift';
    let pts = t.ll.map(lonlat);
    if (elevAt(t.ll[0]) > elevAt(t.ll[1]) + 3) pts = pts.reverse();
    endTool(); addEdit({ op: 'add_lift', name: name.trim(), kind: k, pts });
  }
}

/** A new run has no rating until it is given one: ask right away (kept by name, like every rating). */
function rateNew(name) {
  const list = S.scheme === 'colour' ? COLOUR_CLASSES : ['green', 'blue', 'blue-black', 'black', 'double black'];
  const a = prompt(`Rating of ${name}? Type the number: ${list.map((n, i) => `${i + 1} ${n}`).join(', ')} (empty: no rating yet)`, '');
  const k = (+a || 0) - 1;
  if (k < 0 || k >= list.length) return;
  if (S.scheme === 'colour') addEdit({ op: 'rating', name, c: k });
  else addEdit(k === 2 ? { op: 'rating', name, d: 1, bb: true } : { op: 'rating', name, d: k > 2 ? k - 1 : k });
}

// ---------------------------------------------------------------- edits list and draft
function addEdit(e) {
  S.edits.push(e);
  saveDraftSoon(); draw(); renderSel(); renderEdits();
}
const drafts = createDraftSaver({
  put: (id, edits) => api(`/api/studio/${id}/draft`, { method: 'PUT', body: JSON.stringify({ edits }) }),
  onError: () => setStatus('The draft could not be kept on the server: your edits are only in this tab.'),
});
/** The draft is the edits not yet sent with a Save (those being saved right now are left out of it). */
function saveDraftSoon() {
  drafts.soon(S.id, S.saving ? S.edits.filter((e) => !S.saving.includes(e)) : S.edits);
}
function renderEdits() {
  $('#n-edits').textContent = S.edits.length ? `(${S.edits.length})` : '';
  const box = $('#tab-edits');
  if (!S.edits.length) { box.innerHTML = '<p class="muted">No edits yet. They are kept as a draft on the server as you make them.</p>'; refreshButtons(); return; }
  box.innerHTML = `<ol class="edits">${S.edits.map((e, i) => `<li>${esc(describeEdit(e))} <button class="x" data-i="${i}" title="Remove this edit">×</button></li>`).join('')}</ol>
    <div class="row"><button id="e-undo">Undo the last edit</button><button id="e-clear" class="warn">Remove all</button></div>`;
  box.querySelectorAll('.x').forEach((b) => (b.onclick = () => { S.edits.splice(+b.dataset.i, 1); saveDraftSoon(); draw(); renderSel(); renderEdits(); }));
  $('#e-undo').onclick = () => { S.edits.pop(); saveDraftSoon(); draw(); renderSel(); renderEdits(); };
  $('#e-clear').onclick = () => { if (confirm('Remove all the edits not yet saved?')) { S.edits = []; saveDraftSoon(); draw(); renderSel(); renderEdits(); } };
  refreshButtons();
}

// ---------------------------------------------------------------- status, save, checks, publish
function setStatus(text) { $('#status').textContent = text; }
const BUSY = ['queued', 'running'];
function refreshButtons() {
  const st = S.over?.status?.state, busy = BUSY.includes(st);
  $('#btn-save').disabled = !S.id || busy || !S.edits.length;
  $('#btn-check').disabled = !S.id || busy;
  $('#btn-publish').disabled = !S.id || busy || st !== 'ready' || !S.over?.inR2;
}
function ago(ms) { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; }

const declinedLoadBack = new Set();
function renderStatus() {
  const st = S.over?.status || {};
  const run = st.run ? ` <a href="${esc(st.run)}" target="_blank" rel="noopener">details</a>` : '';
  const msgs = {
    queued: 'Waiting for the rebuild to start…',
    running: `Rebuilding: ${esc(st.steps?.[st.steps.length - 1] || 'starting')}…`,
    ready: `Rebuilt ${st.built ? ago(st.built) : ''}: the preview is ready. Look at it, then Publish.`,
    published: st.undoneTo
      ? `Put back the live map from ${esc(stampText(st.undoneTo))}. The configs still hold the edits saved after it: a Save now would rebuild with them, so reverse those edits here first (or ask Claude).`
      : `Published ${st.publishedAt ? ago(st.publishedAt) : ''}.`,
    checked: `Checks finished ${st.updated ? ago(st.updated) : ''}: see Problems.`,
    failed: `The rebuild failed: ${esc(st.why || 'unknown reason')}.`,
    undone: `Put back an earlier map ${st.updated ? ago(st.updated) : ''}.`,
  };
  $('#status').innerHTML = (msgs[st.state] || (S.over ? 'No Studio changes yet for this mountain.' : '')) + run +
    (st.pr?.url ? ` · <a href="${esc(st.pr.url)}" target="_blank" rel="noopener">pull request</a>` : '');
  // asked once per failed rebuild: Cancel sticks until another rebuild fails
  const failKey = `${S.id}|${st.edits || st.updated}`;
  if (st.state === 'failed' && S.over.failedEdits?.length && !S.edits.length && !declinedLoadBack.has(failKey)) {
    if (confirm(`The last rebuild failed (${st.why}). Load its ${S.over.failedEdits.length} edits back so you can fix them and save again?`)) {
      S.edits = [...S.over.failedEdits]; saveDraftSoon(); draw(); renderEdits();
    } else declinedLoadBack.add(failKey);
  }
  refreshButtons();
  clearTimeout(S.pollTimer);
  if (BUSY.includes(st.state)) S.pollTimer = setTimeout(poll, 10000);
}
async function poll() {
  const id = S.id;
  try {
    const over = await api(`/api/studio/${id}/state`);
    if (id !== S.id) return;
    const was = S.over?.status?.state;
    S.over = { ...over, draft: S.over?.draft };
    markSrc(); renderStatus(); renderProblems();
    if (BUSY.includes(was) && over.status.state === 'ready' && over.status.mode === 'build') {
      if (confirm('The rebuild is done. Show the preview now?')) { S.src = 'preview'; openResort(id, true); }
    }
  } catch { S.pollTimer = setTimeout(poll, 20000); }
}

$('#btn-save').onclick = async () => {
  if (S.over?.status?.undoneTo && !confirm('An earlier map was put back, but the configs on GitHub still hold the edits saved after it. Saving now rebuilds with those edits as well as yours, bringing back what was put back. Reverse them here first (or ask Claude). Save anyway?')) return;
  const note = prompt(`Save ${S.edits.length} edit${S.edits.length > 1 ? 's' : ''} and rebuild the mountain? It takes about 5 to 15 minutes and goes on the preview only.\n\nA short note for the record (optional):`, '');
  if (note === null) return;
  const id = S.id, sent = S.edits.slice();
  // the save deletes the server's draft: no draft send may land in between, and edits made meanwhile are kept
  drafts.cancel();
  await drafts.idle();
  S.saving = sent;
  const req = api(`/api/studio/${id}/save`, { method: 'POST', body: JSON.stringify({ edits: sent, note }) });
  drafts.waitFor(req);
  try {
    const r = await req;
    S.saving = null;
    if (id !== S.id) return;
    S.edits = S.edits.filter((e) => !sent.includes(e));
    S.over.status = r.status; S.over.draft = null;
    if (S.edits.length) saveDraftSoon();
    renderEdits(); draw(); renderStatus();
  } catch (e) {
    S.saving = null;
    if (id === S.id) saveDraftSoon();
    alert(`Not saved: ${e.message}`);
  }
};
$('#btn-check').onclick = async () => {
  try { const r = await api(`/api/studio/${S.id}/check`, { method: 'POST' }); S.over.status = r.status; renderStatus(); } catch (e) { alert(e.message); }
};
/** What Publish puts live: the mountain, who saved which edits, and what in this tab is not part of it. */
function publishQuestion() {
  const st = S.over?.status || {};
  const mountain = S.index.find((r) => r.id === S.id)?.name || S.id;
  const lines = [`Publish the preview of ${mountain}? It replaces the live map for everyone. Phones get it the next time they open the mountain. The live map now is backed up first (History can put it back).`];
  const who = st.by ? ` by ${st.by}` : '', when = st.at ? ` ${ago(st.at)}` : '';
  lines.push(`This preview was saved${who}${when}: ${st.count || 'unknown number of'} edit${st.count === 1 ? '' : 's'}${st.note ? `, note: "${st.note}"` : ''}.`);
  if (st.applied?.length) lines.push(st.applied.slice(0, 8).map((x) => `- ${x}`).join('\n') + (st.applied.length > 8 ? `\n… and ${st.applied.length - 8} more` : ''));
  if (st.skipped?.length) lines.push(`${st.skipped.length} edit${st.skipped.length > 1 ? 's' : ''} could not be applied and are not in it.`);
  if (S.edits.length) lines.push(`${S.edits.length} edit${S.edits.length > 1 ? 's' : ''} in this tab are not saved: they are NOT in this preview.`);
  return lines.join('\n\n');
}
$('#btn-publish').onclick = async () => {
  if (!confirm(publishQuestion())) return;
  try {
    const r = await api(`/api/studio/${S.id}/publish`, { method: 'POST' });
    alert(`Published. Record pull request: ${r.status?.merge || 'none'}.`);
    S.src = 'live'; openResort(S.id, true);
  } catch (e) { alert(`Not published: ${e.message}`); }
};

// ---------------------------------------------------------------- problems
async function loadProblems() {
  const id = S.id;
  try { S.probs = await (await fetch(`/api/reports/${id}/problems`)).json(); } catch { S.probs = []; }
  if (id === S.id) renderProblems();
}
function findByName(name) {
  if (!name || !S.R) return null;
  const t = S.R.trails.find((x) => nameOf(x) === name);
  if (t) return { kind: 'trail', item: t };
  const l = S.R.lifts.find((x) => nameOf(x, true) === name);
  return l ? { kind: 'lift', item: l } : null;
}
function renderProblems() {
  const box = $('#tab-probs'), rep = S.over?.status?.report;
  let html = '', n = 0;
  if (Array.isArray(S.probs) && S.probs.length) {
    html += '<h3>Reports from skiers</h3><ul class="probs">';
    for (const [i, p] of S.probs.entries()) {
      n++;
      html += `<li data-r="${esc(i)}"><b>${esc(p.level?.toUpperCase() || '')}</b> ${esc(p.kind)}${p.name ? `: ${esc(p.name)}` : ''}${p.should?.name ? ` → should be ${esc(p.should.name)}` : ''}<div class="small muted">${esc((p.why || [])[0] || '')}</div></li>`;
    }
    html += '</ul>';
  }
  if (rep) {
    html += `<h3>Checks <span class="small muted">(${rep.at ? ago(rep.at) : ''})</span></h3>`;
    const kinds = Object.entries(rep.connections || {});
    for (const [kind, list] of kinds) {
      const fresh = list.filter((x) => !x.known), known = list.length - fresh.length;
      n += fresh.length;
      html += `<h4>${esc(kind)} <span class="small muted">${fresh.length} new${known ? `, ${known} known and left` : ''}</span></h4><ul class="probs">`;
      for (const x of fresh) html += `<li data-name="${esc((x.what.match(/^([^:(]+?)(?: \(|:|$)/) || [])[1] || '')}">${esc(x.what)}</li>`;
      html += '</ul>';
    }
    if (rep.climbing?.length) {
      n += rep.climbing.length;
      html += `<h4>Runs that climb</h4><ul class="probs">${rep.climbing.map((x) => `<li data-name="${esc(x.name || '')}">${esc(x.what)}</li>`).join('')}</ul>`;
    }
    if (!kinds.length && !rep.climbing?.length) html += '<p>Nothing found.</p>';
  } else html += '<p class="muted">Press <b>Run the checks</b> to check this mountain: runs no lift reaches, dead ends, loose ends, runs that climb.</p>';
  box.innerHTML = html || '<p class="muted">No problems known.</p>';
  $('#n-probs').textContent = n ? `(${n})` : '';
  box.querySelectorAll('li').forEach((li) => (li.onclick = () => {
    const p = li.dataset.r != null ? S.probs[+li.dataset.r] : null;
    if (p && Number.isFinite(p.lat) && Number.isFinite(p.lon)) { map.setView([p.lat, p.lon], 17); L.popup().setLatLng([p.lat, p.lon]).setContent(esc(p.kind)).openOn(map); }
    const hit = findByName(p ? p.name : li.dataset.name);
    if (hit) { S.sel = hit; draw(); renderSel(); tab('sel'); map.fitBounds(L.polyline(currentLL(hit.item, hit.kind === 'lift')).getBounds(), { padding: [60, 60], maxZoom: 17 }); }
  }));
}

// ---------------------------------------------------------------- history and trail maps
function stampText(s) { return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(9, 11)}:${s.slice(11, 13)} UTC`; }
function renderHistory() {
  const box = $('#tab-hist'), b = S.over?.backups || [];
  if (!S.over?.inR2) { box.innerHTML = '<p class="muted">This mountain is kept in git, not in the map bucket, so the Studio cannot publish it: ask Claude.</p>'; return; }
  box.innerHTML = '<p class="small">Each Publish keeps a copy of the live map from just before. Put one back if a publish went wrong.</p>' +
    (b.length ? `<ul class="hist">${b.map((s) => `<li>${esc(stampText(s))} <button data-s="${esc(s)}">Put this back</button></li>`).join('')}</ul>` : '<p class="muted">No backups yet.</p>');
  box.querySelectorAll('button[data-s]').forEach((x) => (x.onclick = async () => {
    if (!confirm(`Put back the live map from ${stampText(x.dataset.s)}? The map live now is backed up first.`)) return;
    try { await api(`/api/studio/${S.id}/undo`, { method: 'POST', body: JSON.stringify({ backup: x.dataset.s }) }); alert('Put back. The configs on GitHub still hold the later edits: ask Claude to match them, or redo the edits here.'); openResort(S.id, true); } catch (e) { alert(e.message); }
  }));
}
function renderMaps() {
  const box = $('#tab-maps'), list = S.over?.trailmaps || [];
  box.innerHTML = `<p class="small">Keep the resort's own trail map here to trace from (jpg, png, webp or pdf, up to 15 MB).</p>
    <input type="file" id="m-file" accept=".jpg,.jpeg,.png,.webp,.pdf">
    <ul class="hist">${list.map((m) => `<li><a href="/api/studio/${esc(encodeURIComponent(S.id))}/trailmap/${esc(encodeURIComponent(m.name))}" target="_blank" rel="noopener">${esc(m.name)}</a> <span class="muted small">${(m.size / 1e6).toFixed(1)} MB</span> <button data-show="${esc(m.name)}">Show</button> <button data-del="${esc(m.name)}" class="warn">×</button></li>`).join('')}</ul>
    <div id="m-view"></div>`;
  $('#m-file').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const name = `${f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'trail-map'}.${ext}`;
    try { await api(`/api/studio/${S.id}/trailmap/${name}`, { method: 'PUT', body: f, headers: { 'content-type': f.type || 'application/octet-stream' } }); S.over = await api(`/api/studio/${S.id}/state`); renderMaps(); } catch (e) { alert(e.message); }
  };
  box.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (!confirm(`Remove ${b.dataset.del}?`)) return;
    await api(`/api/studio/${S.id}/trailmap/${encodeURIComponent(b.dataset.del)}`, { method: 'DELETE' }); S.over = await api(`/api/studio/${S.id}/state`); renderMaps();
  }));
  box.querySelectorAll('[data-show]').forEach((b) => (b.onclick = () => {
    const url = esc(`/api/studio/${S.id}/trailmap/${encodeURIComponent(b.dataset.show)}`);
    $('#m-view').innerHTML = b.dataset.show.endsWith('.pdf') ? `<iframe src="${url}" title="trail map"></iframe>` : `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="trail map"></a>`;
  }));
}

// ---------------------------------------------------------------- page wiring
function tab(name) {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('on', s.id === `tab-${name}`));
}
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
document.querySelectorAll('#src button').forEach((b) => (b.onclick = () => { if (S.id && S.src !== b.dataset.src) { S.src = b.dataset.src; openResort(S.id, true); } }));
$('#resort').onchange = async (ev) => {
  const to = ev.target.value;
  if (!to || to === S.id) return;
  if (S.id && !(await leaveMountain())) { ev.target.value = S.id; return; }
  openResort(to);
};
$('#t-run').onclick = () => startDraw('run');
$('#t-lift').onclick = () => startDraw('lift');
$('#t-finish').onclick = finishTool;
$('#t-cancel').onclick = endTool;
$('#t-hidden').onchange = draw;
$('#t-labels').onchange = draw;
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && S.tool) endTool(); if (ev.key === 'Enter' && S.tool && !/INPUT|SELECT/.test(document.activeElement?.tagName)) finishTool(); });
// a draft not yet sent goes now (keepalive outlives the page)
window.addEventListener('pagehide', () => {
  // what is waiting to go, or the tab's edits when their last send failed
  const p = drafts.pending() || (S.id && drafts.unsaved(S.id) && !S.saving ? { id: S.id, edits: S.edits } : null);
  if (!p) return;
  drafts.cancel();
  fetch(`/api/studio/${p.id}/draft`, { method: 'PUT', keepalive: true, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ edits: p.edits }) });
});

(async function start() {
  try { await api('/api/studio/me'); } catch (e) {
    $('#gate').classList.remove('hidden');
    if (e.status !== 404) $('#gate-msg').textContent = `The Studio could not be reached (${e.message}). Try again in a minute.`;
    return;
  }
  await loadIndex();
})();
