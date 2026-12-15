// Security policy reports (#323): `POST /api/csp-report`, where browsers say what the Content-Security-Policy
// (worker/headers.js, `report-uri`) blocked on the app's pages. Only two things are kept from a report: the directive
// (script-src, connect-src...) and the blocked address cut down to its scheme and host (or the browser's keyword for
// it: inline, eval, data, blob). The page, its path and query, the referrer, script samples and the sender are thrown
// away. Counted per day; the daily email (worker/digest.js) lists yesterday's, so a third party moving its addresses
// (Paddle, the map tiles) is seen within a day. Kept 30 days. The network key only feeds the rate limit, which expires
// within a day, as for app error notes (worker/clienterrors.js). docs/SECURITY_HEADERS.md, docs/PRIVACY_DATA.md.

export const MAX_BODY = 8000;                  // bytes of one request (a browser can send several reports in one)
export const REPORTS_PER_NETWORK_PER_DAY = 200;
export const MAX_ROWS_PER_DAY = 100;           // new (directive, host) pairs beyond this in one day are dropped
export const KEEP_DAYS = 30;

const DIRECTIVES = new Set(['default-src', 'script-src', 'script-src-elem', 'script-src-attr', 'style-src', 'style-src-elem',
  'style-src-attr', 'img-src', 'font-src', 'connect-src', 'worker-src', 'child-src', 'frame-src', 'frame-ancestors',
  'manifest-src', 'media-src', 'object-src', 'base-uri', 'form-action']);
const KEYWORDS = new Set(['inline', 'eval', 'data', 'blob', 'self', 'wasm-eval', 'trusted-types-policy', 'trusted-types-sink']);
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The blocked address as kept: scheme and host, a browser keyword, or null for what is not worth counting (a browser
 *  extension's own files, nonsense). */
export function blockedHost(value) {
  const v = String(value ?? '').trim().toLowerCase();
  if (!v) return 'inline';                               // older browsers leave it empty for inline code
  if (KEYWORDS.has(v)) return v;
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(v)?.[1];
  if (scheme === 'data' || scheme === 'blob') return scheme;
  if (!['http', 'https', 'ws', 'wss'].includes(scheme)) return null;   // chrome-extension:, moz-extension:, about:...
  try {
    const u = new URL(v);
    return /^[a-z0-9.-]{1,120}(:\d{1,5})?$/.test(u.host) ? `${u.protocol}//${u.host}` : null;
  } catch { return null; }
}

/** The (directive, host) pairs in one request, from either report format: `report-uri` sends {"csp-report": {...}},
 *  the newer Reporting API a list of {type: "csp-violation", body: {...}}. */
export function cleanReports(body) {
  const raw = Array.isArray(body) ? body.filter((r) => r?.type === 'csp-violation').map((r) => r.body) : [body?.['csp-report']];
  const out = [];
  for (const r of raw.slice(0, 20)) {
    if (!r || typeof r !== 'object') continue;
    const directive = String(r['effective-directive'] || r.effectiveDirective || r['violated-directive'] || '').split(' ')[0].toLowerCase();
    const host = blockedHost(r['blocked-uri'] ?? r.blockedURL);
    if (DIRECTIVES.has(directive) && host) out.push({ directive, host });
  }
  return out;
}

const ensure = (sql) => sql.exec('CREATE TABLE IF NOT EXISTS csp_reports (day TEXT, directive TEXT, host TEXT, n INTEGER, PRIMARY KEY (day, directive, host))');
const prune = (sql, now) => sql.exec('DELETE FROM csp_reports WHERE day < ?', day(now - KEEP_DAYS * 86400e3));

/** Add one report to today's counts (on the CLIENT_ERRORS store). */
export function addCspReport(sql, { directive, host }, now = Date.now()) {
  ensure(sql);
  prune(sql, now);
  const today = day(now);
  if ([...sql.exec('SELECT n FROM csp_reports WHERE day = ? AND directive = ? AND host = ?', today, directive, host)][0]) {
    sql.exec('UPDATE csp_reports SET n = n + 1 WHERE day = ? AND directive = ? AND host = ?', today, directive, host);
    return true;
  }
  if (Number([...sql.exec('SELECT COUNT(*) AS c FROM csp_reports WHERE day = ?', today)][0]?.c || 0) >= MAX_ROWS_PER_DAY) return false;
  sql.exec('INSERT INTO csp_reports VALUES (?, ?, ?, 1)', today, directive, host);
  return true;
}

/** One day's counts, most first: [{directive, host, n}]. */
export function cspReportsOn(sql, dayText, now = Date.now()) {
  ensure(sql);
  prune(sql, now);
  return [...sql.exec('SELECT directive, host, n FROM csp_reports WHERE day = ? ORDER BY n DESC, directive, host', dayText)]
    .map((r) => ({ directive: r.directive, host: r.host, n: Number(r.n) }));
}

/** The route. `store`: the CLIENT_ERRORS ResortLog stub (method cspReports through it); `ipKey`: the daily network key. */
export async function cspReportResponse(request, store, ipKey) {
  const done = (status = 204) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
  if (Number(request.headers.get('content-length')) > MAX_BODY) return done(413);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_BODY) return done(413);
  let body;
  try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { return done(400); }
  const reports = cleanReports(body);
  if (reports.length) await store.cspReport(reports, ipKey);
  return done();
}
