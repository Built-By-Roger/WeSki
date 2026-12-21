// Move resort map files between this folder and the Cloudflare R2 bucket the live app serves them from.
//
//   node tools/maps_r2.mjs push <id> [<id> ...]   upload public/data/<id> to R2, list the id in public/data/r2.json,
//                                                 and stop tracking the folder in git (it stays on disk, ignored)
//   node tools/maps_r2.mjs push --all             every resort folder on disk except the ones kept in git (KEEP)
//   node tools/maps_r2.mjs pull <id> [<id> ...]   download an R2 resort into public/data/<id> (to rebuild or test it),
//                                                 with its compact .z16 grids when R2 has ones made from the same .bin
//   node tools/maps_r2.mjs pull --all             every resort listed in r2.json that is not on disk, or whose files in R2
//                                                 changed since it was downloaded (one bucket listing finds those)
//   node tools/maps_r2.mjs drop                   delete the local copies of R2 resorts, and of resorts no longer in r2.json (before the app build in CI)
//   node tools/maps_r2.mjs status                 which resorts are in R2 and which are on disk
//
// The upload is the same split the app build makes: the routing graph goes into graph.json (served only with a
// pass), the rest of resort.json stays public. Files whose content is already in R2 are not sent again (saves the
// free allowance of writes). Uses Cloudflare's REST API with curl: in a cloud session the token is a network secret
// the proxy adds; in GitHub Actions it comes from CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID.
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import { packResort, isPackedCopy } from './heights_pack.mjs';
import { splitGraph, joinGraph } from './graph_split.mjs';
import { pullReason, shouldPull, savedState, staleFolders, groupById } from './r2_fresh.mjs';

const run = promisify(execFile);
const DATA = 'public/data';
const LIST = join(DATA, 'r2.json');
const KEEP = ['jay-peak']; // the unit tests load it: stays in git
const FILES = ['resort.json', 'graph.json', 'terrain.bin', 'surround.bin'];
const OPTIONAL = ['canopy.z8', 'landcover.z8']; // real tree cover (tools/build_canopy.py): uploaded when the folder has one, fetched when R2 has one
const PACKED = ['terrain.z16', 'surround.z16']; // made from the .bin files on push (src/heights.js)
const STATE = 'r2.etags.json';
const md5 = (buf) => createHash('md5').update(buf).digest('hex');
// stored as terrain.<first 12 of the .bin's md5>.z16, so the Worker serves one only for the .bin it was made from
const packedKey = (id, f, bin) => `data/${id}/${f.replace(/\.z16$/, `.${md5(readFileSync(bin)).slice(0, 12)}.z16`)}`;
const TYPE = (f) => (f.endsWith('.json') ? 'application/json' : 'application/octet-stream');
const cfg = JSON.parse(readFileSync(LIST, 'utf8'));
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
// looked up only when the API is used (drop and status work offline)
let api;
const API = () => (api ||= `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID ||
  JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id
}/r2/buckets/${cfg.bucket}/objects`);

// Cloudflare's API limits how many requests one token may make in five minutes (shared by every CI run using it):
// over it, it answers 429 or error code 971 ("please wait"). Those are retried with much longer waits.
const RATE_LIMITED = /"code":\s*971|\b429\b|rate.?limit/i;

// A request that stops answering is given up and tried again, instead of hanging the whole pull (#627): no connection
// in 30 s, under 1 KB/s for a full minute, or 10 minutes in all (the largest map file takes seconds).
const STALL = ['--connect-timeout', '30', '--speed-limit', '1024', '--speed-time', '60', '--max-time', '600'];

async function curl(args, tries = 4) {
  for (let k = 1; ; k++) {
    try {
      return (await run('curl', ['-s', '--fail-with-body', ...STALL, ...AUTH, ...args], { maxBuffer: 1 << 26 })).stdout;
    } catch (e) {
      // a download (-o file) writes Cloudflare's error answer into that file, not to stdout: read it from there too
      const out = args.indexOf('-o');
      let saved = '';
      if (out >= 0) try { saved = readFileSync(args[out + 1], 'utf8').slice(0, 2000); } catch { /* no file */ }
      // a 429 can come with an empty body: curl then only says exit code 22 (HTTP error) with nothing written
      const limited = RATE_LIMITED.test(`${e.stdout || ''} ${e.message || ''} ${saved}`) || (e.code === 22 && !e.stdout && !saved.trim());
      if (k >= (limited ? Math.max(tries, 10) : tries)) throw new Error(`curl ${args.at(-1)}: ${e.stdout || saved || e.message}`.slice(0, 400), { cause: e });
      // rate limit: 20 s, 40 s, 60 s ... about 15 minutes in all (with jitter, so parallel downloads do not all retry together)
      await new Promise((r) => setTimeout(r, limited ? 20000 * k + Math.random() * 10000 : 3000 * k));
    }
  }
}

/** Run jobs a few at a time. */
async function pool(jobs, n = 6) {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const k = i++; out[k] = await jobs[k](); } }));
  return out;
}

async function list(prefix) {
  const out = {};
  let cursor = '';
  do {
    const j = JSON.parse(await curl([`${API()}?prefix=${encodeURIComponent(prefix)}&per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`]));
    for (const o of j.result || []) out[o.key] = o.etag;
    cursor = j.result_info?.is_truncated ? j.result_info.cursor : '';
  } while (cursor);
  return out;
}
const etags = (id) => list(`data/${id}/`);
const localSums = (dir) => Object.fromEntries([...FILES, ...OPTIONAL, ...PACKED].filter((f) => existsSync(join(dir, f))).map((f) => [f, md5(readFileSync(join(dir, f)))]));
const readState = (id) => { try { return JSON.parse(readFileSync(join(DATA, id, STATE), 'utf8')); } catch { return null; } };

async function push(id) {
  const dir = join(DATA, id);
  if (!existsSync(join(dir, 'resort.json'))) throw new Error(`${dir}/resort.json not found`);
  const tmp = join(tmpdir(), `r2-${id}`);
  mkdirSync(tmp, { recursive: true });
  // stamped split (tools/graph_split.mjs): the app checks the two files come from the same build
  const { resort: R, graph } = splitGraph(JSON.parse(readFileSync(join(dir, 'resort.json'), 'utf8')));
  writeFileSync(join(tmp, 'graph.json'), JSON.stringify(graph || {}));
  writeFileSync(join(tmp, 'resort.json'), JSON.stringify(R));
  for (const [name, buf] of Object.entries(packResort(dir, R))) writeFileSync(join(tmp, name), buf);
  const have = await etags(id);
  let sent = 0;
  await pool([...FILES, ...OPTIONAL, ...PACKED].map((f) => async () => {
    const src = f === 'resort.json' || f === 'graph.json' || PACKED.includes(f) ? join(tmp, f) : join(dir, f);
    if (!existsSync(src)) return;
    const key = PACKED.includes(f) ? packedKey(id, f, join(dir, f.replace('.z16', '.bin'))) : `data/${id}/${f}`;
    if (have[key] !== md5(readFileSync(src))) {
      const res = JSON.parse(await curl(['-X', 'PUT', '-H', `Content-Type: ${TYPE(f)}`, '--data-binary', `@${src}`, `${API()}/${key}`]));
      if (!res.success) throw new Error(`${key}: ${JSON.stringify(res.errors)}`);
      sent++;
    }
    if (!PACKED.includes(f)) return;
    for (const k of Object.keys(have).filter((k) => k !== key && isPackedCopy(k, id, f))) await curl(['-X', 'DELETE', `${API()}/${k}`]);
  }), 4);
  rmSync(tmp, { recursive: true, force: true });
  if (!cfg.ids.includes(id)) cfg.ids.push(id), cfg.ids.sort();
  // the folder stays on disk for builds and tests, but leaves git: R2 holds the copy the app serves
  const ignore = readFileSync('.gitignore', 'utf8');
  if (!ignore.includes(`${dir}/\n`)) appendFileSync('.gitignore', `${dir}/\n`);
  try { execFileSync('git', ['rm', '-r', '-q', '--cached', dir], { stdio: 'ignore' }); } catch { /* not tracked */ }
  console.log(`${id}: ${sent ? `${sent} files uploaded` : 'already up to date'} in ${cfg.bucket}`);
}

async function pull(id, known) {
  const dir = join(DATA, id);
  const tmp = join(tmpdir(), `r2-pull-${id}`);
  mkdirSync(tmp, { recursive: true });
  const have = known || await etags(id);
  await pool(FILES.map((f) => () => curl(['-o', join(tmp, f), `${API()}/data/${id}/${f}`])), 4);
  for (const f of OPTIONAL) if (`data/${id}/${f}` in have) await curl(['-o', join(tmp, f), `${API()}/data/${id}/${f}`]);
  // put the graph back into resort.json, as the build tools write it
  const R = joinGraph(JSON.parse(readFileSync(join(tmp, 'resort.json'), 'utf8')), JSON.parse(readFileSync(join(tmp, 'graph.json'), 'utf8')));
  writeFileSync(join(tmp, 'resort.json'), JSON.stringify(R));
  rmSync(join(tmp, 'graph.json'));
  for (const f of [...OPTIONAL, ...PACKED]) rmSync(join(dir, f), { force: true });
  mkdirSync(dir, { recursive: true });
  for (const f of [...FILES, ...OPTIONAL]) if (f !== 'graph.json' && existsSync(join(tmp, f))) renameSync(join(tmp, f), join(dir, f));
  const leftOut = [];
  for (const f of PACKED) {
    const bin = join(dir, f.replace('.z16', '.bin'));
    if (!existsSync(bin)) continue;
    const key = packedKey(id, f, bin);
    // the compact copy is optional (the app falls back to the .bin): a failed download only leaves it out
    if (key in have) await curl(['-o', join(dir, f), `${API()}/${key}`]).catch((e) => { rmSync(join(dir, f), { force: true }); leftOut.push(key); console.warn(`${id}: ${f} left out (${e.message.slice(0, 120)})`); });
  }
  rmSync(tmp, { recursive: true, force: true });
  // what R2 held and what landed on disk: pull --all downloads the resort again only when R2 has changed since
  // (a compact copy left out is not recorded, so the next pull --all tries it again)
  writeFileSync(join(dir, STATE), JSON.stringify(savedState(have, leftOut, localSums(dir))));
  console.log(`${id}: downloaded into ${dir}`);
}

const save = () => writeFileSync(LIST, JSON.stringify(cfg, null, 1) + '\n');
const [cmd, ...ids] = process.argv.slice(2);
const onDisk = (id) => existsSync(join(DATA, id, 'resort.json'));
// a folder of a resort no longer in r2.json would otherwise ship in the build; on a laptop only folders downloaded from R2
// and unchanged since go, and nothing goes when git cannot say which folders it keeps
const prune = () => {
  const folders = readdirSync(DATA, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const tracked = () => execFileSync('git', ['ls-files', DATA], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\n').map((f) => f.split('/')[2]).filter(Boolean);
  const untouched = (id) => { const s = readState(id); return !!s && pullReason(s, s.r2, localSums(join(DATA, id))) !== 'kept'; };
  const stale = staleFolders(folders, cfg.ids, KEEP, !!process.env.CI, untouched, tracked);
  for (const id of stale) rmSync(join(DATA, id), { recursive: true, force: true });
  if (stale.length) console.log(`${stale.length} folders of resorts no longer in r2.json removed: ${stale.join(', ')}`);
};
if (cmd === 'status') {
  for (const id of cfg.ids) console.log(`${id.padEnd(22)} R2${onDisk(id) ? ', also on disk' : ''}`);
  console.log(`${cfg.ids.length} resorts in R2 (bucket ${cfg.bucket})`);
} else if (cmd === 'push' && ids.length) {
  const all = ids[0] === '--all'
    ? JSON.parse(readFileSync(join(DATA, 'index.json'), 'utf8')).map((r) => r.id).filter((id) => !KEEP.includes(id) && onDisk(id))
    : ids;
  try { await pool(all.map((id) => () => push(id)), 3); } finally { save(); }
} else if (cmd === 'drop') {
  prune();
  for (const id of cfg.ids) rmSync(join(DATA, id), { recursive: true, force: true });
  console.log(`${cfg.ids.length} R2 resorts removed from ${DATA} (the app serves them from R2)`);
} else if (cmd === 'pull' && ids.length) {
  if (ids[0] === '--all') prune();
  const remote = ids[0] === '--all' ? groupById(await list('data/')) : {};
  const kept = [];
  const all = ids[0] !== '--all' ? ids : cfg.ids.filter((id) => {
    const why = pullReason(readState(id), remote[id] || {}, onDisk(id) ? localSums(join(DATA, id)) : null);
    if (why === 'kept' && !process.env.CI) kept.push(id);
    return shouldPull(why, process.env.CI);
  });
  if (kept.length) console.log(`${kept.length} kept as they are (built or changed on this machine, or downloaded before r2.etags.json existed; pull <id> replaces one): ${kept.join(', ')}`);
  if (ids[0] === '--all') console.log(`${cfg.ids.length - all.length - kept.length} already up to date, ${all.length} to download`);
  // one resort that fails (an API hiccup, a rate limit while several CI runs pull at once) no longer stops the others
  let failed = [];
  await pool(all.map((id) => () => pull(id, remote[id]).catch((e) => { failed.push(id); console.error(`${id}: not downloaded (${e.message.slice(0, 200)})`); })), 4);
  // a second, slower pass for the ones that failed (usually the rate limit): wait a minute, then two at a time
  if (failed.length && ids[0] === '--all') {
    const again = failed;
    failed = [];
    console.log(`${again.length} resorts failed; trying them again in a minute`);
    await new Promise((r) => setTimeout(r, 60000));
    await pool(again.map((id) => () => pull(id, remote[id]).catch((e) => { failed.push(id); console.error(`${id}: not downloaded on the second try (${e.message.slice(0, 200)})`); })), 2);
  }
  // and a last pass, one at a time, for a mountain that hit a passing error twice
  if (failed.length && ids[0] === '--all') {
    const again = failed;
    failed = [];
    await new Promise((r) => setTimeout(r, 30000));
    await pool(again.map((id) => () => pull(id, remote[id]).catch((e) => { failed.push(id); console.error(`${id}: not downloaded on the last try (${e.message.slice(0, 200)})`); })), 1);
  }
  console.log(`${all.length - failed.length} resorts downloaded${failed.length ? `, ${failed.length} failed: ${failed.join(', ')}` : ''}`);
  if (failed.length) process.exitCode = 1;
} else {
  console.error('usage: node tools/maps_r2.mjs push <id...> | push --all | pull <id...> | pull --all | status');
  process.exit(1);
}
