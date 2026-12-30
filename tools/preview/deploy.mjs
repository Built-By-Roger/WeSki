// Put the current branch on the preview site, without touching the live app:
//
//   node tools/preview/deploy.mjs [<resort id> ...]
//   node tools/preview/deploy.mjs --main      (run by the Deploy workflow after every merge to main; with --prebuilt it
//                                              sends the app that --local built in the job "test-site-build")
//   node tools/preview/deploy.mjs --local     (only builds it, with no token or upload; then open it on this computer with
//                                              npx wrangler dev -c tools/preview/wrangler.jsonc)
//
// The preview always holds the newest main (#142), which is newer than the live app until the next release (#433), plus
// every feature still being tried there (open pull requests labelled test-site, #458): after every merge the Deploy
// workflow builds main with them merged in (tools/preview/features.sh, no deploy token), and puts it on the preview with
// main's own copy of this script and --main --prebuilt, which also clears every preview map copy older
// than the live map (maps still waiting for approval stay). A mountain that is merged but not released stays visible: the
// list of mountains is main's, and its map comes from the live map storage. A branch is only put on the preview once it
// contains the latest main (merge main into it first).
//
// 1. builds the app (npm run build:assets) and bundles it into the preview Worker (tools/preview/worker.js);
// 2. uploads the map files of the resorts named (as they are on disk in public/data/<id>, e.g. with a new
//    canopy.z8 or an enriched resort.json) to R2 under preview/data/<id>/: the live data/ files are not touched;
// 3. deploys the Worker `skiwithme-preview` and prints its address.
// Every other resort opens from the live map files. Photos, app icons and Forecast data go up with the Worker, as its
// static files (files already there are not sent again).
// Sign-in, groups and purchases run there with the preview's own stores and test keys (tools/preview/testsite.js,
// "Test site" in docs/DEVELOPMENT_PROCESS.md).
//
// Needs the Cloudflare token: in a cloud session the proxy adds it; elsewhere CLOUDFLARE_API_TOKEN (and optionally
// CLOUDFLARE_ACCOUNT_ID). To remove the preview: npx wrangler delete -c tools/preview/wrangler.jsonc
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, extname } from 'node:path';

const MAIN = process.argv.includes('--main'), LOCAL = process.argv.includes('--local'), PREBUILT = process.argv.includes('--prebuilt');
const ids = process.argv.slice(2).filter((a) => !['--main', '--local', '--prebuilt'].includes(a));
if (PREBUILT && !MAIN) throw new Error('--prebuilt only goes with --main');
if (LOCAL && (MAIN || ids.length)) throw new Error('--local only builds; it takes no --main and no resort ids');
if (MAIN && ids.length) throw new Error('--main puts main on the preview; it takes no resort ids');
// a branch must hold every change already on main, so what is tried on the preview is what will be released
if (!MAIN && !LOCAL) {
  const git = (...a) => execFileSync('git', a, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
  git('fetch', '-q', 'origin', 'main');
  try { git('merge-base', '--is-ancestor', 'origin/main', 'HEAD'); } catch {
    console.error('This branch does not have the latest main (origin/main). Bring it up to date first:\n' +
      '  git fetch origin main && git merge origin/main\nthen run this again.');
    process.exit(1);
  }
}
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'proxy-injected';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
// only reads are retried, and only for what curl counts as passing trouble (timeouts, 429, 5xx); a retried request prints every attempt's answer: keep the last one
const curl = (args) => {
  const retry = args.includes('-X') ? [] : ['--retry', '3'];
  const out = execFileSync('curl', ['-s', '--fail-with-body', ...retry, ...AUTH, ...args], { maxBuffer: 1 << 26 }).toString();
  const last = out.lastIndexOf('}{"success"');
  return last < 0 ? out : out.slice(last + 1);
};
const ACCOUNT = LOCAL ? '' : process.env.CLOUDFLARE_ACCOUNT_ID || JSON.parse(curl(['https://api.cloudflare.com/client/v4/accounts'])).result[0].id;
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;

// 1. the app
// the preview keeps the testing switches (simulated location, simulate free tier) that the live app leaves out
const out = 'tools/preview/.build';
if (!PREBUILT) {
  // imported only here: with --prebuilt this script runs no file that a feature being tried may have changed
  const { markPage } = await import('./testsite.js');
  execFileSync('npm', ['run', 'build:assets'], { stdio: 'inherit', env: { ...process.env, VITE_TEST_TOOLS: '1' } });
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png',
    '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.bin': 'application/octet-stream' };
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(p); } };
  walk('dist');
  // map folders come from R2; photos, icons and Forecast data are static files: the Worker stays under the 3 MB limit
  const big = files.filter((p) => /^(photos|forecast|icons)\//.test(relative('dist', p)));
  for (const p of big) {
    const to = join(out, 'site', relative('dist', p));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(p, to);
  }
  const keep = files.filter((p) => { const u = '/' + relative('dist', p); return !big.includes(p) && !/^\/data\/[^/]+\//.test(u) && !u.startsWith('/_'); });
  let imp = '', ent = '';
  keep.sort().forEach((p, i) => {
    let url = '/' + relative('dist', p).replace(/\\/g, '/');
    copyFileSync(p, join(out, `f${i}.bin`));
    // no offline caching in the preview: a tester always sees the latest deploy
    if (url === '/sw.js') writeFileSync(join(out, `f${i}.bin`), 'self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.map((n)=>caches.delete(n))))));');
    if (url === '/offline.json') writeFileSync(join(out, `f${i}.bin`), '[]');
    if (url === '/manifest.webmanifest') writeFileSync(join(out, `f${i}.bin`), readFileSync(p, 'utf8').replaceAll('"SkiWithMe"', '"TEST SkiWithMe"'));   // its name on the home screen
    if (url.endsWith('.html')) writeFileSync(join(out, `f${i}.bin`), markPage(readFileSync(p, 'utf8')));
    imp += `import f${i} from './f${i}.bin';\n`;
    ent += `  ${JSON.stringify(url)}: [f${i}, ${JSON.stringify(TYPES[extname(p)] || 'application/octet-stream')}],\n`;
  });
  writeFileSync(join(out, 'manifest.js'), `${imp}export const FILES = {\n${ent}};\n`);
  console.log(`bundled ${keep.length} app files; ${big.length} photos, icons and Forecast files next to them`);
} else if (!existsSync('tools/preview/.build/manifest.js')) throw new Error('--prebuilt: tools/preview/.build is missing (built by deploy.mjs --local)');
if (LOCAL) process.exit(0);

// 2. the rebuilt maps, under preview/
const put = (key, file, type) => {
  const r = JSON.parse(curl(['-X', 'PUT', '-H', `Content-Type: ${type}`, '--data-binary', `@${file}`,
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects/${key}`]));
  if (!r.success) throw new Error(`${key}: ${JSON.stringify(r.errors)}`);
};
// imported only when maps are sent, so that --prebuilt runs none of the app's own code (src/)
const { packResort } = ids.length ? await import('../heights_pack.mjs') : {};
const { splitGraph } = ids.length ? await import('../graph_split.mjs') : {};
const { configOf, forPreview } = ids.length ? await import('../climbing_joins.mjs') : {};
for (const id of ids) {
  const dir = `public/data/${id}`, tmp = join(out, 'maps', id);
  if (!existsSync(`${dir}/resort.json`)) throw new Error(`${dir}/resort.json not found (node tools/maps_r2.mjs pull ${id})`);
  mkdirSync(tmp, { recursive: true });
  const { resort: R, graph } = splitGraph(forPreview(JSON.parse(readFileSync(`${dir}/resort.json`, 'utf8')), configOf(id)));   // stamped (#204)
  writeFileSync(join(tmp, 'graph.json'), JSON.stringify(graph || {}));
  writeFileSync(join(tmp, 'resort.json'), JSON.stringify(R));
  for (const [name, buf] of Object.entries(packResort(dir, R))) writeFileSync(join(tmp, name), buf);
  const send = ['resort.json', 'graph.json', 'terrain.z16', 'surround.z16'].map((f) => [f, join(tmp, f)])
    .concat(['terrain.bin', 'surround.bin', 'canopy.z8', 'landcover.z8', 'shape.z8'].map((f) => [f, join(dir, f)]));
  let n = 0;
  for (const [f, file] of send) if (existsSync(file)) { put(`preview/data/${id}/${f}`, file, f.endsWith('.json') ? 'application/json' : 'application/octet-stream'); n++; }
  console.log(`${id}: ${n} map files uploaded to preview/data/${id}/`);
}

/** `prev`: the preview's files listed at the start; `list(prefix)` and `del(key)` ask the map storage; a file that could
 * not be deleted is added to `failed`. It stays in this file, which loads only Node's own modules (#458);
 * tests/preview-clean.test.js reads it from here. Returns how many files were removed and how many maps were kept. */
function cleanMaps(prev, list, del, failed) {
  let gone = 0, kept = 0;
  const ids = new Set(prev.map((o) => o.key.match(/^preview\/data\/([^/]+)\//)?.[1]).filter(Boolean));
  for (const id of ids) {
    const marker = `preview/data/${id}/resort.json`;
    const live = list(`data/${id}/resort.json`).find((o) => o.key === `data/${id}/resort.json`);
    const newer = (o) => Date.parse(o.last_modified) >= Date.parse(live.last_modified);
    const mine = prev.find((o) => o.key === marker);
    // The clean-up takes minutes, and a session can upload a new copy meanwhile: the copy is listed again just before it is
    // deleted, and stays if any of its files is newer than the live map (an upload still running has only some of them).
    const now = live && !(mine && newer(mine)) ? list(`preview/data/${id}/`) : [];
    if (now.length && !now.some(newer)) {
      // resort.json goes last: if a delete fails midway, the leftover set still looks older than live and the next run retries it
      const keys = now.map((o) => o.key).filter((k) => k !== marker);
      if (now.length > keys.length) keys.push(marker);
      const before = failed.length;
      for (const k of keys) {
        if (k === marker && failed.length > before) failed.push({ k, status: 'skipped: earlier delete failed' });
        else if (del(k)) gone++;
      }
    } else kept++;
  }
  return { gone, kept };
}

// With --main every preview map copy whose live map is newer is removed (live here means in the map storage the live app
// reads, whether or not a release lists the mountain yet). A preview map newer than the live one is kept: it can be the
// only copy of a map waiting for the owner's approval (tools/preview/maps.mjs fetch).
if (MAIN) {
  const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;
  const list = (prefix) => {
    const all = [];
    let cursor = '';
    do {
      const j = JSON.parse(curl([`${API}?prefix=${encodeURIComponent(prefix)}&per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`]));
      all.push(...(j.result || []));
      cursor = j.result_info?.is_truncated ? j.result_info.cursor : '';
    } while (cursor);
    return all;
  };
  const failed = [];
  const del = (k) => {
    let status;
    try {
      status = execFileSync('curl', ['-sS', '--max-time', '60', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'DELETE', ...AUTH, `${API}/${k.split('/').map(encodeURIComponent).join('/')}`]).toString().trim();
    } catch (e) { status = e.status === null ? `curl killed (${e.signal})` : `curl exit ${e.status}`; }
    if (/^2/.test(status) || status === '404') return true;
    failed.push({ k, status: /^\d+$/.test(status) ? `HTTP ${status}` : status });
    return false;
  };
  const prev = list('preview/');
  // card pictures sent by earlier versions of this script; nothing reads them any more
  const photos = prev.filter((o) => o.key.startsWith('preview/photos/') && del(o.key)).length;
  const { gone: files, kept } = cleanMaps(prev, list, del, failed);
  const gone = photos + files;
  console.log(`preview: ${gone} old copies removed; ${kept} map(s) newer than live kept (awaiting approval)`);
  if (failed.length) {
    const statuses = [...new Set(failed.map((f) => f.status))].join(', ');
    console.log(`::warning::preview: ${failed.length} cleanup delete(s) failed (${statuses}), e.g. ${failed.slice(0, 5).map((f) => `${f.k} (${f.status})`).join(', ')}`);
    if (failed.some((f) => /HTTP 40[13]/.test(f.status))) console.log('::warning::preview: the Cloudflare token may lack R2 delete permission; old preview maps will keep showing on the preview');
  }
}

// 3. the Worker
execFileSync('npx', ['wrangler', 'deploy', '-c', 'tools/preview/wrangler.jsonc'], {
  stdio: 'inherit', env: { ...process.env, CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT },
});
