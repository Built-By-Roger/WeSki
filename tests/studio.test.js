// Map Studio (docs/MAP_STUDIO.md): the edit rules, and the server side with a pretend map bucket and GitHub.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { applyEdits, describeEdit } from '../src/studio/apply.js';
import { createDraftSaver } from '../src/studio/draft.js';
import { studioResponse, publish, undo, getStatus } from '../worker/studio.js';
import r2 from '../public/data/r2.json';
import { namesFromResort, nameClash, isFrom, isTo } from '../src/studio/apply.js';

const ID = r2.ids.find((x) => x !== 'jay-peak');
const md5 = (b) => createHash('md5').update(Buffer.from(b)).digest('hex');

/** Enough of an R2 bucket for worker/studio.js: get, head, put (md5 etag, like R2), delete, list by prefix. */
function bucket(files = {}) {
  const m = new Map();
  const put = (key, v, opts = {}) => {
    const buf = typeof v === 'string' ? new TextEncoder().encode(v) : new Uint8Array(v);
    const o = { key, buf, etag: md5(buf), size: buf.length, httpMetadata: opts.httpMetadata || {} };
    m.set(key, o);
    return { key, etag: o.etag };
  };
  for (const [k, v] of Object.entries(files)) put(k, v);
  const obj = (o) => o && ({ ...o, body: new Response(o.buf).body, text: async () => new TextDecoder().decode(o.buf), arrayBuffer: async () => o.buf.slice().buffer });
  return {
    m,
    get: async (k) => obj(m.get(k)),
    head: async (k) => (m.has(k) ? { etag: m.get(k).etag, size: m.get(k).size } : null),
    put: async (k, v, o) => put(k, v, o),
    delete: async (k) => { m.delete(k); },
    list: async ({ prefix }) => ({ objects: [...m.values()].filter((o) => o.key.startsWith(prefix)).map((o) => ({ key: o.key, size: o.size })), truncated: false }),
    text: (k) => (m.has(k) ? new TextDecoder().decode(m.get(k).buf) : null),
  };
}
function fakeGithub() {
  const calls = [];
  const fetchImpl = async (url, init = {}) => { calls.push({ url, method: init.method, body: init.body && JSON.parse(init.body) }); return new Response(url.includes('/merge') ? '{"merged":true}' : null, { status: url.includes('/merge') ? 200 : 204 }); };
  return { calls, fetchImpl };
}
const call = (env, path, { method = 'GET', body, owner = 'owner@example.com', fetchImpl } = {}) =>
  studioResponse(new Request(`https://x${path}`, { method, body }), env, new URL(`https://x${path}`), { ownerEmail: async () => owner, now: Date.UTC(2026, 10, 29, 12), fetchImpl });

describe('Map Studio edits become config keys', () => {
  const base = { id: 'x', extra_trails: [{ name: 'Old Trace', pts: [[1, 2], [1, 1]] }], drop_ways: { 5: 'kept' } };

  it('rates, renames, hides and shows', () => {
    const { cfg, applied, skipped } = applyEdits(base, [
      { op: 'rating', name: 'Nosedive', d: 2 },
      { op: 'rating', name: 'Gondolier', d: 1, bb: true },
      { op: 'rating', name: 'Piste 7', c: 2 },
      { op: 'rename', osm: 123, name: '  Lower   Nosedive ' },
      { op: 'hide', osm: 77, reason: 'private' },
      { op: 'show', osm: 78 },
    ], { stamp: '2026-11-29', by: 'zach' });
    expect(skipped).toEqual([]);
    expect(applied.length).toBe(6);
    expect(cfg.studio_ratings).toEqual({ Nosedive: { d: 2 }, Gondolier: { d: 1, bb: true }, 'Piste 7': { c: 2 } });
    expect(cfg.way_names).toEqual({ 123: 'Lower Nosedive' });
    expect(cfg.studio_hide_ways['77']).toBe('private (2026-11-29, zach)');
    expect(cfg.studio_show_ways['78']).toMatch(/checked by the owner/);
    expect(base.studio_ratings).toBeUndefined();                     // the input is left alone
  });

  it('a later hide or show replaces the earlier one, and clearing a rating removes it', () => {
    const { cfg } = applyEdits(base, [{ op: 'hide', osm: 9, reason: 'a' }, { op: 'unhide', osm: 9 }, { op: 'rating', name: 'A', d: 0 }, { op: 'rating', name: 'A', clear: true }]);
    expect(cfg.studio_hide_ways).toBeUndefined();
    expect(cfg.studio_ratings).toBeUndefined();
  });

  it('moving an OpenStreetMap run drops the way and draws a hand-drawn copy; deleting the copy brings it back', () => {
    const pts = [[-72.8, 44.53], [-72.79, 44.52]];
    const moved = applyEdits(base, [{ op: 'move', osm: 42, name: 'Nosedive', pts }], { stamp: 'd', by: 'b' }).cfg;
    expect(moved.drop_ways['42']).toMatch(/Nosedive: redrawn in the Map Studio/);
    expect(moved.extra_trails.at(-1)).toMatchObject({ name: 'Nosedive', pts, why: expect.stringContaining('way 42') });
    expect(moved.keep_traced).toEqual(['Nosedive']);
    const back = applyEdits(moved, [{ op: 'delete', traced: 'Nosedive' }]).cfg;
    expect(back.drop_ways).toEqual({ 5: 'kept' });
    expect(back.keep_traced).toBeUndefined();
    expect(back.extra_trails.map((t) => t.name)).toEqual(['Old Trace']);
  });

  it('moves, renames and deletes hand-drawn lines, adds runs, lifts and joins', () => {
    const { cfg, skipped } = applyEdits(base, [
      { op: 'move', traced: 'Old Trace', pts: [[3, 4], [3, 3], [3, 2]] },
      { op: 'rename', traced: 'Old Trace', name: 'New Trace' },
      { op: 'add_run', name: 'Glade X', pts: [[0, 1], [0, 0]], glade: true },
      { op: 'add_lift', name: 'Quad', kind: 'chair_lift', pts: [[0, 0], [0.5, 0.5], [1, 1]] },
      { op: 'link', from: 'trail:Glade X (bottom)', to: 'Quad (base)' },
      { op: 'link', from: 'Quad (top)', to: 'trail:New Trace', hike: true },
    ]);
    expect(skipped).toEqual([]);
    expect(cfg.extra_trails[0]).toMatchObject({ name: 'New Trace', pts: [[3, 4], [3, 3], [3, 2]] });
    expect(cfg.extra_trails[1]).toMatchObject({ name: 'Glade X', glade: true });
    expect(cfg.extra_lifts[0].pts).toEqual([[0, 0], [1, 1]]);       // a lift is its two stations
    expect(cfg.links).toEqual([['trail:Glade X (bottom)', 'Quad (base)'], ['Quad (top)', 'trail:New Trace', 'hike']]);
    const gone = applyEdits(cfg, [{ op: 'unlink', from: 'Quad (top)', to: 'trail:New Trace' }, { op: 'delete', traced: 'Quad', lift: true }]).cfg;
    expect(gone.links).toBeUndefined();                              // the join to the deleted lift went with it (#219)
    expect(gone.extra_lifts).toBeUndefined();
  });

  it('refuses what it cannot do, and says why', () => {
    const { applied, skipped } = applyEdits(base, [
      { op: 'rating', name: 'A', d: 7 }, { op: 'hide', osm: 'abc' }, { op: 'move', osm: 1, pts: [[0, 0], [1, 1]] },
      { op: 'delete', traced: 'Nope' }, { op: 'add_lift', name: 'L', kind: 'rocket', pts: [[0, 0], [1, 1]] },
      { op: 'link', from: 'somewhere', to: 'trail:A' }, { op: 'unlink', from: 'trail:A (bottom)', to: 'trail:B' }, { op: 'teleport' },
      { op: 'add_run', name: 'Old Trace', pts: [[0, 0], [1, 1]] },
    ]);
    expect(applied).toEqual([]);
    expect(skipped.length).toBe(9);
    for (const s of skipped) expect(s.why).toBeTruthy();
  });

  it('a rename carries the rating and the joins over; a delete drops the joins that name it (#219)', () => {
    const cfg0 = { id: 'x', extra_trails: [{ name: 'Old Trace', pts: [[1, 2], [1, 1]] }], extra_lifts: [{ name: 'Tow', kind: 'rope_tow', pts: [[0, 0], [0, 1]] }] };
    const { cfg, skipped } = applyEdits(cfg0, [
      { op: 'rating', name: 'Old Trace', d: 2 },
      { op: 'rating', name: 'Upper Ridge', d: 3 },
      { op: 'link', from: 'Tow (top)', to: 'trail:Old Trace' },
      { op: 'link', from: 'trail:Old Trace (bottom)', to: 'Tow (base)' },
      { op: 'link', from: 'trail:Upper Ridge (bottom)', to: 'trail:Old Trace' },
      { op: 'rename', traced: 'Old Trace', name: 'New Trace' },
      { op: 'rename', osm: 55, from: 'Upper Ridge', last: true, name: 'Ridge' },
      { op: 'rename', traced: 'Tow', lift: true, name: 'Kids Tow' },
    ]);
    expect(skipped).toEqual([]);
    expect(cfg.studio_ratings).toEqual({ 'New Trace': { d: 2 }, Ridge: { d: 3 } });
    expect(cfg.links).toEqual([['Kids Tow (top)', 'trail:New Trace'], ['trail:New Trace (bottom)', 'Kids Tow (base)'], ['trail:Ridge (bottom)', 'trail:New Trace']]);
    // one piece of a run renamed while other pieces keep the old name: the rating is copied, the joins stay
    const piece = applyEdits(cfg, [{ op: 'rename', osm: 56, from: 'Ridge', last: false, name: 'Ridge Spur' }]).cfg;
    expect(piece.studio_ratings).toMatchObject({ Ridge: { d: 3 }, 'Ridge Spur': { d: 3 } });
    expect(piece.links).toEqual(cfg.links);
    const gone = applyEdits(cfg, [{ op: 'delete', traced: 'New Trace' }]).cfg;
    expect(gone.links).toBeUndefined();
  });

  it('a run drawn in this session can be rated and renamed before Save (#219)', () => {
    const { cfg, skipped } = applyEdits({ id: 'x' }, [
      { op: 'add_run', name: 'Brand New', pts: [[0, 1], [0, 0]] },
      { op: 'rating', name: 'Brand New', d: 1 },
      { op: 'rename', traced: 'Brand New', name: 'Brand Newer' },
      { op: 'move', traced: 'Brand Newer', pts: [[0, 2], [0, 1], [0, 0]] },
    ]);
    expect(skipped).toEqual([]);
    expect(cfg.extra_trails).toMatchObject([{ name: 'Brand Newer', pts: [[0, 2], [0, 1], [0, 0]] }]);
    expect(cfg.studio_ratings).toEqual({ 'Brand Newer': { d: 1 } });
  });

  it('refuses a name another run or lift already has, and two hand-drawn lines with one name (#219)', () => {
    const R = { trails: [{ name: 'Nosedive', osm: 1 }, { name: 'Drawn', osm: 9e9 + 1, traced: true }], lifts: [{ name: 'Quad', osm: 3 }] };
    const names = namesFromResort(R);
    expect(nameClash(names, 'Nosedive', 'run')).toMatch(/already a run/);
    expect(nameClash(names, 'Nosedive', 'osm-run')).toBeNull();                 // pieces of one run share its name
    expect(nameClash(names, 'Drawn', 'osm-run')).toMatch(/hand-drawn/);
    expect(nameClash(names, 'Quad', 'osm-run')).toMatch(/already a lift/);
    expect(nameClash(names, 'Nosedive', 'lift')).toMatch(/already a run/);
    const cfg0 = { id: 'x', extra_trails: [{ name: 'Drawn', pts: [[1, 2], [1, 1]] }] };
    const { applied, skipped } = applyEdits(cfg0, [
      { op: 'add_run', name: 'Nosedive', pts: [[0, 1], [0, 0]] },
      { op: 'add_lift', name: 'Nosedive', kind: 'chair_lift', pts: [[0, 0], [1, 1]] },
      { op: 'rename', traced: 'Drawn', name: 'Quad' },
      { op: 'rename', osm: 7, name: 'Drawn' },
      { op: 'link', from: 'Gone Lift (top)', to: 'trail:Nosedive' },
      { op: 'rename', osm: 8, from: 'Upper Nosedive', name: 'Nosedive' },     // allowed
      { op: 'add_run', name: 'Fresh', pts: [[0, 1], [0, 0]] },
      { op: 'add_run', name: 'Fresh', pts: [[0, 1], [0, 0]] },                // the second one is refused
    ], { names });
    expect(applied.map((e) => e.name || e.from)).toEqual(['Nosedive', 'Fresh']);
    expect(skipped.length).toBe(6);
    const twice = { id: 'x', extra_trails: [{ name: 'Twin', pts: [[1, 2], [1, 1]] }, { name: 'Twin', pts: [[2, 2], [2, 1]] }] };
    expect(applyEdits(twice, [{ op: 'delete', traced: 'Twin' }]).skipped[0].why).toMatch(/two hand-drawn runs/);
  });

  it('a join end must be a run, a run bottom or a lift station (#219)', () => {
    expect(isFrom('trail:A (bottom)') && isFrom('trail:A') && isFrom('Quad (top)')).toBe(true);
    expect(isTo('trail:B') && isTo('Quad (base)')).toBe(true);
    for (const bad of ['trail:', 'trail: A', 'trail:A (top)', 'Quad(top)', ' (top)', 'somewhere']) expect(isFrom(bad) || isTo(bad)).toBe(false);
    expect(isTo('trail:A (bottom)')).toBe(false);
    expect(applyEdits({}, [{ op: 'link', from: 'Quad (top)', to: 'Quad (base)', hike: true }]).skipped.length).toBe(1);   // a walk goes to a run
  });

  it('describes every edit in plain words', () => {
    expect(describeEdit({ op: 'rating', name: 'Nosedive', d: 1, bb: true })).toBe('Nosedive: rated blue-black');
    expect(describeEdit({ op: 'rating', name: 'P', c: 2 })).toBe('P: rated red');
    expect(describeEdit({ op: 'link', from: 'a', to: 'b', hike: true })).toBe('join a → b (walk)');
  });
});

describe('Map Studio server', () => {
  it('answers nothing to anyone but an owner', async () => {
    const env = { MAPS: bucket() };
    for (const p of ['/api/studio/me', `/api/studio/${ID}/state`, `/api/studio/${ID}/publish`]) {
      expect((await call(env, p, { owner: null, method: p.endsWith('publish') ? 'POST' : 'GET' })).status).toBe(404);
    }
    expect(await (await call(env, '/api/studio/me')).json()).toEqual({ owner: true, email: 'owner@example.com' });
    expect((await call(env, '/api/studio/BAD_ID/state')).status).toBe(404);
  });

  it('keeps a draft, and Save stores the edits and starts the rebuild', async () => {
    const env = { MAPS: bucket(), STUDIO_GITHUB_TOKEN: 't' };
    const gh = fakeGithub();
    const edits = [{ op: 'rating', name: 'A', d: 2 }];
    expect((await call(env, `/api/studio/${ID}/draft`, { method: 'PUT', body: JSON.stringify({ edits }) })).status).toBe(200);
    expect((await (await call(env, `/api/studio/${ID}/state`)).json()).draft.edits).toEqual(edits);
    const r = await call(env, `/api/studio/${ID}/save`, { method: 'POST', body: JSON.stringify({ edits, note: 'hi' }), fetchImpl: gh.fetchImpl });
    expect(r.status).toBe(200);
    const key = `studio/edits/${ID}/20261129T120000Z.json`;
    expect(JSON.parse(env.MAPS.text(key))).toMatchObject({ edits, note: 'hi', by: 'owner@example.com' });
    expect(gh.calls[0].url).toMatch(/actions\/workflows\/studio\.yml\/dispatches$/);
    expect(gh.calls[0].body).toEqual({ ref: 'main', inputs: { id: ID, mode: 'build', edits: key } });
    expect(await getStatus(env, ID, Date.UTC(2026, 10, 29, 12))).toMatchObject({ state: 'queued', count: 1, note: 'hi', by: 'owner@example.com' });   // shown in the Publish question
    expect(env.MAPS.text(`studio/drafts/${ID}.json`)).toBeNull();
    // one rebuild at a time per mountain
    expect((await call(env, `/api/studio/${ID}/save`, { method: 'POST', body: JSON.stringify({ edits }), fetchImpl: gh.fetchImpl })).status).toBe(409);
    // a rebuild that went quiet for hours counts as failed, so Save works again
    expect((await getStatus(env, ID, Date.UTC(2026, 10, 29, 15))).state).toBe('failed');
  });

  it('a check run keeps a preview that is waiting to be published', async () => {
    const env = { MAPS: bucket({ [`studio/status/${ID}.json`]: JSON.stringify({ state: 'ready', updated: Date.UTC(2026, 10, 29, 11) }) }), STUDIO_GITHUB_TOKEN: 't' };
    const r = await (await call(env, `/api/studio/${ID}/check`, { method: 'POST', fetchImpl: fakeGithub().fetchImpl })).json();
    expect(r.status).toMatchObject({ state: 'queued', mode: 'check', prior: 'ready' });
  });

  it('Publish refuses a map whose climbing joins are not decided, and changes nothing', async () => {
    const now = Date.UTC(2026, 10, 29, 12), prev = `preview/data/${ID}/resort.json`, gh = fakeGithub();
    const env = { STUDIO_GITHUB_TOKEN: 't', MAPS: bucket({ [`data/${ID}/resort.json`]: '{"v":1}', [prev]: '{"v":2,"climbing":[{"a":1},{"a":2}]}',
      [`studio/status/${ID}.json`]: JSON.stringify({ state: 'ready', pr: { number: 7 }, updated: now }) }) };
    expect((await publish(env, ID, { now, fetchImpl: gh.fetchImpl })).error).toMatch(/uphill .*\(2\): ask Claude/);
    expect([env.MAPS.text(`data/${ID}/resort.json`), gh.calls.length, (await getStatus(env, ID, now)).state]).toEqual(['{"v":1}', 0, 'ready']);
    await env.MAPS.put(prev, '{"v":2}');
    expect((await publish(env, ID, { now, fetchImpl: gh.fetchImpl })).ok).toBe(true);
  });

  it('Publish backs up the live map, copies the preview into place with correctly named grids, and merges the record', async () => {
    const live = `data/${ID}/`, prev = `preview/data/${ID}/`;
    const oldBin = 'old heights', newBin = 'new heights';
    const env = {
      STUDIO_GITHUB_TOKEN: 't',
      MAPS: bucket({
        [`${live}resort.json`]: '{"v":1}', [`${live}terrain.bin`]: oldBin, [`${live}terrain.${md5(oldBin).slice(0, 12)}.z16`]: 'old z',
        [`${prev}resort.json`]: '{"v":2}', [`${prev}terrain.bin`]: newBin, [`${prev}terrain.z16`]: 'new z', [`${prev}graph.json`]: '{}',
        [`studio/status/${ID}.json`]: JSON.stringify({ state: 'ready', pr: { number: 7 }, updated: Date.UTC(2026, 10, 29, 11) }),
      }),
    };
    expect((await publish(env, 'jay-peak', { now: Date.UTC(2026, 10, 29, 12) })).error).toBeTruthy();   // not in R2
    const gh = fakeGithub();
    const r = await publish(env, ID, { now: Date.UTC(2026, 10, 29, 12), fetchImpl: gh.fetchImpl, by: 'o' });
    expect(r.ok).toBe(true);
    const M = env.MAPS;
    expect(M.text(`${live}resort.json`)).toBe('{"v":2}');
    expect(M.text(`${live}terrain.bin`)).toBe(newBin);
    expect(M.text(`${live}terrain.${md5(newBin).slice(0, 12)}.z16`)).toBe('new z');               // named after the new .bin
    expect(M.text(`${live}terrain.${md5(oldBin).slice(0, 12)}.z16`)).toBeNull();                  // the old grid can never be served again
    expect(M.text(`${live}terrain.z16`)).toBeNull();
    const bk = `studio/backup/${ID}/20261129T120000Z/`;
    expect(M.text(`${bk}resort.json`)).toBe('{"v":1}');
    expect(M.text(`${bk}terrain.${md5(oldBin).slice(0, 12)}.z16`)).toBe('old z');
    expect(gh.calls[0]).toMatchObject({ url: expect.stringMatching(/\/pulls\/7\/merge$/), method: 'PUT' });
    expect(r.status).toMatchObject({ state: 'published', merge: 'merged', backup: '20261129T120000Z' });
    expect((await publish(env, ID, { now: Date.UTC(2026, 10, 29, 12, 5) })).error).toMatch(/already published/);

    // Undo puts the backup back (and backs up what it replaces)
    const u = await undo(env, ID, '20261129T120000Z', { now: Date.UTC(2026, 10, 29, 13) });
    expect(u.ok).toBe(true);
    expect(M.text(`${live}resort.json`)).toBe('{"v":1}');
    expect(M.text(`${live}terrain.bin`)).toBe(oldBin);
    expect(M.text(`${live}terrain.${md5(oldBin).slice(0, 12)}.z16`)).toBe('old z');
    expect(M.text(`${live}terrain.${md5(newBin).slice(0, 12)}.z16`)).toBeNull();
    expect(M.text(`studio/backup/${ID}/20261129T130000Z/resort.json`)).toBe('{"v":2}');
    expect((await undo(env, ID, '20990101T000000Z')).error).toBeTruthy();
    expect((await undo(env, ID, '../../data')).error).toBeTruthy();
  });

  it('keeps trail maps for owners only, within the size limit', async () => {
    const env = { MAPS: bucket() };
    expect((await call(env, `/api/studio/${ID}/trailmap/map.png`, { method: 'PUT', body: 'png bytes' })).status).toBe(200);
    expect((await call(env, `/api/studio/${ID}/trailmap/map.png`)).headers.get('content-type')).toBe('image/png');
    expect((await call(env, `/api/studio/${ID}/trailmap/map.png`, { owner: null })).status).toBe(404);
    expect((await call(env, `/api/studio/${ID}/trailmap/..%2Fx.exe`, { method: 'PUT', body: 'x' })).status).toBe(400);
  });
});

describe('Map Studio draft (#210)', () => {
  afterEach(() => vi.useRealTimers());
  /** A pretend server: each PUT waits until the test lets it answer. */
  function server() {
    const sent = [], open = [];
    const put = (id, edits) => new Promise((ok, no) => { sent.push({ id, edits }); open.push({ ok, no }); });
    return { sent, open, put };
  }
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it('keeps the mountain and edits from when the change was made, even if the page moves on', async () => {
    vi.useFakeTimers();
    const srv = server();
    const d = createDraftSaver({ put: srv.put });
    const edits = [{ op: 'rating', name: 'A', d: 2 }];
    d.soon('stowe', edits);
    edits.length = 0;                                   // the page replaces its list with the next mountain's
    await vi.advanceTimersByTimeAsync(1300);
    expect(srv.sent).toEqual([{ id: 'stowe', edits: [{ op: 'rating', name: 'A', d: 2 }] }]);
  });

  it('flush sends at once and waits; a failed send keeps the mountain unsaved until a later one works', async () => {
    const srv = server();
    const errors = [];
    const d = createDraftSaver({ put: srv.put, onError: (e) => errors.push(e) });
    d.soon('stowe', [{ op: 'x' }]);
    expect(d.unsaved('stowe')).toBe(true);
    expect(d.pending()).toEqual({ id: 'stowe', edits: [{ op: 'x' }] });
    const f = d.flush();
    await tick();
    expect(srv.sent.length).toBe(1);                    // sent without waiting for the timer
    expect(d.unsaved('stowe')).toBe(true);              // still under way
    srv.open[0].no(new Error('offline'));
    expect(await f).toBe(false);
    expect(errors.length).toBe(1);
    expect(d.unsaved('stowe')).toBe(true);
    expect(d.unsaved('vail')).toBe(false);
    d.soon('stowe', [{ op: 'x' }, { op: 'y' }]);
    const g = d.flush();
    await tick();
    srv.open[1].ok();
    expect(await g).toBe(true);
    expect(d.unsaved('stowe')).toBe(false);
  });

  it('forget drops a failed mountain the owner chose to leave', async () => {
    const d = createDraftSaver({ put: async () => { throw new Error('no'); } });
    d.soon('stowe', [{ op: 'x' }]);
    expect(await d.flush()).toBe(false);
    d.forget('stowe');
    expect(d.unsaved('stowe')).toBe(false);
    expect(await d.flush()).toBe(true);
  });

  it('sends go in order, and waitFor holds later sends until a Save has answered', async () => {
    const srv = server();
    const d = createDraftSaver({ put: srv.put });
    let answer;
    const save = new Promise((r) => { answer = r; });
    d.waitFor(save);
    d.soon('stowe', [{ op: 'late' }]);
    const f = d.flush();
    await tick();
    expect(srv.sent).toEqual([]);                       // not before the save
    answer();
    await tick(); await tick();
    expect(srv.sent).toEqual([{ id: 'stowe', edits: [{ op: 'late' }] }]);
    srv.open[0].ok();
    expect(await f).toBe(true);
  });

  it('cancel forgets a send that has not started', async () => {
    vi.useFakeTimers();
    const srv = server();
    const d = createDraftSaver({ put: srv.put });
    d.soon('stowe', [{ op: 'x' }]);
    d.cancel();
    await vi.advanceTimersByTimeAsync(5000);
    expect(srv.sent).toEqual([]);
    expect(d.pending()).toBeNull();
  });
});
