// The estimated snow depth file made by tools/snow/snodas.py, to and from the R2 bucket the Worker reads (issue #562).
//
//   node tools/snow/upload.mjs get <file> --preview|--live   saves the file R2 holds now to <file> (empty when none) and
//                                                            prints its newest day
//   node tools/snow/upload.mjs put <file> --preview          the test site's copy: preview/forecast/snow/snodas.json.gz
//   node tools/snow/upload.mjs put <file> --live             the live copy: forecast/snow/snodas.json.gz (the scheduled
//                                                            job on main only, when the owner has set FORECAST_MODELS=live;
//                                                            never by hand without the owner's approval)
//
// One object, overwritten each day: it holds the last 14 days itself, so nothing older is ever kept. Uses Cloudflare's
// REST API with curl like tools/models/upload.mjs: in a cloud session the token is a network secret the proxy adds; in
// GitHub Actions it is CLOUDFLARE_API_TOKEN.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { promisify } from 'node:util';

const run = promisify(execFile);
const [cmd, file, where] = process.argv.slice(2);
if (!['get', 'put'].includes(cmd) || !file || !['--preview', '--live'].includes(where)) {
  throw new Error('usage: node tools/snow/upload.mjs get|put <file> --preview|--live');
}
const KEY = `${where === '--live' ? '' : 'preview/'}forecast/snow/snodas.json.gz`;
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'placeholder-the-proxy-adds-the-real-token';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID
  || JSON.parse(execFileSync('curl', ['-s', ...AUTH, 'https://api.cloudflare.com/client/v4/accounts']).toString()).result[0].id;
const URL = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects/${KEY}`;

async function curl(args, tries = 5) {
  for (let k = 1; ; k++) {
    try {
      return (await run('curl', ['-s', '--fail-with-body', ...AUTH, ...args], { maxBuffer: 1 << 26, encoding: 'buffer' })).stdout;
    } catch (e) {
      if (k >= tries) throw new Error(`curl ${KEY}: ${String(e.stdout || e.message).slice(0, 300)}`, { cause: e });
      await new Promise((r) => setTimeout(r, 5000 * k));
    }
  }
}

if (cmd === 'get') {
  let body, newest = '';
  try {
    body = await curl([URL], 1);
    newest = JSON.parse(gunzipSync(body).toString()).newest || '';
  } catch { body = Buffer.alloc(0); /* none yet */ }
  writeFileSync(file, body);
  console.log(newest);
} else {
  const doc = JSON.parse(gunzipSync(readFileSync(file)).toString());
  if (doc.v !== 1 || !Array.isArray(doc.days) || !doc.resorts) throw new Error(`${file}: not a snow depth file`);
  const res = JSON.parse(await curl(['-X', 'PUT', '-H', 'Content-Type: application/gzip', '--data-binary', `@${file}`, URL]));
  if (!res.success) throw new Error(`${KEY}: ${JSON.stringify(res.errors)}`);
  console.log(`${KEY}: ${doc.newest}, ${Object.keys(doc.resorts).length} resorts, ${readFileSync(file).length} bytes`);
}
