// Bring one map back from the preview (preview/data/<id>/) into public/data/<id>, whole or not at all: what the preview
// holds is listed first, every listed file is downloaded beside the folder, and only then is the folder changed.
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { joinGraph } from '../graph_split.mjs';

const NEEDED = ['resort.json', 'graph.json', 'terrain.bin'];
const MAP = [...NEEDED, 'surround.bin', 'canopy.z8', 'landcover.z8', 'shape.z8'];
const PACKED = ['terrain.z16', 'surround.z16'];   // made from the .bin files on upload: an old one is removed, not fetched

/** list(prefix) gives {key: etag}; download(key, file) rejects when the file does not arrive. Returns the file count. */
export async function fetchPreview(id, { data = 'public/data', list, download }) {
  const prefix = `preview/data/${id}/`, held = await list(prefix);
  const files = MAP.filter((f) => prefix + f in held);
  if (!files.length) throw new Error(`${id}: not on the preview`);
  const lacks = NEEDED.filter((f) => !files.includes(f));
  if (lacks.length) throw new Error(`${id}: the preview's copy has no ${lacks.join(', ')}`);
  mkdirSync(data, { recursive: true });
  const tmp = mkdtempSync(join(data, `.preview-${id}-`)), dir = join(data, id);
  try {
    for (const f of files) {
      await download(prefix + f, join(tmp, f)).catch((e) => { throw new Error(`${id}: ${f} did not arrive, nothing changed on disk (${e.message.slice(0, 200)})`, { cause: e }); });
    }
    const [resort, graph] = ['resort.json', 'graph.json'].map((f) => JSON.parse(readFileSync(join(tmp, f), 'utf8')));
    if (resort.build && graph.build && resort.build !== graph.build) throw new Error(`${id}: resort.json and graph.json on the preview are from different builds, nothing changed on disk`);
    writeFileSync(join(tmp, 'resort.json'), JSON.stringify(joinGraph(resort, graph)));
    mkdirSync(dir, { recursive: true });
    for (const f of [...MAP, ...PACKED]) rmSync(join(dir, f), { force: true });
    for (const f of files) if (f !== 'graph.json') renameSync(join(tmp, f), join(dir, f));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  return files.length;
}
