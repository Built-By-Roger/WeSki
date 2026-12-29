// Makes the key pair the website's notifications are signed with and stores it as the live Worker's secret VAPID_KEYS,
// without showing it (docs/POWDER_ALERTS.md, "What the owner must do"). Run once, by an owner signed in to Cloudflare:
//   node tools/push_key.mjs
// A second key would stop every notification switched on before, so it asks for --replace when one is stored already.
import { spawnSync } from 'node:child_process';
import { webcrypto } from 'node:crypto';
import { pathToFileURL } from 'node:url';

/** "public.private" in base64url, as worker/webpush.js (pushKeys) reads it. */
export async function makeKeys() {
  const pair = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const pub = Buffer.from(await webcrypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url');
  return `${pub}.${(await webcrypto.subtle.exportKey('jwk', pair.privateKey)).d}`;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const wrangler = (args, input) => spawnSync('npx', ['wrangler', 'secret', ...args, '-c', 'wrangler.assets.jsonc'], { input, encoding: 'utf8', shell: process.platform === 'win32' });
  const list = wrangler(['list']);
  if (list.status !== 0) { console.error('Could not read the Worker’s secrets. Sign in first: npx wrangler login'); process.exit(1); }
  if (list.stdout.includes('"VAPID_KEYS"') && !process.argv.includes('--replace')) { console.error('A key is stored already. Nothing was changed.'); process.exit(1); }
  const put = wrangler(['put', 'VAPID_KEYS'], await makeKeys());
  console.log(put.status === 0 ? 'Done: the key is stored. The switch shows from the next start of the app.' : 'Cloudflare did not take the key. Nothing was changed.');
  process.exit(put.status ?? 1);
}
