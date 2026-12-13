// Map-mistake reports: confidence scores and the daily email (issue #112, steps 1 and 2). No real email is sent here.
import { describe, it, expect, vi } from 'vitest';
import { CONFIDENCE, scoreProblems, groupReports, ageWeight, offRunNear, thingKeys, ratingVotes, votesText } from '../worker/confidence.js';
import { isKnownResort, buildDigest, sendMail, runDigest, digestConfig, DIGEST_INDEX, DIGEST_CRON, appLink, RESEND_URL } from '../worker/digest.js';
import { cleanReport, cleanSummary, addSummary, publicTotals, runCounts, hasRunCounts, K_ANON } from '../worker/evidence.js';
import { createRequire } from 'node:module';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
const { ResortLog, LIVE_BUILD_TTL_MS, LIVE_BUILD_RETRY_MS } = await import('../worker/stores.js');

const DAY = 86400e3;
const NOW = Date.UTC(2026, 10, 24, 11, 23);
let nextId = 1;
const rep = (o) => ({ id: nextId++, at: NOW - DAY, kind: 'not_real', x: 1000, y: 2000, ref: '', name: '', text: '', status: 'open', dev: null, near: null, run: null, lat: null, lon: null, ...o });

describe('confidence: grouping and fading', () => {
  it('groups reports on no run or lift by spot: one kind within 60 m, other kinds and far spots apart', () => {
    const g = groupReports([rep({ x: 0, y: 0 }), rep({ x: 40, y: 0 }), rep({ x: 500, y: 0 }), rep({ x: 10, y: 0, kind: 'missing' })]);
    expect(g.map((q) => [q.kind, q.reports.length])).toEqual([['not_real', 2], ['not_real', 1], ['missing', 1]]);
  });

  it('groups reports about one run by the run, however far apart they were sent', () => {
    const g = groupReports([
      rep({ kind: 'wrong_rating', ref: '200363366', name: 'Northway', x: 0, y: 0 }),
      rep({ kind: 'wrong_rating', ref: '200363366', name: 'Northway', x: 800, y: 0 }),     // same run, 800 m down it
      rep({ kind: 'wrong_rating', ref: '200363999', name: 'Upper Goat', x: 10, y: 0 }),    // another run at the same spot
      rep({ kind: 'not_real', ref: '200363366', name: 'Northway', x: 400, y: 0 }),        // same run, other kind
    ]);
    expect(g.map((q) => [q.kind, q.by, q.reports.length])).toEqual([['wrong_rating', 'thing', 2], ['wrong_rating', 'thing', 1], ['not_real', 'thing', 1]]);
  });

  it('joins OSM pieces of one named run, and runs without an OSM id by name; never by run number', () => {
    const g = groupReports([
      rep({ ref: '300000001', name: 'Lower Lord', x: 0, y: 0, run: 4 }),
      rep({ ref: '300000002', name: 'Lower Lord', x: 900, y: 0, run: 5 }),          // OSM draws the run as two ways
      rep({ ref: '', name: 'Traced Glade', x: 2000, y: 0 }),
      rep({ ref: '', name: 'traced glade ', x: 2600, y: 0 }),
      rep({ ref: '12', name: '', x: 5000, y: 0, run: 12 }),                          // old phone: run number as ref
      rep({ ref: '12', name: '', x: 7000, y: 0, run: 12 }),
    ]);
    expect(g.map((q) => [q.by, q.reports.length])).toEqual([['thing', 2], ['thing', 2], ['spot', 1], ['spot', 1]]);
    expect(thingKeys({ kind: 'not_real', ref: '12', name: '' })).toEqual([]);
    expect(thingKeys({ kind: 'missing', ref: '300000001', name: 'Lower Lord' })).toEqual([]);   // missing is always a spot
  });

  it('groups reports on a lift by the lift, apart from a run of the same name', () => {
    const g = groupReports([
      rep({ kind: 'closed_for_good', ref: 'lift:199923159', name: 'Metro Quad', x: 0, y: 0 }),
      rep({ kind: 'closed_for_good', ref: 'lift:199923159', name: 'Metro Quad', x: 700, y: 300 }),
      rep({ kind: 'closed_for_good', ref: '400000001', name: 'Metro Quad', x: 20, y: 0 }),
    ]);
    expect(g.map((q) => q.reports.length)).toEqual([2, 1]);
    const p = scoreProblems([rep({ kind: 'wrong_name', ref: 'lift:Metro Quad', name: 'Metro Quad', dev: 'a' }), rep({ kind: 'wrong_name', ref: 'lift:Metro Quad', name: 'Metro Quad', x: 1600, dev: 'b' })], null, NOW)[0];
    expect(p).toMatchObject({ by: 'thing', lift: true, phones: 2 });
    expect(p.why.join(' ')).toMatch(/Grouped by the lift: reports sent up to 600 m apart/);
  });

  it('uses a 150 m spot for "missing" and 60 m for "runs don\'t connect"', () => {
    expect(CONFIDENCE.missingM).toBe(150);
    const g = groupReports([
      rep({ kind: 'missing', x: 0, y: 0, ref: '300000001', name: 'Lower Lord' }), rep({ kind: 'missing', x: 120, y: 0 }), rep({ kind: 'missing', x: 400, y: 0 }),
      rep({ kind: 'no_connection', x: 0, y: 0, name: 'Lower Lord' }), rep({ kind: 'no_connection', x: 50, y: 0 }), rep({ kind: 'no_connection', x: 120, y: 0 }),
    ]);
    expect(g.map((q) => [q.kind, q.reports.length])).toEqual([['missing', 2], ['missing', 1], ['no_connection', 2], ['no_connection', 1]]);
  });

  it('fades a report in a straight line to nothing at 60 days', () => {
    expect(ageWeight(NOW, NOW)).toBe(1);
    expect(ageWeight(NOW - 30 * DAY, NOW)).toBeCloseTo(0.5);
    expect(ageWeight(NOW - 61 * DAY, NOW)).toBe(0);
    expect(scoreProblems([rep({ at: NOW - 70 * DAY })], null, NOW)).toEqual([]);
    expect(scoreProblems([rep({ status: 'done' })], null, NOW)).toEqual([]);
  });
});

describe('confidence: a run with hundreds of reports (#211)', () => {
  it('scores 600 reports about one run without throwing', () => {
    const many = Array.from({ length: 600 }, (_, i) => rep({ ref: '123', name: 'Big Run', kind: 'wrong_place', x: 1000 + i, y: 2000, dev: (i % 16).toString(16).repeat(32) }));
    const out = scoreProblems(many, null, NOW);
    expect(out).toHaveLength(1);
    expect(out[0].why.join(' ')).toContain('599 m apart');
  });
});

describe('confidence: independent phones and GPS near the spot', () => {
  it('counts each phone once, however many times it reports', () => {
    const one = scoreProblems([rep({ dev: 'a' }), rep({ dev: 'a' }), rep({ dev: 'a' })], null, NOW)[0];
    const three = scoreProblems([rep({ dev: 'a' }), rep({ dev: 'b' }), rep({ dev: 'c' })], null, NOW)[0];
    expect(one.phones).toBe(1);
    expect(three.phones).toBe(3);
    expect(three.score).toBeGreaterThan(one.score * 2.5);
    expect(three.level).toBe('medium');
  });

  it('gives reports with no install id half weight each', () => {
    const p = scoreProblems([rep({}), rep({})], null, NOW)[0];
    expect(p.parts.reports).toBeCloseTo(2 * CONFIDENCE.unknownDevice * ageWeight(NOW - DAY, NOW), 1);
    expect(p.why[0]).toMatch(/before phones had an install id/);
  });

  it('counts a report sent from near the spot for more', () => {
    const far = scoreProblems([rep({ dev: 'a', near: 900 })], null, NOW)[0];
    const near = scoreProblems([rep({ dev: 'a', near: 30 })], null, NOW)[0];
    expect(near.score / far.score).toBeCloseTo(CONFIDENCE.nearFactor, 1);
    expect(near.near).toBe(1);
    expect(near.why.join(' ')).toMatch(/within 200 m of the spot/);
  });

  it('reaches high with several phones on the spot', () => {
    const p = scoreProblems(['a', 'b', 'c'].map((dev) => rep({ dev, near: 20, at: NOW })), null, NOW)[0];
    expect(p.level).toBe('high');
  });
});

describe('confidence: map-help evidence (public counts only)', () => {
  // raw totals as the server keeps them; publicTotals drops anything under 5 ski days, as /api/heat does
  const heat = (o) => publicTotals({ days: 0, runs: {}, cells: {}, ...o });

  it('"does not exist" on a run nobody skis gains points once the mountain has enough ski days', () => {
    const r = [rep({ dev: 'a', run: 7 })];
    const quiet = scoreProblems(r, heat({ days: 80, runs: { 7: 3, 8: 60 } }), NOW)[0];
    const young = scoreProblems(r, heat({ days: 10, runs: {} }), NOW)[0];
    expect(quiet.parts.gps).toBe(CONFIDENCE.absencePoints);
    expect(quiet.why.join(' ')).toMatch(/no published ski days/);
    expect(young.parts.gps).toBe(0);
    expect(young.why.join(' ')).toMatch(/too few ski days/);
  });

  it('"does not exist" on a run skiers do ski loses points', () => {
    const p = scoreProblems([rep({ dev: 'a', run: 7 })], heat({ days: 80, runs: { 7: 22 } }), NOW)[0];
    expect(p.parts.gps).toBe(CONFIDENCE.skiedPoints);
    expect(p.score).toBe(0);
    expect(p.level).toBe('low');
  });

  it('"missing run" counts off-run squares skied on 5+ days near the spot', () => {
    // spot at (1000, 2000): squares are 20 m, so (50, 100) is the square holding it
    const cells = { '50,100': 9, '50,101': 7, '51,100': 6, '50,102': 4, '90,90': 50 };
    const p = scoreProblems([rep({ kind: 'missing', dev: 'a' })], heat({ days: 40, cells }), NOW)[0];
    expect(p.parts.gps).toBe(CONFIDENCE.offRunPoints);
    expect(p.why.join(' ')).toMatch(/3 squares off the mapped runs/);
    expect(offRunNear(heat({ cells }).cells, 1000, 2000, 60)).toHaveLength(3);     // the 4-day square is never seen
  });

  it('a run problem counts off-run squares near each reported spot along the run', () => {
    const cells = { '0,0': 9, '1,0': 7, '50,0': 6 };
    const p = scoreProblems([rep({ kind: 'wrong_place', ref: '300000001', name: 'A', x: 10, y: 10, dev: 'a' }), rep({ kind: 'wrong_place', ref: '300000001', name: 'A', x: 1010, y: 10, dev: 'b' })], heat({ days: 40, cells }), NOW)[0];
    expect(p.parts.gps).toBe(CONFIDENCE.offRunPoints);
  });

  it('never judges a rating from GPS', () => {
    const p = scoreProblems([rep({ kind: 'wrong_rating', dev: 'a', run: 7 })], heat({ days: 500, runs: { 7: 300 } }), NOW)[0];
    expect(p.parts.gps).toBe(0);
    expect(p.why.join(' ')).toMatch(/never judged from GPS/);
  });

  it('explains itself with report ids and no phone ids', () => {
    const p = scoreProblems([rep({ id: 41, dev: 'secret-hash', name: 'Lower Lord', lat: 44.5, lon: -72.7 })], null, NOW)[0];
    expect(p.reports).toEqual([41]);
    expect(JSON.stringify(p)).not.toMatch(/secret-hash/);
    expect(p).toMatchObject({ name: 'Lower Lord', lat: 44.5, lon: -72.7 });
  });
});

describe('wrong rating: what it should be', () => {
  const wr = (dev, should, o = {}) => rep({ kind: 'wrong_rating', ref: '300000001', name: 'Lower Lord', dev, should, scale: 'us', ...o });

  it('adds up phones that agree and shows the most-voted rating', () => {
    const reports = [wr('a', 2), wr('b', 2), wr('c', 2, { x: 900 }), wr('d', 1)];
    const v = ratingVotes(reports);
    expect(v).toMatchObject({ top: 2, agree: 3 });
    expect(votesText(v)).toBe('3 phones say Black, 1 says Blue');
    const p = scoreProblems(reports, null, NOW)[0];
    expect(p.should).toMatchObject({ top: 2, name: 'Black', agree: 3 });
    expect(p.why.join(' ')).toContain('It should be Black: 3 phones say Black, 1 says Blue');
    // the phone that says blue counts for less than one that agrees, but still for something
    const agreeing = scoreProblems([wr('a', 2), wr('b', 2), wr('c', 2), wr('d', 2)], null, NOW)[0];
    expect(p.score).toBeLessThan(agreeing.score);
    expect(p.score).toBeGreaterThan(scoreProblems([wr('a', 2), wr('b', 2), wr('c', 2)], null, NOW)[0].score);
  });

  it('counts a phone once, by its newest choice, and names colours for colour resorts', () => {
    const v = ratingVotes([wr('a', 1, { at: NOW - 3 * DAY }), wr('a', 2, { at: NOW - DAY })]);
    expect(v.votes).toEqual([[2, 1]]);
    expect(votesText(ratingVotes([wr('a', 2, { scale: 'colour' })]))).toBe('1 phone says Red');
    expect(ratingVotes([rep({ kind: 'wrong_rating' })])).toBeNull();       // old phones sent no choice
  });

  it('the server takes only a rating on the resort\'s scale, and only with a wrong-rating report', () => {
    const base = { resort: 'stowe', kind: 'wrong_rating', x: 1, y: 2 };
    expect(cleanReport({ ...base, should: 3, scale: 'us' }).report).toMatchObject({ should: 3, scale: 'us' });
    expect(cleanReport({ ...base, should: 4, scale: 'colour' }).report).toMatchObject({ should: 4, scale: 'colour' });
    expect(cleanReport({ ...base, should: 2 }).report).toMatchObject({ should: 2, scale: 'us' });
    expect(cleanReport({ ...base, should: 4, scale: 'us' }).error).toBe('bad rating');
    expect(cleanReport({ ...base, should: 1.5 }).error).toBe('bad rating');
    expect(cleanReport({ ...base, should: 1, scale: 'metric' }).error).toBe('bad rating');
    expect(cleanReport(base).report).toMatchObject({ should: null, scale: null });
    expect(cleanReport({ ...base, kind: 'missing', should: 2 }).report).toMatchObject({ should: null });
    expect(cleanReport({ ...base, kind: 'wrong_name' }).ok).toBe(true);
    expect(cleanReport({ ...base, kind: 'no_connection' }).ok).toBe(true);
  });
});

describe('reports from newer phones', () => {
  it('keeps the install id, distance, run and spot only when well formed', () => {
    const ok = cleanReport({ resort: 'stowe', kind: 'missing', x: 1, y: 2, dev: 'ab'.repeat(16), near: 123.4, run: 12, lat: 44.123456789, lon: -72.8 }).report;
    expect(ok).toMatchObject({ dev: 'ab'.repeat(16), near: 123, run: 12, lat: 44.12346, lon: -72.8 });
    const bad = cleanReport({ resort: 'stowe', kind: 'missing', x: 1, y: 2, dev: 'me@example.com', near: -5, run: 1.5, lat: 200, lon: 0 }).report;
    expect(bad).toMatchObject({ dev: '', near: null, run: null, lat: null, lon: null });
    const old = cleanReport({ resort: 'stowe', kind: 'missing', x: 1, y: 2 }).report;
    expect(old).toMatchObject({ dev: '', near: null, run: null, lat: null, lon: null });
  });
});

describe('daily digest email', () => {
  const part = () => {
    const reports = [
      rep({ id: 11, kind: 'not_real', name: 'Lower Lord', text: 'No run here,\nonly trees', near: 40, run: 7, lat: 44.52, lon: -72.78, dev: 'a' }),
      rep({ id: 12, kind: 'missing', x: 400, y: 300, text: '' }),
      rep({ id: 13, kind: 'wrong_rating', name: 'Upper Lord', ref: '300000009', should: 3, scale: 'us', dev: 'b' }),
    ];
    return { resort: 'stowe', reports, problems: scoreProblems(reports, null, NOW), days: 12, maxId: 13 };
  };

  it('lists each new report with run, note, spot link, GPS distance and confidence', () => {
    const mail = buildDigest([part()], NOW);
    expect(mail.subject).toBe('SkiWithMe map reports: 3 new reports at 1 mountain (2026-11-24)');
    const t = mail.text;
    expect(t).toContain('== Stowe (stowe): 3 new reports ==');
    expect(t).toContain(appLink('stowe'));
    expect(t).toContain('1. Run does not exist: Lower Lord  [report #11, 2026-11-23 11:23 UTC]');
    expect(t).toContain('Note: "No run here, only trees"');
    expect(t).toContain('https://www.openstreetmap.org/?mlat=44.52000&mlon=-72.78000');
    expect(t).toContain('40 m from the spot when sent');
    expect(t).toContain('2. Run or lift missing (not on a named run)');
    expect(t).toContain('map position x 400 m, y 300 m');
    expect(t).toMatch(/Confidence: LOW \(score [\d.]+\)/);
    expect(t).toContain('Open problems at Stowe');
    expect(t).toContain('3. Wrong rating: Upper Lord');
    expect(t).toContain('   It should be: Double black');
    expect(t).toContain('Wrong rating: Upper Lord -> should be Double black');
    expect(t).toContain('It should be Double black: 1 phone says Double black');
  });

  it('is empty on a day with nothing new', () => {
    expect(buildDigest([], NOW)).toBeNull();
    expect(buildDigest([{ resort: 'stowe', reports: [], problems: [], days: 0 }], NOW)).toBeNull();
  });

  it('sends through Resend with the sign-in mail account, as weski-build, and fails loudly when refused', async () => {
    const calls = [];
    const ok = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 }; };
    const cfg = { to: 'hello@builtbyroger.app', from: 'SkiWithMe <signin@builtbyroger.app>', key: 're_test' };
    await sendMail({}, cfg, { subject: 'Val d’Isère\nreports', text: 'Piste über Tignes' }, NOW, ok);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(RESEND_URL);
    expect(calls[0].init.headers).toMatchObject({ authorization: 'Bearer re_test', 'user-agent': 'weski-build' });
    expect(JSON.parse(calls[0].init.body)).toEqual({ from: cfg.from, to: ['hello@builtbyroger.app'], subject: 'Val d’Isère reports', text: 'Piste über Tignes' });
    await expect(sendMail({}, cfg, { subject: 's', text: 't' }, NOW, async () => ({ ok: false, status: 403 }))).rejects.toThrow('Resend answered 403');
  });
});

describe('daily digest job', () => {
  // stand-ins for the ResortLog Durable Objects
  function fakeEnv({ key = true } = {}) {
    const state = { due: new Map([['stowe', NOW - DAY]]), lastDay: null, sent: { stowe: 0 }, reports: { stowe: part() } };
    function part() { return [rep({ id: 1, dev: 'a' }), rep({ id: 2, dev: 'b' })]; }
    const index = {
      // same rules as ResortLog.digestDue: a claim younger than 10 minutes means another run is sending
      digestDue: async (today, now) => {
        if (state.lastDay === today) return { sentToday: true, resorts: [] };
        if (state.claim && now - state.claim < 600000) return { sentToday: false, busy: true, resorts: [] };
        state.claim = now;
        return { sentToday: false, resorts: [...state.due.keys()] };
      },
      digestRelease: async () => { state.claim = 0; },
      digestDone: async (resorts, day, before) => { for (const r of resorts) if (state.due.get(r) <= before) state.due.delete(r); if (day) { state.lastDay = day; state.claim = 0; } },
    };
    const mountain = (id) => ({
      digestPart: async (now) => {
        if (state.broken?.has(id)) throw new Error(`store for ${id} failed`);
        const reports = state.reports[id].filter((r) => r.id > state.sent[id]);
        return { reports, problems: scoreProblems(state.reports[id], null, now), days: 0, maxId: reports.at(-1)?.id ?? state.sent[id] };
      },
      digestSent: async (maxId) => { state.sent[id] = Math.max(state.sent[id], maxId); },
    });
    const env = { REPORT_DIGEST_TO: 'hello@builtbyroger.app', MAIL_FROM: 'SkiWithMe <signin@builtbyroger.app>', ...(key ? { RESEND_API_KEY: 're_test' } : {}) };
    return { env, state, log: (_env, id) => (id === DIGEST_INDEX ? index : mountain(id)) };
  }

  it('does nothing at all without the Resend key or the sender', async () => {
    const { env, state, log } = fakeEnv({ key: false });
    const sent = [];
    expect(digestConfig(env)).toBeNull();
    expect((await runDigest(env, log, NOW, async (...a) => sent.push(a))).sent).toBe(false);
    expect(sent).toHaveLength(0);
    expect(state.due.size).toBe(1);          // reports wait for the first digest after it is switched on
    expect(digestConfig({ RESEND_API_KEY: 'k', REPORT_DIGEST_TO: 'a@x.app' })).toBeNull();
    expect(digestConfig({ RESEND_API_KEY: 'k', MAIL_FROM: 'f@x.app' })).toBeNull();
  });

  it('sends once, marks the reports as sent, and sends nothing twice', async () => {
    const { env, state, log } = fakeEnv();
    const sent = [];
    const send = async (_env, cfg, mail) => sent.push({ cfg, mail });
    expect(await runDigest(env, log, NOW, send)).toMatchObject({ sent: true, mountains: 1, reports: 2 });
    expect(sent[0].cfg).toEqual({ to: 'hello@builtbyroger.app', from: 'SkiWithMe <signin@builtbyroger.app>', key: 're_test' });
    expect(sent[0].mail.text).toContain('2 new reports');
    expect(state.sent.stowe).toBe(2);
    expect((await runDigest(env, log, NOW + 60e3, send)).why).toBe('already sent today');
    expect((await runDigest(env, log, NOW + DAY, send)).why).toBe('nothing new');
    expect(sent).toHaveLength(1);
  });

  it('the real sender goes through fetch (mocked here: Resend is never called)', async () => {
    const { env, state, log } = fakeEnv();
    const real = globalThis.fetch, calls = [];
    globalThis.fetch = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 }; };
    try { expect((await runDigest(env, log, NOW)).sent).toBe(true); } finally { globalThis.fetch = real; }
    expect(calls.map((c) => c.url)).toEqual([RESEND_URL]);
    expect(state.sent.stowe).toBe(2);
  });

  it('keeps reports for tomorrow when sending fails', async () => {
    const { env, state, log } = fakeEnv();
    const refused = (env2, cfg, mail, now) => sendMail(env2, cfg, mail, now, async () => ({ ok: false, status: 422 }));
    await expect(runDigest(env, log, NOW, refused)).rejects.toThrow('Resend answered 422');
    expect(state.sent.stowe).toBe(0);
    expect(state.due.size).toBe(1);
    expect(state.lastDay).toBeNull();
    expect(state.claim).toBe(0);             // the next run may try again
  });

  it('two runs at the same moment send one email', async () => {
    const { env, state, log } = fakeEnv();
    const sent = [];
    let release;
    const slow = (_e, _c, mail) => new Promise((ok) => { sent.push(mail); release = ok; });
    const first = runDigest(env, log, NOW, slow);
    await new Promise((r) => setTimeout(r, 0));
    expect((await runDigest(env, log, NOW + 1000, slow)).why).toBe('another run is sending');
    release();
    expect((await first).sent).toBe(true);
    expect(sent).toHaveLength(1);
    expect(state.lastDay).not.toBeNull();
  });

  it('two runs at the same moment send one email, even while clearing an unknown mountain', async () => {
    const { env, state, log } = fakeEnv();
    state.due.set('no-such-mountain', NOW - DAY);
    const sent = [];
    let release;
    const slow = (_e, _c, mail) => new Promise((ok) => { sent.push(mail); release = ok; });
    const first = runDigest(env, log, NOW, slow);
    await new Promise((r) => setTimeout(r, 0));
    expect((await runDigest(env, log, NOW + 1000, slow)).why).toBe('another run is sending');
    release();
    expect((await first).sent).toBe(true);
    expect(sent).toHaveLength(1);
  });

  it('one mountain that throws is skipped: the others are still emailed and marked, it stays due (#211)', async () => {
    const { env, state, log } = fakeEnv();
    state.due = new Map([['killington', NOW - DAY], ['stowe', NOW - DAY]]);   // the broken one first in line
    state.reports.killington = [rep({ id: 50, dev: 'k' })];
    state.sent.killington = 0;
    state.broken = new Set(['killington']);
    const sent = [];
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(await runDigest(env, log, NOW, async (_e, _c, mail) => sent.push(mail))).toMatchObject({ sent: true, mountains: 1, reports: 2, failed: ['killington'] });
    } finally { errors.mockRestore(); }
    expect(sent).toHaveLength(1);
    expect(sent[0].text).toContain('Stowe');
    expect(sent[0].text).toMatch(/Could not be read today.*\(killington\)/);
    expect(state.sent.stowe).toBe(2);
    expect(state.sent.killington).toBe(0);
    expect([...state.due.keys()]).toEqual(['killington']);   // tried again tomorrow
    expect(state.lastDay).not.toBeNull();                     // the day counts as sent
    // the next day it works again and its report goes out
    state.broken.clear();
    expect(await runDigest(env, log, NOW + DAY, async (_e, _c, mail) => sent.push(mail))).toMatchObject({ sent: true, reports: 1, failed: [] });
    expect(state.due.size).toBe(0);
  });

  it('when every mountain throws, nothing is sent and the run is released', async () => {
    const { env, state, log } = fakeEnv();
    state.broken = new Set(['stowe']);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(await runDigest(env, log, NOW, async () => { throw new Error('must not send'); })).toMatchObject({ sent: false, failed: ['stowe'] });
    } finally { errors.mockRestore(); }
    expect(state.due.size).toBe(1);
    expect(state.claim).toBe(0);
  });

  it('ignores mountains that are not in the app', async () => {
    const { env, state, log } = fakeEnv();
    state.due = new Map([['no-such-mountain', NOW - DAY]]);
    const sent = [];
    expect((await runDigest(env, log, NOW, async (...a) => sent.push(a))).why).toBe('nothing new');
    expect(sent).toHaveLength(0);
    expect(state.due.size).toBe(0);
    expect(isKnownResort('stowe')).toBe(true);
    expect(isKnownResort('no-such-mountain')).toBe(false);
  });
});

describe('daily email schedule', () => {
  it('both Worker configs run the MeteoSwiss step and the daily email, and the Worker tells them apart', async () => {
    const { readFileSync } = await import('node:fs');
    const cron = DIGEST_CRON;
    expect(cron).toBe('23 11 * * *');
    // a Worker module may only export functions, classes or handlers: wrangler dev refuses a string export
    expect(readFileSync('worker/index.js', 'utf8')).not.toMatch(/export const DIGEST_CRON/);
    for (const f of ['wrangler.jsonc', 'wrangler.assets.jsonc']) {
      const crons = JSON.parse(readFileSync(f, 'utf8').match(/"crons":\s*(\[[^\]]*\])/)[1]);
      expect(crons).toContain('*/5 * * * *');
      expect(crons).toContain(cron);
    }
  });
});

describe('replies to a known problem: "this spot is fine" and "it\'s been fixed" (#112, step 5)', () => {
  const D = (c) => c.repeat(32);
  const reply = (o) => rep({ kind: 'fine', about: 'not_real', ref: '300000001', name: 'Lower Lord', at: NOW, dev: 'z', ...o });
  const problem = (n, o = {}) => Array.from({ length: n }, (_, i) => rep({ kind: 'not_real', ref: '300000001', name: 'Lower Lord', dev: 'p' + i, ...o }));

  it('the server takes a reply only with the kind of problem it answers and an install id, and keeps no note or run', () => {
    const base = { resort: 'stowe', kind: 'fine', about: 'wrong_rating', x: 1, y: 2, dev: D('a') };
    expect(cleanReport(base).report).toMatchObject({ kind: 'fine', about: 'wrong_rating', dev: D('a') });
    expect(cleanReport({ ...base, kind: 'fixed', text: 'call me 555 123 4567', run: 7, should: 2 }).report).toMatchObject({ text: '', run: null, should: null, about: 'wrong_rating' });
    expect(cleanReport({ ...base, about: undefined }).error).toBe('bad about');
    expect(cleanReport({ ...base, about: 'fine' }).error).toBe('bad about');      // a reply cannot answer a reply
    expect(cleanReport({ ...base, about: 'made_up' }).error).toBe('bad about');
    expect(cleanReport({ ...base, dev: '' }).error).toBe('bad dev');              // counted per phone, so an id is needed
    expect(cleanReport({ ...base, kind: 'missing' }).error).toBe('bad about');    // only replies carry `about`
    expect(cleanReport({ ...base, kind: 'missing', about: null }).report.about).toBeNull();
    expect(cleanReport({ ...base, kind: 'nice' }).error).toBe('bad kind');
  });

  it('lowers the confidence of the problem it answers, and is never a problem itself', () => {
    const before = scoreProblems(problem(3), null, NOW)[0];
    const list = scoreProblems([...problem(3), reply({ dev: 'z1' }), reply({ dev: 'z2', kind: 'fixed' })], null, NOW);
    expect(list).toHaveLength(1);
    const after = list[0];
    expect(after.score).toBeCloseTo(before.score - 2, 1);
    expect(after.parts.replies).toBe(-2);
    expect(after.replies).toMatchObject({ fine: 1, fixed: 1 });
    expect(after.why.join(' ')).toContain('1 phone says the spot is fine, 1 phone says it has been fixed (-2)');
    expect(scoreProblems([reply({})], null, NOW)).toEqual([]);                // a reply with no problem is not listed
  });

  it('counts each phone once, so one person cannot cancel several reports', () => {
    const many = [1, 2, 3, 4, 5].map((i) => reply({ at: NOW - i * 1000 }));      // one phone, five taps
    const p = scoreProblems([...problem(3), ...many], null, NOW)[0];
    expect(p.parts.replies).toBe(-1);
    expect(p.score).toBeGreaterThan(1);
    // from the spot it counts like a report from the spot (1.5), still once
    expect(scoreProblems([...problem(3), reply({ near: 20 })], null, NOW)[0].parts.replies).toBe(-CONFIDENCE.nearFactor);
  });

  it('fades like a report, and only answers the same kind and the same run, or a spot problem nearby', () => {
    const old = scoreProblems([...problem(2), reply({ at: NOW - 30 * DAY })], null, NOW)[0];
    expect(old.parts.replies).toBeCloseTo(-0.5, 2);
    const other = scoreProblems([...problem(2), reply({ about: 'wrong_rating' }), reply({ ref: '300000099', name: 'Upper Lord', dev: 'y' })], null, NOW)[0];
    expect(other.parts.replies).toBe(0);
    const spot = [rep({ kind: 'missing', x: 0, y: 0, dev: 'a' }), rep({ kind: 'missing', x: 30, y: 0, dev: 'b' })];
    expect(scoreProblems([...spot, reply({ about: 'missing', ref: '', name: '', x: 100, y: 0 })], null, NOW)[0].parts.replies).toBe(-1);
    expect(scoreProblems([...spot, reply({ about: 'missing', ref: '', name: '', x: 900, y: 0 })], null, NOW)[0].parts.replies).toBe(0);
  });

  it('a phone that replies after its own report has changed its mind: its report stops counting', () => {
    const p = scoreProblems([rep({ kind: 'not_real', ref: '300000001', dev: 'a', at: NOW - DAY }), ...problem(2), reply({ dev: 'a' })], null, NOW)[0];
    expect(p.phones).toBe(2);
    // ...but a report newer than the same phone's reply wins over it
    const q = scoreProblems([reply({ dev: 'a', at: NOW - DAY }), rep({ kind: 'not_real', ref: '300000001', dev: 'a', at: NOW })], null, NOW)[0];
    expect(q).toMatchObject({ phones: 1, parts: { replies: 0 } });
  });

  it('the public problem list says how many skiers reported it and what it is about, never which phone', () => {
    const p = scoreProblems([...problem(2), rep({ kind: 'not_real', ref: '300000001', dev: null })], null, NOW)[0];
    expect(p).toMatchObject({ people: 3, radius: null });
    expect(p.keys).toEqual(expect.arrayContaining(['osm:300000001', 'name:lower lord']));
    expect(JSON.stringify(p)).not.toMatch(/"p0"|"p1"/);
    const s = scoreProblems([rep({ kind: 'missing', dev: 'a' })], null, NOW)[0];
    expect(s).toMatchObject({ by: 'spot', radius: CONFIDENCE.missingM, keys: [] });
  });

  it('the daily email shows a reply with the problem it answers', () => {
    const reports = [...problem(2).map((r, i) => ({ ...r, id: 900 + i })), reply({ id: 950, dev: 'z' })];
    const mail = buildDigest([{ resort: 'stowe', reports, problems: scoreProblems(reports, null, NOW), days: 0, maxId: 950 }], NOW);
    expect(mail.text).toContain('3. Reply: this spot is fine, about "Run does not exist": Lower Lord  [report #950');
    expect(mail.text).toMatch(/Answers the problem with reports #900, #901, now (LOW|MEDIUM) \(score [\d.]+\)/);
    expect(mail.text).toContain('1 phone says the spot is fine (-1)');
  });
});

describe('the phone: "N other skiers reported this" and quick replies (src/reportmatch.js)', async () => {
  const { matchProblem, problemsAt, sentByMe, joins, reportExtras, replyExtras } = await import('../src/reportmatch.js');
  const reports = [
    rep({ kind: 'wrong_rating', ref: '300000001', name: 'Lower Lord', dev: 'a', should: 2 }),
    rep({ kind: 'wrong_rating', ref: '300000002', name: 'Lower Lord', dev: 'b', should: 2, x: 900 }),
    rep({ kind: 'missing', x: 5000, y: 5000, dev: 'c' }), rep({ kind: 'missing', x: 5100, y: 5000, dev: 'd' }),
  ];
  const problems = scoreProblems(reports, null, NOW);

  it('finds the problem a new report would join, exactly as the server groups it', () => {
    const p = matchProblem(problems, { kind: 'wrong_rating', ref: '300000002', name: 'Lower Lord', x: 0, y: 0 });
    expect(p).toMatchObject({ kind: 'wrong_rating', people: 2 });
    expect(matchProblem(problems, { kind: 'wrong_rating', ref: '', name: 'lower lord', x: 3000, y: 0 })).toBe(p);   // by name
    expect(matchProblem(problems, { kind: 'not_real', ref: '300000001', name: 'Lower Lord', x: 0, y: 0 })).toBeNull();
    expect(matchProblem(problems, { kind: 'missing', ref: '300000001', name: 'Lower Lord', x: 5050, y: 5040 })).toMatchObject({ kind: 'missing', people: 2 });
    expect(matchProblem(problems, { kind: 'missing', ref: '', name: '', x: 5600, y: 5000 })).toBeNull();
    // and the server agrees: a report the phone matched joins that problem
    const joined = scoreProblems([...reports, rep({ kind: 'wrong_rating', ref: '', name: 'lower lord', x: 3000, dev: 'e', should: 2 })], null, NOW);
    expect(joined.find((q) => q.kind === 'wrong_rating').people).toBe(3);
  });

  it('lists every known problem a reply from the pin would answer, and the server counts those replies', () => {
    const at = problemsAt(problems, { ref: '300000001', name: 'Lower Lord', x: 0, y: 0 });
    expect(at.map((q) => q.kind)).toEqual(['wrong_rating']);
    expect(problemsAt(problems, { ref: '', name: '', x: 5050, y: 5000 }).map((q) => q.kind)).toEqual(['missing']);
    expect(problemsAt(problems, { ref: '', name: '', x: 0, y: 9000 })).toEqual([]);
    const after = scoreProblems([...reports, rep({ kind: 'fixed', about: 'wrong_rating', ref: '300000001', name: 'Lower Lord', at: NOW, dev: 'f' })], null, NOW);
    expect(after.find((q) => q.kind === 'wrong_rating').parts.replies).toBe(-1);
  });

  it('does not count this phone as "another skier" when it sent the report itself', () => {
    const p = problems.find((q) => q.kind === 'wrong_rating');
    expect(sentByMe([{ kind: 'wrong_rating', ref: '300000001', name: 'Lower Lord', x: 0, y: 0, at: NOW - DAY }], p, undefined, NOW)).toBe(true);
    expect(sentByMe([{ kind: 'wrong_rating', ref: '300000001', name: 'Lower Lord', x: 0, y: 0, at: NOW - 70 * DAY }], p, undefined, NOW)).toBe(false);
    expect(sentByMe([], p, undefined, NOW)).toBe(false);
    expect(joins(null, { kind: 'missing' })).toBe(false);
  });

  describe('what a report or quick reply adds', () => {
    const spot = { x: 100, y: 0 }, on = { t: { id: 7 } };
    const ctx = (o = {}) => ({ dev: 'a'.repeat(32), me: { x: 0, y: 4, t: NOW - 60000, inBounds: true }, simulated: false, build: 'b1', toLatLon: () => [44.5, -72.7], ...o });
    it('a report: how far the phone was to the nearest 10 m, the run on this map, the spot', () => {
      expect(reportExtras(spot, on, ctx(), NOW)).toEqual({ dev: 'a'.repeat(32), near: 100, run: 7, build: 'b1', lat: 44.5, lon: -72.7 });
    });
    it('no distance from a simulated, old, off-map or missing position, for a report or a reply', () => {
      const me = ctx().me;
      for (const o of [{ simulated: true }, { me: { ...me, t: NOW - 600000 } }, { me: { ...me, inBounds: false } }, { me: null }]) {
        expect(reportExtras(spot, on, ctx(o), NOW)).not.toHaveProperty('near');
        expect(replyExtras(spot, on, ctx(o), NOW)).not.toHaveProperty('near');
      }
    });
    it('a reply is the same without the run number', () => {
      const { run, ...rest } = reportExtras(spot, on, ctx(), NOW);
      expect(run).toBe(7);
      expect(replyExtras(spot, on, ctx(), NOW)).toEqual(rest);
    });
    it('a spot off the runs, or a map without a projection, leaves those parts out', () => {
      expect(reportExtras(spot, null, ctx({ me: null, toLatLon: () => { throw new Error('no projection'); } }), NOW)).toEqual({ dev: 'a'.repeat(32) });
    });
  });
});

describe('scoring reads the newest reports (#211)', () => {
  it('keeps the newest 5,000 when there are more, not the oldest', async () => {
    // node:sqlite through require: Vite would strip the node: prefix of an import
    const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
    const { ResortLog } = await import('../worker/stores.js');
    const db = new DatabaseSync(':memory:');
    const sql = { exec: (q, ...a) => (a.length || !q.includes(';') ? db.prepare(q).all(...a) : (db.exec(q), [])) };
    const log = new ResortLog({ storage: { sql, getAlarm: async () => null, setAlarm: async () => {} } }, {});
    const now = Date.now();
    db.exec('BEGIN');
    const ins = db.prepare('INSERT INTO reports (at, kind, x, y, ref, name, text) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (let i = 0; i < 5100; i++) ins.run(now - 1000 + i * 0.1, 'not_real', 1, 2, '', '', '');
    db.exec('COMMIT');
    const got = log.scoringReports(now + 1000);
    expect(got).toHaveLength(5000);
    expect(Math.max(...got.map((r) => r.id))).toBe(5100);
    expect(Math.min(...got.map((r) => r.id))).toBe(101);
  });
});

describe('run counts are kept for the live map build only: a rebuild renumbers the runs (#326)', () => {
  const OLD = 'a'.repeat(12), NEW = 'b'.repeat(12), MADE_UP = 'f'.repeat(12);
  const skied = (t, build, run, n, live = build) => { for (let i = 0; i < n; i++) addSummary(t, { build, runs: new Set([run]), cells: new Set() }, live); return t; };
  const heat = publicTotals(skied({ days: 0, old: 0, runs: {}, cells: {} }, OLD, 7, 80));

  it('the phone\'s stamp is kept on a summary and a report, and anything else is dropped', () => {
    const body = { resort: 'stowe', key: '0'.repeat(32), day: '2026-11-20', runs: [7], cells: [] };
    expect(cleanSummary({ ...body, build: NEW }).build).toBe(NEW);
    expect(cleanSummary({ ...body, build: '<script>' }).build).toBe('');
    expect(cleanSummary(body).build).toBe('');
    expect(cleanReport({ resort: 'stowe', kind: 'not_real', x: 1, y: 2, run: 7, build: NEW }).report.build).toBe(NEW);
    expect(cleanReport({ resort: 'stowe', kind: 'not_real', x: 1, y: 2, run: 7 }).report.build).toBe('');
  });

  it('a run number on the new map never reads the old map\'s count', () => {
    expect(runCounts(heat, OLD)).toEqual({ days: 80, runs: { 7: 80 } });
    expect(runCounts(heat, NEW)).toEqual({ days: 0, runs: {} });
    expect(runCounts(heat)).toEqual({ days: 0, runs: {} });
    expect(heat.days).toBe(80);
    expect([hasRunCounts(heat), hasRunCounts({ runs: { 1: 5 } }), hasRunCounts(publicTotals({ days: 3, runs: {}, cells: {} })), hasRunCounts(null)]).toEqual([true, true, false, false]);
    expect(scoreProblems([rep({ dev: 'a', run: 7, build: OLD })], heat, NOW, OLD)[0].parts.gps).toBe(CONFIDENCE.skiedPoints);
    const rebuilt = scoreProblems([rep({ dev: 'a', run: 7, build: NEW })], heat, NOW, NEW)[0];
    expect(rebuilt).toMatchObject({ build: NEW, runs: [7], parts: { gps: 0 } });
    expect(rebuilt.why.join(' ')).toMatch(/too few ski days/);
  });

  it('only summaries stamped with the live build add run counts; other stamps add their day only', () => {
    const t = skied(skied(skied({ days: 0, old: 0, runs: {}, cells: {} }, OLD, 7, 9), MADE_UP, 7, 50, OLD), '', 7, 4, OLD);
    expect(publicTotals(t, 1)).toMatchObject({ days: 63, builds: { '': { days: 4, runs: {} }, [OLD]: { days: 9, runs: { 7: 9 } } } });
    expect(Object.keys(t.builds)).toEqual([OLD]);
  });

  it('"nobody skis it" needs enough ski days on the live build, not at the mountain in all', () => {
    const both = publicTotals(skied(skied({ days: 0, old: 0, runs: {}, cells: {} }, OLD, 8, 80), NEW, 8, CONFIDENCE.absenceMinDays));
    expect(scoreProblems([rep({ dev: 'a', run: 7, build: NEW })], both, NOW, NEW)[0].parts.gps).toBe(CONFIDENCE.absencePoints);
    expect(scoreProblems([rep({ dev: 'a', run: 7, build: OLD })], both, NOW, NEW)[0].parts.gps).toBe(0);
  });

  it('a newer report carrying a made-up stamp leaves the live build\'s evidence unchanged', () => {
    const alone = scoreProblems([rep({ dev: 'a', ref: '500', run: 7, build: OLD, at: NOW - 3 * DAY })], heat, NOW, OLD)[0];
    const p = scoreProblems([rep({ dev: 'a', ref: '500', run: 7, build: OLD, at: NOW - 3 * DAY }), rep({ dev: 'b', ref: '500', run: 9, build: MADE_UP })], heat, NOW, OLD)[0];
    expect(p).toMatchObject({ build: OLD, runs: [7], parts: { gps: alone.parts.gps } });
    expect(p.parts.gps).toBe(CONFIDENCE.skiedPoints);
    expect(p.parts.reports).toBeGreaterThan(alone.parts.reports);
  });

  it('a report sent without a stamp counts as a report but adds no GPS evidence when the live map has a stamp', () => {
    const legacy = publicTotals(skied({ days: 0, old: 0, runs: {}, cells: {} }, '', 7, 80));
    const p = scoreProblems([rep({ dev: 'a', run: 7 })], legacy, NOW, OLD)[0];
    expect(p).toMatchObject({ runs: [], parts: { gps: 0 } });
    expect(p.parts.reports).toBeGreaterThan(0);
    expect(p.why.join(' ')).toMatch(/too few ski days on this build/);
    expect(scoreProblems([rep({ dev: 'a', run: 7 })], legacy, NOW, '')[0].parts.gps).toBe(CONFIDENCE.skiedPoints);
  });

  const store = (live) => {
    const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
    const db = new DatabaseSync(':memory:');
    const sql = { exec: (q, ...a) => (a.length || !q.includes(';') ? db.prepare(q).all(...a) : (db.exec(q), [])) };
    const MAPS = {
      head: vi.fn(async () => { if (live.down) throw new Error('R2 down'); return live.etag ? { etag: live.etag } : null; }),
      get: vi.fn(async () => (live.gone ? null : { json: async () => ({ build: live.build }) })),
    };
    const ASSETS = { fetch: vi.fn(async () => ({ ok: !!live.served, json: async () => ({ build: live.served }) })) };
    return { MAPS, ASSETS, log: new ResortLog({ storage: { sql, getAlarm: async () => 1, setAlarm: async () => {} } }, { MAPS, ASSETS }) };
  };

  it('made-up stamps sent through the real store never push out the live build\'s counts', async () => {
    const { log } = store({ etag: 'e1', build: OLD });
    const today = new Date().toISOString().slice(0, 10);
    let k = 0;
    const send = async (build, n) => { for (let i = 0; i < n; i++, k++) await log.addDay(cleanSummary({ resort: 'stowe', key: String(k).padStart(32, '0'), day: today, build, runs: [3], cells: [] }), 'net' + k); };
    await send(OLD, K_ANON);
    for (let i = 0; i < 20; i++) await send(String(i).padStart(12, '0'), 1);
    await send(undefined, 2);
    await log.alarm();
    expect(log.heat()).toMatchObject({ days: K_ANON + 22, builds: { '': { days: 2, runs: {} }, [OLD]: { days: K_ANON, runs: { 3: K_ANON } } } });
    expect(Object.keys(log.load().builds)).toEqual([OLD]);
    log.addReport({ at: Date.now(), kind: 'not_real', x: 1, y: 2, ref: '', name: '', text: '', run: 3, build: OLD }, 'net');
    expect((await log.problems('stowe')).problems[0]).toMatchObject({ build: OLD, runs: [3], parts: { gps: CONFIDENCE.skiedPoints } });
  });

  it('asks R2 for the live build at most once an hour and reads the file only when its etag changes', async () => {
    const live = { etag: 'e1', build: OLD };
    const { MAPS, log } = store(live);
    const t0 = Date.UTC(2026, 11, 1, 12);
    expect(await log.liveBuild('stowe', t0)).toBe(OLD);
    live.build = NEW;
    expect(await log.liveBuild('stowe', t0 + LIVE_BUILD_TTL_MS - 1)).toBe(OLD);
    expect([MAPS.head.mock.calls.length, MAPS.get.mock.calls.length]).toEqual([1, 1]);
    expect(await log.liveBuild('stowe', t0 + LIVE_BUILD_TTL_MS)).toBe(OLD);
    expect([MAPS.head.mock.calls.length, MAPS.get.mock.calls.length]).toEqual([2, 1]);
    live.etag = 'e2';
    expect(await log.liveBuild('stowe', t0 + 2 * LIVE_BUILD_TTL_MS)).toBe(NEW);
    expect([MAPS.head.mock.calls.length, MAPS.get.mock.calls.length]).toEqual([3, 2]);
    expect(MAPS.head).toHaveBeenCalledWith('data/stowe/resort.json');
    live.build = 'not a stamp';
    live.etag = 'e3';
    expect(await log.liveBuild('stowe', t0 + 3 * LIVE_BUILD_TTL_MS)).toBe('');
    expect(MAPS.head).toHaveBeenCalledTimes(4);
  });

  it('reads the stamp of a mountain not in R2 from the served resort.json, at most once an hour', async () => {
    const live = { served: OLD };
    const { MAPS, ASSETS, log } = store(live);
    const t0 = Date.UTC(2026, 11, 1, 12);
    expect(await log.liveBuild('jay-peak', t0)).toBe(OLD);
    expect(await log.liveBuild('jay-peak', t0 + LIVE_BUILD_TTL_MS - 1)).toBe(OLD);
    expect(ASSETS.fetch).toHaveBeenCalledTimes(1);
    expect(ASSETS.fetch.mock.calls[0][0].url).toMatch(/\/data\/jay-peak\/resort\.json$/);
    expect(MAPS.head).not.toHaveBeenCalled();
    live.served = NEW;
    expect(await log.liveBuild('jay-peak', t0 + LIVE_BUILD_TTL_MS)).toBe(NEW);
  });

  it('after a failed read keeps the last stamp and asks again only after LIVE_BUILD_RETRY_MS', async () => {
    const live = { etag: 'e1', build: OLD };
    const { MAPS, log } = store(live);
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t0 = Date.UTC(2026, 11, 1, 12);
    expect(await log.liveBuild('stowe', t0)).toBe(OLD);
    live.down = true;
    let t = t0 + LIVE_BUILD_TTL_MS;
    expect(await log.liveBuild('stowe', t)).toBe(OLD);
    expect(await log.liveBuild('stowe', t + LIVE_BUILD_RETRY_MS - 1)).toBe(OLD);
    expect(MAPS.head).toHaveBeenCalledTimes(2);
    live.down = false;
    live.etag = 'e2';
    live.gone = true;
    t += LIVE_BUILD_RETRY_MS;
    expect(await log.liveBuild('stowe', t)).toBe(OLD);
    expect(await log.liveBuild('stowe', t + LIVE_BUILD_RETRY_MS - 1)).toBe(OLD);
    expect([MAPS.head.mock.calls.length, MAPS.get.mock.calls.length]).toEqual([3, 2]);
    live.gone = false;
    live.build = NEW;
    t += LIVE_BUILD_RETRY_MS;
    expect(await log.liveBuild('stowe', t)).toBe(NEW);
    expect(await log.liveBuild('stowe', t + LIVE_BUILD_TTL_MS - 1)).toBe(NEW);
    expect(MAPS.head).toHaveBeenCalledTimes(4);
    expect(err).toHaveBeenCalledWith('live map build not read', 'stowe', 'R2 down');
    err.mockRestore();
  });
});
