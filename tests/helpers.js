import { readFileSync } from 'node:fs';
import { Geo } from '../src/geo.js';
export function loadResort(id = 'jay-peak') {
  const resort = JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8'));
  const buf = readFileSync(`public/data/${id}/terrain.bin`);
  const heights = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
  return { resort, geo: new Geo(resort, heights) };
}

export function mapsMissing(onDisk, listed, env = process.env) {
  if (onDisk >= listed * 0.9) return null;
  const found = `${onDisk} of ${listed} mountains are on disk`;
  if (env.CI && env.WESKI_NO_MAPS !== '1') throw new Error(`maps not downloaded: run node tools/maps_r2.mjs pull --all (${found})`);
  return `maps not downloaded: ${found}, so the other mountains were NOT tested. Run node tools/maps_r2.mjs pull --all to test them.`;
}
