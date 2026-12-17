// Send the Alps radar pictures made by tools/radar_jobs/alps.py to the R2 bucket the Worker reads (issue #561).
//
//   node tools/radar_jobs/alps_upload.mjs <folder> --preview   the test site's copy: preview/radar/alps/...
//   node tools/radar_jobs/alps_upload.mjs <folder> --live      the live copy: radar/alps/... (the scheduled job on main only,
//                                                         when the owner has set RADAR_GRIDS=live; never by hand without
//                                                         the owner's approval)
//   node tools/radar_jobs/alps_upload.mjs have <file> --preview|--live   saves the index R2 holds now to <file> ({} when none)
//
// Uploads the new pictures, then index.json (written last, so the Worker never lists a picture that is not there yet),
// then deletes every picture the new index no longer lists: R2 keeps about 3 hours of MeteoSwiss pictures and one
// nowcast run (well under 1 MB), never an archive. Uses Cloudflare's REST API with curl like tools/models/upload.mjs: in a
// cloud session the token is a network secret the proxy adds; in GitHub Actions it is CLOUDFLARE_API_TOKEN.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const args = process.argv.slice(2);
const where = args.find((a) => a.startsWith('--'));
const [dir, haveFile] = args[0] === 'have' ? [null, args[1]] : [args[0], null];
if ((!dir && !haveFile) || !['--preview', '--live'].includes(where)) throw new Error('usage: node tools/radar_jobs/alps_upload.mjs <folder>|have <file> --preview|--live');
const PREFIX = where === '--live' ? 'radar/alps' : 'preview/radar/alps';
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID
  || JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id;
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;

async function curl(a, tries = 4) {
  for (let k = 1; ; k++) {
    try {
      return (await run('curl', ['-s', '--fail-with-body', ...AUTH, ...a], { maxBuffer: 1 << 24 })).stdout;
    } catch (e) {
      if (k >= tries) throw new Error(`curl ${a.at(-1)}: ${(e.stdout || e.message).slice(0, 300)}`, { cause: e });
      await new Promise((r) => setTimeout(r, 3000 * k));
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

if (haveFile) {
  let text;
  try { text = await curl([`${API}/${PREFIX}/index.json`], 1); JSON.parse(text); } catch { text = '{}'; }
  writeFileSync(haveFile, text);
  process.exit(0);
}

const stamp = (iso) => iso.replace(/[-:TZ]/g, '').slice(0, 12);
const index = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8'));
const wanted = new Set([`${PREFIX}/index.json`]);
for (const t of index.ms?.frames || []) wanted.add(`${PREFIX}/ms/${stamp(t)}.png`);
for (const t of index.gs?.frames || []) wanted.add(`${PREFIX}/gs/${stamp(index.gs.run)}/${stamp(t)}.png`);

const files = [];
if (existsSync(join(dir, 'ms'))) for (const f of readdirSync(join(dir, 'ms'))) files.push(`ms/${f}`);
if (existsSync(join(dir, 'gs'))) for (const r of readdirSync(join(dir, 'gs'))) for (const f of readdirSync(join(dir, 'gs', r))) files.push(`gs/${r}/${f}`);
const fresh = files.filter((f) => wanted.has(`${PREFIX}/${f}`));
for (let i = 0; i < fresh.length; i += 6) await Promise.all(fresh.slice(i, i + 6).map((f) => put(`${PREFIX}/${f}`, join(dir, f), 'image/png')));
await put(`${PREFIX}/index.json`, join(dir, 'index.json'), 'application/json');

let deleted = 0;
for (const k of await list(`${PREFIX}/`)) if (!wanted.has(k)) { await curl(['-X', 'DELETE', `${API}/${k}`]); deleted++; }
console.log(`${PREFIX}: ${fresh.length} pictures uploaded, index.json updated (${index.ms?.frames?.length || 0} MeteoSwiss, ${index.gs?.frames?.length || 0} nowcast), ${deleted} old files deleted`);
