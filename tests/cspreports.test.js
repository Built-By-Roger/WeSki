// Security policy reports (#323): what browsers say the Content-Security-Policy blocked, kept as directive and host per
// day only (worker/cspreports.js), the route, its store (ResortLog on a real SQLite database) and the daily email part.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { blockedHost, cleanReports, addCspReport, cspReportsOn, MAX_ROWS_PER_DAY, REPORTS_PER_NETWORK_PER_DAY, KEEP_DAYS } from '../worker/cspreports.js';
import { CLIENT_ERRORS } from '../worker/clienterrors.js';
import { buildDigest, runDigest, blockedLines, DIGEST_INDEX } from '../worker/digest.js';
import { CSP } from '../worker/headers.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
const { ResortLog } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;

const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
function fakeSql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
}
const DAY = 86400e3, NOW = Date.UTC(2026, 11, 15, 15, 0);

/** What Chrome sends to report-uri, with everything a real report carries. */
const legacy = (over = {}) => ({ 'csp-report': {
  'document-uri': 'https://skiwithme.builtbyroger.app/stowe?g=ABCD23', referrer: 'https://example.com/me@example.com',
  'violated-directive': 'script-src-elem', 'effective-directive': 'script-src-elem', 'original-policy': CSP,
  'blocked-uri': 'https://cdn.newpaddle.com/v3/paddle.js?account=123&email=me@example.com', 'script-sample': 'secret',
  'source-file': 'https://skiwithme.builtbyroger.app/assets/main.js', 'status-code': 200, ...over } });

describe('what is kept from a report', () => {
  it('only the directive and the blocked scheme and host: no page, path, query, referrer or sample', () => {
    const out = cleanReports(legacy());
    expect(out).toEqual([{ directive: 'script-src-elem', host: 'https://cdn.newpaddle.com' }]);
    expect(JSON.stringify(out)).not.toMatch(/email|ABCD23|secret|account|stowe/);
  });

  it('reads the newer Reporting API format too, and several reports in one', () => {
    const body = [
      { type: 'csp-violation', url: 'https://skiwithme.builtbyroger.app/', body: { effectiveDirective: 'connect-src', blockedURL: 'wss://other.example/ws?id=1' } },
      { type: 'csp-violation', body: { effectiveDirective: 'img-src', blockedURL: 'data' } },
      { type: 'deprecation', body: { id: 'x' } },
    ];
    expect(cleanReports(body)).toEqual([{ directive: 'connect-src', host: 'wss://other.example' }, { directive: 'img-src', host: 'data' }]);
  });

  it('keywords for inline and evaluated code; browser add-ons and nonsense are not counted', () => {
    expect(blockedHost('inline')).toBe('inline');
    expect(blockedHost('')).toBe('inline');
    expect(blockedHost('eval')).toBe('eval');
    expect(blockedHost('blob:https://skiwithme.builtbyroger.app/1234')).toBe('blob');
    for (const v of ['chrome-extension://abc/x.js', 'moz-extension://x', 'about:blank', 'javascript:alert(1)', 'https://a b/']) expect(blockedHost(v), v).toBe(null);
    expect(cleanReports(legacy({ 'effective-directive': 'made-up', 'violated-directive': 'made-up' }))).toEqual([]);
    expect(cleanReports(legacy({ 'effective-directive': undefined, 'violated-directive': "img-src 'self'" }))[0].directive).toBe('img-src');
    for (const bad of [null, 1, 'x', {}, [], { 'csp-report': 'x' }]) expect(cleanReports(bad)).toEqual([]);
  });
});

describe('the counts', () => {
  it('per day, directive and host; old days go', () => {
    const sql = fakeSql(), r = { directive: 'script-src-elem', host: 'https://a.example' };
    addCspReport(sql, r, NOW - (KEEP_DAYS + 1) * DAY);
    addCspReport(sql, r, NOW); addCspReport(sql, r, NOW);
    addCspReport(sql, { directive: 'img-src', host: 'https://b.example' }, NOW);
    expect(cspReportsOn(sql, '2026-12-15', NOW)).toEqual([{ ...r, n: 2 }, { directive: 'img-src', host: 'https://b.example', n: 1 }]);
    expect(cspReportsOn(sql, new Date(NOW - (KEEP_DAYS + 1) * DAY).toISOString().slice(0, 10), NOW)).toEqual([]);
  });

  it(`at most ${MAX_ROWS_PER_DAY} different ones a day`, () => {
    const sql = fakeSql();
    for (let i = 0; i < MAX_ROWS_PER_DAY + 5; i++) addCspReport(sql, { directive: 'img-src', host: `https://h${i}.example` }, NOW);
    expect(cspReportsOn(sql, '2026-12-15', NOW)).toHaveLength(MAX_ROWS_PER_DAY);
  });

  it(`at most ${REPORTS_PER_NETWORK_PER_DAY} reports a day from one network`, () => {
    const store = new ResortLog({ storage: { sql: fakeSql(), getAlarm: async () => null, setAlarm: async () => {} } }, {});
    for (let i = 0; i < REPORTS_PER_NETWORK_PER_DAY + 3; i++) store.cspReport([{ directive: 'img-src', host: 'https://a.example' }], 'net1');
    expect(store.cspReport([{ directive: 'img-src', host: 'https://a.example' }], 'net1')).toEqual({ error: 'too_many' });
    expect(store.cspReport([{ directive: 'img-src', host: 'https://a.example' }], 'net2')).toEqual({ ok: true });
    expect(store.cspReports(new Date().toISOString().slice(0, 10))[0].n).toBe(REPORTS_PER_NETWORK_PER_DAY + 1);
  });
});

describe('the route', () => {
  const env = () => {
    const got = [];
    const stub = { cspReport: async (reports, ipKey) => { got.push({ reports, ipKey }); return { ok: true }; } };
    return { got, env: { RESORTLOG: { idFromName: (n) => n, get: (id) => (id === CLIENT_ERRORS ? stub : null) } } };
  };
  const post = (e, body, headers = {}) => worker.fetch(new Request('https://app.test/api/csp-report', { method: 'POST', headers: { 'content-type': 'application/csp-report', ...headers }, body }), e, { waitUntil() {} });

  it('is in the policy, counts a report sent with no origin or a "null" one, and answers with nothing', async () => {
    expect(CSP).toMatch(/; report-uri \/api\/csp-report(;|$)/);
    for (const origin of [undefined, 'null']) {
      const { got, env: e } = env();
      const res = await post(e, JSON.stringify(legacy()), origin ? { origin } : {});
      expect(res.status).toBe(204);
      expect(got).toHaveLength(1);
      expect(got[0].reports).toEqual([{ directive: 'script-src-elem', host: 'https://cdn.newpaddle.com' }]);
      expect(got[0].ipKey).toMatch(/^[0-9a-f]{16}$/);
    }
  });

  it('refuses what is too big or not JSON, and stores nothing without a report', async () => {
    const { got, env: e } = env();
    expect((await post(e, 'x'.repeat(9000))).status).toBe(413);
    expect((await post(e, 'not json')).status).toBe(400);
    expect((await post(e, JSON.stringify({ hello: 1 }))).status).toBe(204);
    expect(got).toHaveLength(0);
  });
});

describe('the daily email', () => {
  const blocked = [{ directive: 'script-src-elem', host: 'https://cdn.newpaddle.com', n: 7 }, { directive: 'img-src', host: 'https://x.example', n: 1 }];

  it('lists yesterday\'s blocked items, and says what to do', () => {
    const L = [];
    blockedLines(blocked, '2026-12-14', L);
    expect(L.join('\n')).toContain('== Blocked by the security policy yesterday (2026-12-14): 8 reports ==');
    expect(L).toContain('- 7x script-src-elem: https://cdn.newpaddle.com');
    expect(L.join('\n')).toContain('docs/SECURITY_HEADERS.md');
    const none = [];
    blockedLines([], '2026-12-14', none);
    expect(none).toEqual([]);
  });

  it('sends an email with only blocked items', () => {
    const mail = buildDigest([], NOW, [], [], blocked);
    expect(mail.subject).toBe('SkiWithMe security policy: 8 blocked items (2026-12-15)');
    expect(mail.text).toContain('- 7x script-src-elem: https://cdn.newpaddle.com');
  });

  it('the daily job reads yesterday\'s reports; a store that fails never stops the email', async () => {
    const index = { digestDue: async () => ({ sentToday: false, resorts: [] }), digestRelease: async () => {}, digestDone: async () => {} };
    const asked = [], sent = [];
    const store = { clientErrors: async () => [], cspReports: async (d) => { asked.push(d); return blocked; } };
    const env = { REPORT_DIGEST_TO: 'hello@builtbyroger.app', MAIL_FROM: 'a@b.app', RESEND_API_KEY: 're_test' };
    const out = await runDigest(env, (_e, id) => (id === DIGEST_INDEX ? index : store), NOW, async (_e, _c, mail) => sent.push(mail));
    expect(asked).toEqual(['2026-12-14']);
    expect(out).toMatchObject({ sent: true, blocked: 2 });
    expect(sent[0].text).toContain('Blocked by the security policy');
    const failing = { clientErrors: async () => [{ hash: 'h', n: 1, kind: 'error', msg: 'boom', stack: [], screen: '', resort: '', versions: { v: 1 }, apps: { web: 1 } }], cspReports: async () => { throw new Error('down'); } };
    const out2 = await runDigest(env, (_e, id) => (id === DIGEST_INDEX ? index : failing), NOW, async () => {});
    expect(out2).toMatchObject({ sent: true, blocked: 0 });
  });
});
