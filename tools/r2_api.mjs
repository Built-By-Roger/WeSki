// Cloudflare's REST API for the bucket that holds the map files: one request with retries, and a listing. Shared by
// tools/maps_r2.mjs (the live maps) and tools/preview/maps.mjs (the preview's copies). Uses curl: in a cloud session the
// token is a network secret the proxy adds; in GitHub Actions it comes from CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
// looked up only when the API is used (drop and status work offline)
let api;
export const API = () => (api ||= `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID ||
  JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id
}/r2/buckets/${JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket}/objects`);

// Cloudflare's API limits how many requests one token may make in five minutes (shared by every CI run using it):
// over it, it answers 429 or error code 971 ("please wait"). Those are retried with much longer waits.
const RATE_LIMITED = /"code":\s*971|\b429\b|rate.?limit/i;

// A request that stops answering is given up and tried again, instead of hanging the whole pull (#627): no connection
// in 30 s, under 1 KB/s for a full minute, or 10 minutes in all (the largest map file takes seconds).
const STALL = ['--connect-timeout', '30', '--speed-limit', '1024', '--speed-time', '60', '--max-time', '600'];

export async function curl(args, tries = 4) {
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

/** Every key under a prefix, with its etag. */
export async function list(prefix) {
  const out = {};
  let cursor = '';
  do {
    const j = JSON.parse(await curl([`${API()}?prefix=${encodeURIComponent(prefix)}&per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`]));
    for (const o of j.result || []) out[o.key] = o.etag;
    cursor = j.result_info?.is_truncated ? j.result_info.cursor : '';
  } while (cursor);
  return out;
}
