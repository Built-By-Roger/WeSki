const same = (a = {}, b = {}) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

export function pullReason(saved, remote, local) {
  if (!local) return 'missing';
  if (!saved || !same(saved.local, local)) return 'kept';
  return same(saved.r2, remote) ? null : 'changed';
}

export function groupById(etags) {
  const out = {};
  for (const [key, etag] of Object.entries(etags)) (out[key.split('/')[1]] ||= {})[key] = etag;
  return out;
}
