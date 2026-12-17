// Send one run made by tools/radar_jobs/grids.py to the R2 bucket the Worker reads (issue #559).
//
//   node tools/radar_jobs/upload.mjs <folder> --preview    the test site's copy: preview/radar/grids/<source>/...
//   node tools/radar_jobs/upload.mjs <folder> --live       the live copy: radar/grids/<source>/... (the scheduled job on
//                                                          main only, when the owner has set RADAR_GRIDS=live; never by
//                                                          hand without the owner's approval)
//   node tools/radar_jobs/upload.mjs latest <source> --preview|--live   prints the run R2 holds now (empty when none)
//
// Writes <prefix>/<source>/<run>.bin and <run>.json, then <prefix>/<source>/latest.json (last, so the Worker never sees
// a half-uploaded run), then deletes runs older than KEEP_H hours (always keeping the newest two): R2 holds about six
// runs of a few MB, never an archive. Three R2 writes and one listing a run. Uses Cloudflare's REST API with curl like
// tools/maps_r2.mjs: in a cloud session the token is a network secret the proxy adds; in GitHub Actions it is
// CLOUDFLARE_API_TOKEN, never printed.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

const KEEP_H = 6;
const run = promisify(execFile);
const args = process.argv.slice(2);
const where = args.find((a) => a.startsWith('--'));
const [dir, latestOf] = args[0] === 'latest' ? [null, args[1]] : [args[0], null];
if ((!dir && !latestOf) || !['--preview', '--live'].includes(where)) throw new Error('usage: node tools/radar_jobs/upload.mjs <folder>|latest <source> --preview|--live');
const PREFIX = where === '--live' ? 'radar/grids' : 'preview/radar/grids';
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID
  || JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id;
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;

async function curl(a, tries = 5) {
  for (let k = 1; ; k++) {
    try {
      return (await run('curl', ['-s', '--fail-with-body', ...AUTH, ...a], { maxBuffer: 1 << 26 })).stdout;
    } catch (e) {
      if (k >= tries) throw new Error(`curl ${a.at(-1)}: ${(e.stdout || e.message).slice(0, 300)}`, { cause: e });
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

/** 2026-12-17T03:00:00Z -> 202612170300, the run's name in R2 (worker/radar_grids.js runKey). */
const runKey = (iso) => iso.replace(/[-:]/g, '').replace('T', '').slice(0, 12);

if (latestOf) {
  let have = '';
  try { have = JSON.parse(await curl([`${API}/${PREFIX}/${latestOf}/latest.json`], 1)).run || ''; } catch { /* none yet */ }
  console.log(have);
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
if (!/^[a-z]{2,8}$/.test(manifest.source)) throw new Error(`bad source ${manifest.source}`);
const id = runKey(manifest.run);
const base = `${PREFIX}/${manifest.source}`;
await put(`${base}/${id}.bin`, join(dir, 'run.bin'), 'application/octet-stream');
await put(`${base}/${id}.json`, join(dir, 'manifest.json'), 'application/json');
await put(`${base}/latest.json`, join(dir, 'manifest.json'), 'application/json');

const runs = [...new Set((await list(`${base}/`)).map((k) => k.slice(base.length + 1).split('.')[0]).filter((r) => /^\d{12}$/.test(r)))].sort();
const cutoff = runKey(new Date(Date.parse(manifest.run) - KEEP_H * 3600e3).toISOString());
const old = runs.filter((r) => r < cutoff && r < id).slice(0, Math.max(0, runs.length - 2));
let deleted = 0;
for (const r of old) for (const ext of ['bin', 'json']) { await curl(['-X', 'DELETE', `${API}/${base}/${r}.${ext}`]).catch(() => {}); deleted++; }
console.log(`${manifest.source} ${manifest.run}: ${(manifest.bytes / 1e6).toFixed(2)} MB uploaded to ${base}/${id}.bin, latest.json updated, ${deleted} old files deleted`);
