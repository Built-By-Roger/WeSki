import { readFileSync } from 'node:fs';
import { Geo } from '../src/geo.js';
export function loadResort(id = 'jay-peak') {
  const resort = JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8'));
  const buf = readFileSync(`public/data/${id}/terrain.bin`);
  const heights = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
  return { resort, geo: new Geo(resort, heights) };
}

export function mapsMissing(listed, onDisk, inR2, env = process.env) {
  const nowhere = listed.filter((id) => !onDisk.has(id) && !inR2.has(id));
  if (nowhere.length && env.CI) throw new Error(`in public/data/index.json but neither in git nor in public/data/r2.json, so never tested: ${nowhere.join(', ')}`);
  const absent = listed.filter((id) => !onDisk.has(id));
  if (!absent.length) return null;
  const names = `${absent.length} of ${listed.length} mountains are not on disk (${absent.slice(0, 5).join(', ')}${absent.length > 5 ? ', ...' : ''})`;
  if (env.CI && env.WESKI_NO_MAPS !== '1') throw new Error(`maps not downloaded: run node tools/maps_r2.mjs pull --all. ${names}. Set WESKI_NO_MAPS=1 only to skip them on purpose.`);
  return `maps not downloaded: ${names}, so they were NOT tested. Run node tools/maps_r2.mjs pull --all to test them.`;
}
