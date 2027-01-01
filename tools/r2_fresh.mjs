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
