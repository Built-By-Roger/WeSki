import { rmSync, writeFileSync } from 'node:fs';

const same = (a = {}, b = {}) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

export function pullReason(saved, remote, local) {
  if (!local) return 'missing';
  if (!saved || !same(saved.local, local)) return 'kept';
  return same(saved.r2, remote) ? null : 'changed';
}

export const shouldPull = (why, ci) => why === 'missing' || why === 'changed' || (why === 'kept' && !!ci);

// a map kept on this machine although the live one has been replaced since (or nobody knows, because the download left no record)
export const olderThanLive = (saved, remote) => Object.keys(remote).length > 0 && (!saved || !same(saved.r2, remote));

export function savedState(r2, leftOut, local) {
  return { r2: Object.fromEntries(Object.entries(r2).filter(([key]) => !leftOut.includes(key))), local };
}

export function staleFolders(folders, ids, keep, ci, untouchedFromR2, listTracked) {
  let tracked;
  try { tracked = listTracked(); } catch { return []; }
  return folders.filter((id) => !ids.includes(id) && !keep.includes(id) && !tracked.includes(id) && (ci || untouchedFromR2(id)));
}

export function groupById(etags) {
  const out = {};
  for (const [key, etag] of Object.entries(etags)) (out[key.split('/')[1]] ||= {})[key] = etag;
  return out;
}

/** Write a file as a new one. Work folders can share files (cp -al): writing into a shared file changes it in all of them,
 *  and the record of one folder's download then called the old map in the others today's (2027-01-01). */
export function writeNew(file, text) {
  rmSync(file, { force: true });
  writeFileSync(file, text);
}

/** The last lines of pull --all: the maps that were not replaced because they differ from what was downloaded, or ''. */
export const keptNote = (kept) => (kept.length ? `\nNOT REPLACED: ${kept.length} ${kept.length === 1 ? 'map here differs' : 'maps here differ'} from the live map, as if changed on this machine: ${kept.join(', ')}\nIf you did not change ${kept.length === 1 ? 'it' : 'them'} yourself, fetch the live map with: node tools/maps_r2.mjs pull ${kept.join(' ')}` : '');
