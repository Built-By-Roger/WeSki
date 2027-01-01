// Send one model run made by tools/models/extract.py to the R2 bucket the Worker reads (issue #555).
//
//   node tools/models/upload.mjs <folder> --preview     the test site's copy: preview/forecast/models/<model>/...
//   node tools/models/upload.mjs <folder> --live        the live copy: forecast/models/<model>/... (the scheduled job on
//                                                       main only, when the owner has set FORECAST_MODELS=live; never by
//                                                       hand without the owner's approval)
//   node tools/models/upload.mjs latest <model> --preview|--live   prints the run R2 holds now (empty when none; an R2 that
//                                                       does not answer is an error, never "none")
//
// Uploads the 64 shards under <prefix>/<model>/<run>/, then points <prefix>/<model>/latest.json at that run (written
// last, so the Worker never sees a half-uploaded run), then deletes runs older than the previous one: R2 keeps at most
// two runs per model (about 2 x 4 MB), never an archive. Uses Cloudflare's REST API with curl like tools/maps_r2.mjs: in
// a cloud session the token is a network secret the proxy adds; in GitHub Actions it is CLOUDFLARE_API_TOKEN.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const args = process.argv.slice(2);
const where = args.find((a) => a.startsWith('--'));
const [dir, latestOf] = args[0] === 'latest' ? [null, args[1]] : [args[0], null];
if ((!dir && !latestOf) || !['--preview', '--live'].includes(where)) throw new Error('usage: node tools/models/upload.mjs <folder>|latest <model> --preview|--live');
const PREFIX = where === '--live' ? 'forecast/models' : 'preview/forecast/models';
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID
  || JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id;
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;

const NO_KEY = /specified key does not exist/; // R2's answer for an object that is not there

async function curl(args, tries = 5) {
  for (let k = 1; ; k++) {
    try {
      return (await run('curl', ['-s', '--fail-with-body', ...AUTH, ...args], { maxBuffer: 1 << 26 })).stdout;
    } catch (e) {
      if (k >= tries || NO_KEY.test(e.stdout || '')) throw new Error(`curl ${args.at(-1)}: ${(e.stdout || e.message).slice(0, 300)}`, { cause: e });
      await new Promise((r) => setTimeout(r, 5000 * k));
    }
  }
}

async function put(key, file, type) {
  const res = JSON.parse(await curl(['-X', 'PUT', '-H', `Content-Type: ${type}`, '--data-binary', `@${file}`, `${API}/${key}`]));
  if (!res.success) throw new Error(`${key}: ${JSON.stringify(res.errors)}`);
}

async function list(prefix) {
  const keys = [];
  let cursor = '';
  do {
    const j = JSON.parse(await curl([`${API}?prefix=${encodeURIComponent(prefix)}&per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`]));
    keys.push(...(j.result || []).map((o) => o.key));
    cursor = j.result_info?.is_truncated ? j.result_info.cursor : '';
  } while (cursor);
  return keys;
}

if (latestOf) {
  let runNow = '';
  try {
    runNow = JSON.parse(await curl([`${API}/${PREFIX}/${latestOf}/latest.json`])).run || '';
  } catch (e) {
    if (!NO_KEY.test(e.message)) throw e;
  }
  console.log(runNow);
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
const runId = manifest.run.replace(/[-:]/g, '').replace('T', '').replace('Z', ''); // 202612161800
const base = `${PREFIX}/${manifest.model}`;
const shards = readdirSync(dir).filter((f) => /^\d\d\.json\.gz$/.test(f)).sort();
if (shards.length !== manifest.shards) throw new Error(`${dir}: ${shards.length} shards, manifest says ${manifest.shards}`);

for (let i = 0; i < shards.length; i += 8) {
  await Promise.all(shards.slice(i, i + 8).map((f) => put(`${base}/${runId}/${f}`, join(dir, f), 'application/gzip')));
}
await put(`${base}/${runId}/manifest.json`, join(dir, 'manifest.json'), 'application/json');
await put(`${base}/latest.json`, join(dir, 'manifest.json'), 'application/json');

// keep this run and the one before it; delete the rest
const runs = [...new Set((await list(`${base}/`)).map((k) => k.slice(base.length + 1).split('/')[0]).filter((r) => /^\d{12}$/.test(r)))].sort();
const old = runs.filter((r) => r < runId).slice(0, -1);
let deleted = 0;
for (const r of old) for (const k of await list(`${base}/${r}/`)) { await curl(['-X', 'DELETE', `${API}/${k}`]); deleted++; }
console.log(`${manifest.model} ${manifest.run}: ${shards.length} shards (${(manifest.bytes / 1e6).toFixed(1)} MB) uploaded to ${base}/${runId}/, latest.json updated, ${deleted} old files deleted`);
