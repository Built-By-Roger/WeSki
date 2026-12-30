// Upload rebuilt map files to the preview site only, without redeploying the preview app:
//
//   node tools/preview/maps.mjs <resort id> [...]
//
// Sends the map files of each resort named (as they are on disk in public/data/<id>) to R2 under preview/data/<id>/,
// the same files and packing as tools/preview/deploy.mjs step 2. The preview Worker reads preview/data/<id>/ first,
// so the preview shows the new maps at once; the app bundled in the preview Worker is left as it is (use deploy.mjs
// for that). The live data/ files are not touched. Needs the Cloudflare token, as deploy.mjs does.
//
//   node tools/preview/maps.mjs fetch <resort id> [...]
//
// The other way, read-only: downloads preview/data/<id>/ back into public/data/<id> (resort.json with its graph put
// back, terrain.bin, surround.bin, canopy.z8, landcover.z8), so a later session can push a map the owner approved on the preview
// with `node tools/maps_r2.mjs push <id>` without rebuilding it (nothing outside the repository survives a session).
// It stops with an error, and leaves the folder as it was, when any file the preview holds does not arrive.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { packResort } from '../heights_pack.mjs';
import { splitGraph } from '../graph_split.mjs';
import { configOf, forPreview } from '../climbing_joins.mjs';
import { API, curl, list } from '../r2_api.mjs';
import { fetchPreview } from './fetch.mjs';

const FETCH = process.argv[2] === 'fetch';
const ids = process.argv.slice(FETCH ? 3 : 2);
if (!ids.length) throw new Error('usage: node tools/preview/maps.mjs [fetch] <resort id> [...]');
const out = 'tools/preview/.maps';

const put = async (key, file, type) => {
  const r = JSON.parse(await curl(['-X', 'PUT', '-H', `Content-Type: ${type}`, '--data-binary', `@${file}`, `${API()}/${key}`]));
  if (!r.success) throw new Error(`${key}: ${JSON.stringify(r.errors)}`);
};
if (FETCH) {
  const download = (key, to) => curl(['-o', to, `${API()}/${key}`]);
  for (const id of ids) console.log(`${id}: fetched from the preview into public/data/${id} (${await fetchPreview(id, { list, download })} files)`);
  process.exit(0);
}
rmSync(out, { recursive: true, force: true });
for (const id of ids) {
  const dir = `public/data/${id}`, tmp = join(out, id);
  if (!existsSync(`${dir}/resort.json`)) throw new Error(`${dir}/resort.json not found (node tools/maps_r2.mjs pull ${id})`);
  mkdirSync(tmp, { recursive: true });
  const { resort: R, graph } = splitGraph(forPreview(JSON.parse(readFileSync(`${dir}/resort.json`, 'utf8')), configOf(id)));   // stamped (#204)
  writeFileSync(join(tmp, 'graph.json'), JSON.stringify(graph || {}));
  writeFileSync(join(tmp, 'resort.json'), JSON.stringify(R));
  for (const [name, buf] of Object.entries(packResort(dir, R))) writeFileSync(join(tmp, name), buf);
  const send = ['resort.json', 'graph.json', 'terrain.z16', 'surround.z16'].map((f) => [f, join(tmp, f)])
    .concat(['terrain.bin', 'surround.bin', 'canopy.z8', 'landcover.z8', 'shape.z8'].map((f) => [f, join(dir, f)]));
  let n = 0;
  for (const [f, file] of send) if (existsSync(file)) { await put(`preview/data/${id}/${f}`, file, f.endsWith('.json') ? 'application/json' : 'application/octet-stream'); n++; }
  console.log(`${id}: ${n} map files uploaded to preview/data/${id}/`);
}
rmSync(out, { recursive: true, force: true });
