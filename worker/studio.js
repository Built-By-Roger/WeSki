// Map Studio server side (docs/MAP_STUDIO.md, issue #179): owners open /studio, look at a mountain over aerial photos
// and terrain, edit it, and Save. Everything here answers only an owner account (the COMP_EMAILS secret); anyone else
// gets 404, as if nothing were here.
//
// Where things live (all in the MAPS bucket, next to the maps):
//   studio/drafts/<id>.json            unsaved edits, so a half-done session is never lost (and the other owner sees it)
//   studio/edits/<id>/<stamp>.json     the edits of each Save, read by the "Map Studio" workflow
//   studio/status/<id>.json            what the workflow is doing / did: written by the workflow and by Publish
//   studio/backup/<id>/<stamp>/<file>  the live map as it was before each Publish or Undo (Undo puts one back)
//   studio/trailmaps/<id>/<file>       the resort's trail map, uploaded by an owner (resort's copyright: never served
//                                      to anyone but an owner)
//   preview/data/<id>/<file>           the rebuilt map (tools/preview/maps.mjs), shown by the preview site
//   data/<id>/<file>                   the live map (tools/maps_r2.mjs push): what every phone downloads
//
// Save starts the workflow through GitHub's API with the STUDIO_GITHUB_TOKEN secret (a fine-grained token for this
// repository: Actions read and write). Publish copies the preview map to the live map here in the Worker, then asks
// GitHub to merge the workflow's record pull request (Contents and Pull requests read and write).
import r2 from '../public/data/r2.json';

export const STUDIO_REPO = 'Built-By-Roger/WeSki';
export const WORKFLOW = 'studio.yml';
const ID_RE = /^[a-z0-9-]{2,60}$/;
const FILE_RE = /^[a-z0-9]+(\.[a-f0-9]{12})?\.(json|bin|z16|z8)$/;
const IMG_RE = /^[a-z0-9-]{1,40}\.(jpg|jpeg|png|webp|pdf)$/;
const IMG_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' };
const BUSY = ['queued', 'running'];
const BUSY_MS = 90 * 60e3;                       // a run that has said nothing for this long is taken as lost
const MAX_EDITS = 2_000_000;                     // bytes of one Save (a few hundred redrawn lines)
const MAX_IMG = 15 * 1024 * 1024;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const notFound = () => new Response('Not found', { status: 404 });
const stampOf = (now) => new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

async function readObj(env, key) {
  const o = await env.MAPS.get(key);
  if (!o) return null;
  try { return JSON.parse(await o.text()); } catch { return null; }
}
const writeObj = (env, key, v) => env.MAPS.put(key, JSON.stringify(v), { httpMetadata: { contentType: 'application/json' } });

async function listAll(env, prefix) {
  const out = [];
  let cursor;
  do {
    const r = await env.MAPS.list({ prefix, cursor, limit: 1000 });
    out.push(...r.objects);
    cursor = r.truncated ? r.cursor : undefined;
  } while (cursor);
  return out;
}

/** The status of a mountain, with a run that went quiet too long marked as lost (so Save works again). */
export async function getStatus(env, id, now = Date.now()) {
  const s = await readObj(env, `studio/status/${id}.json`);
  if (s && BUSY.includes(s.state) && now - (s.updated || s.at || 0) > BUSY_MS) return { ...s, state: 'failed', why: 'the rebuild stopped answering' };
  return s || { state: 'none' };
}

async function github(env, path, init = {}, fetchImpl = fetch) {
  if (!env.STUDIO_GITHUB_TOKEN) return { ok: false, status: 0, data: { message: 'STUDIO_GITHUB_TOKEN is not set in Cloudflare' } };
  const res = await fetchImpl(`https://api.github.com/repos/${env.STUDIO_REPO || STUDIO_REPO}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${env.STUDIO_GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'weski-build',
      'x-github-api-version': '2022-11-28', ...(init.body ? { 'content-type': 'application/json' } : {}) },
  });
  let data = null;
  try { data = await res.json(); } catch { /* 204 */ }
  return { ok: res.ok, status: res.status, data };
}

/** Start the workflow for one mountain: mode "build" (apply edits, rebuild, preview) or "check" (checks only). */
async function dispatch(env, id, mode, editsKey, fetchImpl) {
  return github(env, `/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { id, mode, edits: editsKey || '' } }),
  }, fetchImpl);
}

/** Copy every file under one prefix to the live map folder. Height grids packed as .z16 are named after the md5 of the
 *  .bin they were made from (worker/maps.js), so they are renamed to the copied .bin's etag. Returns the keys written. */
async function copyInto(env, id, from, files) {
  const live = `data/${id}/`, written = new Set(), etags = {};
  const order = [...files].sort((a, b) => Number(a.name.endsWith('.z16')) - Number(b.name.endsWith('.z16')));
  for (const f of order) {
    const src = await env.MAPS.get(from + f.key);
    if (!src) continue;
    let name = f.name;
    if (name.endsWith('.z16')) {
      const base = name.split('.')[0];                         // terrain or surround
      const tag = etags[`${base}.bin`] || (await env.MAPS.head(`${live}${base}.bin`))?.etag;
      if (!tag) continue;
      name = `${base}.${tag.slice(0, 12)}.z16`;
    }
    const put = await env.MAPS.put(live + name, await src.arrayBuffer(), { httpMetadata: { contentType: src.httpMetadata?.contentType || 'application/octet-stream' } });
    if (name.endsWith('.bin')) etags[name] = put.etag;
    written.add(live + name);
  }
  // compact grids made from an earlier .bin can never be served again (worker/maps.js), so they go
  for (const o of await listAll(env, live)) if (o.key.endsWith('.z16') && !written.has(o.key)) await env.MAPS.delete(o.key);
  return [...written];
}

async function backupLive(env, id, stamp) {
  const files = await listAll(env, `data/${id}/`);
  for (const o of files) {
    const src = await env.MAPS.get(o.key);
    if (src) await env.MAPS.put(`studio/backup/${id}/${stamp}/${o.key.slice(`data/${id}/`.length)}`, await src.arrayBuffer(), { httpMetadata: src.httpMetadata });
  }
  return files.length;
}

/** Publish: the preview map becomes the live map, after the live one is kept as a backup. */
export async function publish(env, id, { now = Date.now(), fetchImpl = fetch, by = 'owner' } = {}) {
  const st = await getStatus(env, id, now);
  if (st.state !== 'ready') return { error: st.state === 'published' ? 'already published' : 'nothing ready to publish: Save first and wait for the rebuild' };
  if (!r2.ids.includes(id)) return { error: 'this mountain is kept in git, not R2: it goes live with the first release after its record pull request is merged' };
  const prev = (await listAll(env, `preview/data/${id}/`)).map((o) => ({ key: o.key.slice('preview/data/'.length + id.length + 1), name: o.key.split('/').pop() }));
  if (!prev.some((f) => f.name === 'resort.json')) return { error: 'the rebuilt map is not on the preview' };
  // marked by tools/reheight.py; the preview upload takes the mark off once every join has a decision (tools/climbing_joins.mjs)
  const climbing = (await readObj(env, `preview/data/${id}/resort.json`))?.climbing?.length;
  if (climbing) return { error: `links between runs that go uphill on the new heights still need your decision (${climbing}): ask Claude to list them, say which to keep, and publish once the map is on the preview again` };
  const stamp = stampOf(now);
  const kept = await backupLive(env, id, stamp);
  const written = await copyInto(env, id, `preview/data/${id}/`, prev);
  let merge = 'no record pull request';
  if (st.pr?.number) {
    const r = await github(env, `/pulls/${st.pr.number}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'merge' }) }, fetchImpl);
    merge = r.ok ? 'merged' : `left open (${r.data?.message || r.status}): merge it on GitHub`;
  }
  const next = { ...st, state: 'published', publishedAt: now, publishedBy: by, backup: stamp, backedUp: kept, files: written.length, merge, updated: now };
  await writeObj(env, `studio/status/${id}.json`, next);
  return { ok: true, status: next };
}

/** Undo: put a backup back as the live map (the map being replaced is backed up first, so Undo can be undone). */
export async function undo(env, id, stamp, { now = Date.now(), by = 'owner' } = {}) {
  if (!/^\d{8}T\d{6}Z$/.test(String(stamp))) return { error: 'which backup?' };
  const pre = `studio/backup/${id}/${stamp}/`;
  const files = (await listAll(env, pre)).map((o) => ({ key: o.key.slice(pre.length), name: o.key.slice(pre.length) }));
  if (!files.some((f) => f.name === 'resort.json')) return { error: 'that backup is not there' };
  const mine = stampOf(now);
  await backupLive(env, id, mine);
  // the backup's .z16 already carry the right md5 name: copy them as they are, .bin first
  const live = `data/${id}/`, written = new Set();
  for (const f of files) {
    const src = await env.MAPS.get(pre + f.key);
    if (!src) continue;
    await env.MAPS.put(live + f.name, await src.arrayBuffer(), { httpMetadata: src.httpMetadata });
    written.add(live + f.name);
  }
  for (const o of await listAll(env, live)) if (o.key.endsWith('.z16') && !written.has(o.key)) await env.MAPS.delete(o.key);
  const st = await getStatus(env, id, now);
  const next = { ...st, state: 'published', undoneTo: stamp, undoneAt: now, undoneBy: by, backup: mine, updated: now };
  await writeObj(env, `studio/status/${id}.json`, next);
  return { ok: true, status: next };
}

/** Everything the page shows about one mountain. */
async function overview(env, id, now) {
  const backups = new Map();
  for (const o of await listAll(env, `studio/backup/${id}/`)) {
    const s = o.key.split('/')[3];
    backups.set(s, (backups.get(s) || 0) + 1);
  }
  const trailmaps = (await listAll(env, `studio/trailmaps/${id}/`)).map((o) => ({ name: o.key.split('/').pop(), size: o.size }));
  const preview = !!(await env.MAPS.head(`preview/data/${id}/resort.json`));
  const status = await getStatus(env, id, now);
  // a rebuild that failed: its edits come back, so the owner can fix them and Save again
  const failedEdits = status.state === 'failed' && status.edits ? (await readObj(env, status.edits))?.edits || null : null;
  return {
    id, status, failedEdits, draft: await readObj(env, `studio/drafts/${id}.json`),
    backups: [...backups.keys()].sort().reverse().slice(0, 20), trailmaps, preview, inR2: r2.ids.includes(id),
  };
}

/** /api/studio/* for an owner; null when the path is not ours. `ownerEmail(session)` answers the email of an owner
 *  account, or null. */
export async function studioResponse(request, env, url, { ownerEmail, now = Date.now(), fetchImpl = fetch }) {
  const path = url.pathname;
  if (!path.startsWith('/api/studio/')) return null;
  const email = await ownerEmail();
  if (!email) return notFound();
  if (!env.MAPS) return json({ error: 'the map bucket is not bound' }, 503);
  const method = request.method;
  if (path === '/api/studio/me') return json({ owner: true, email });

  const m = path.match(/^\/api\/studio\/([^/]+)\/([a-z]+)(?:\/(.+))?$/);
  if (!m || !ID_RE.test(m[1])) return notFound();
  const [, id, what, rest] = m;

  if (what === 'state' && method === 'GET') return json(await overview(env, id, now));

  if (what === 'file' && method === 'GET') {
    // the preview copy of a map file (the live one is /data/<id>/<file>, public)
    if (!rest || !FILE_RE.test(rest)) return notFound();
    const o = await env.MAPS.get(`preview/data/${id}/${rest}`);
    if (!o) return notFound();
    return new Response(o.body, { headers: { 'content-type': rest.endsWith('.json') ? 'application/json' : 'application/octet-stream', 'cache-control': 'no-store' } });
  }

  if (what === 'draft') {
    if (method === 'PUT') {
      const raw = await request.text();
      if (raw.length > MAX_EDITS) return json({ error: 'too big' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ error: 'not json' }, 400); }
      if (!Array.isArray(body?.edits)) return json({ error: 'edits missing' }, 400);
      if (!body.edits.length) { await env.MAPS.delete(`studio/drafts/${id}.json`); return json({ ok: true }); }
      await writeObj(env, `studio/drafts/${id}.json`, { edits: body.edits, by: email, at: now });
      return json({ ok: true });
    }
    return notFound();
  }

  if ((what === 'save' || what === 'check') && method === 'POST') {
    const st = await getStatus(env, id, now);
    if (BUSY.includes(st.state)) return json({ error: 'a rebuild of this mountain is already running' }, 409);
    let key = '';
    let body = { edits: [] };
    if (what === 'save') {
      const raw = await request.text();
      if (raw.length > MAX_EDITS) return json({ error: 'too big' }, 413);
      try { body = JSON.parse(raw); } catch { return json({ error: 'not json' }, 400); }
      if (!Array.isArray(body?.edits) || !body.edits.length) return json({ error: 'no edits to save' }, 400);
      key = `studio/edits/${id}/${stampOf(now)}.json`;
      await writeObj(env, key, { id, edits: body.edits, note: String(body.note || '').slice(0, 500), by: email, at: now });
    }
    const r = await dispatch(env, id, what === 'save' ? 'build' : 'check', key, fetchImpl);
    if (!r.ok) return json({ error: `GitHub did not start the rebuild: ${r.data?.message || r.status}` }, 502);
    const next = what === 'save'
      ? { state: 'queued', mode: 'build', edits: key, count: body.edits.length, note: String(body.note || '').slice(0, 500), by: email, at: now, updated: now, pr: st.pr }
      : { ...st, state: 'queued', mode: 'check', prior: st.state, by: email, at: now, updated: now };
    await writeObj(env, `studio/status/${id}.json`, next);
    if (what === 'save') await env.MAPS.delete(`studio/drafts/${id}.json`);
    return json({ ok: true, status: next });
  }

  if (what === 'publish' && method === 'POST') {
    const r = await publish(env, id, { now, fetchImpl, by: email });
    return json(r, r.error ? 409 : 200);
  }

  if (what === 'undo' && method === 'POST') {
    let body;
    try { body = await request.json(); } catch { body = {}; }
    const r = await undo(env, id, body?.backup, { now, by: email });
    return json(r, r.error ? 409 : 200);
  }

  if (what === 'trailmap') {
    if (!rest) return notFound();
    if (!IMG_RE.test(rest)) return json({ error: 'name the file with letters, numbers and dashes (jpg, png, webp or pdf)' }, 400);
    const key = `studio/trailmaps/${id}/${rest}`;
    if (method === 'GET') {
      const o = await env.MAPS.get(key);
      if (!o) return notFound();
      return new Response(o.body, { headers: { 'content-type': IMG_TYPES[rest.split('.').pop()], 'cache-control': 'private, max-age=3600' } });
    }
    if (method === 'PUT') {
      const len = Number(request.headers.get('content-length') || 0);
      if (len > MAX_IMG) return json({ error: 'the file is over 15 MB: save it smaller' }, 413);
      const buf = await request.arrayBuffer();
      if (buf.byteLength > MAX_IMG) return json({ error: 'the file is over 15 MB: save it smaller' }, 413);
      await env.MAPS.put(key, buf, { httpMetadata: { contentType: IMG_TYPES[rest.split('.').pop()] } });
      return json({ ok: true });
    }
    if (method === 'DELETE') { await env.MAPS.delete(key); return json({ ok: true }); }
  }
  return notFound();
}
