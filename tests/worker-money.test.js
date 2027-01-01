// Money and mail paths that fail (#316): each refusal is logged with its reason, never personal data, and counted as
// err:paddle, err:resend or err:google for the daily usage check. Paddle, Resend and Google are stand-ins here.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createHmac } from 'node:crypto';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
vi.mock('../worker/paddleips.js', () => ({ paddleIps: vi.fn(async () => ['paddle']), ipAllowed: (ip) => ip === '1.2.3.4' }));
vi.mock('../worker/google.js', async (orig) => ({ ...(await orig()), lookUp: vi.fn(), confirm: vi.fn() }));
vi.mock('../worker/digest.js', async (orig) => ({ ...(await orig()), runDigest: vi.fn(async () => ({ sent: 0 })) }));

const mod = await import('../worker/index.js');
const worker = mod.default;
const { paddleIps } = await import('../worker/paddleips.js');
const google = await import('../worker/google.js');
const { flush } = await import('../worker/usage.js');
const digest = await import('../worker/digest.js');

const SECRET = 'whsec_test';
const PRICES = JSON.stringify({ pri_day: 'day' });

function fakeEnv(over = {}) {
  const usage = [], calls = [];
  const store = new Proxy({ addUsage: async (day, batch) => { usage.push(batch); } }, {
    get: (t, k) => t[k] || (k === 'then' ? undefined : async (...a) => { calls.push([k, ...a]); return over.answers?.[k] ?? { ok: true }; }),
  });
  return {
    usage, calls,
    counted: (key) => usage.reduce((n, b) => n + (b[key] || 0), 0),
    env: { ACCOUNTS: { idFromName: (n) => n, get: () => store }, PADDLE_WEBHOOK_SECRET: SECRET, PADDLE_PRICES: PRICES, ...over.env },
  };
}
const ctx = { waitUntil() {} };
const call = (env, path, init) => worker.fetch(new Request(`https://app.test${path}`, init), env, ctx);

const signed = (body, { ip = '1.2.3.4', secret = SECRET } = {}) => {
  const ts = Math.floor(Date.now() / 1000);
  const h1 = createHmac('sha256', secret).update(`${ts}:${body}`).digest('hex');
  return { method: 'POST', body, headers: { 'cf-connecting-ip': ip, 'paddle-signature': `ts=${ts};h1=${h1}` } };
};
const purchase = (price) => JSON.stringify({
  event_id: 'evt_1', event_type: 'transaction.completed', occurred_at: new Date().toISOString(),
  data: { id: 'txn_1', custom_data: { account: 'acc1' }, billed_at: new Date().toISOString(), items: [{ price: { id: price } }] },
});

let logs;
beforeEach(() => { logs = vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { logs.mockRestore(); vi.unstubAllGlobals(); });
const logged = () => logs.mock.calls.map((a) => a.join(' ')).join('\n');

describe('a plan with an older price id kept for its subscribers', () => {
  it('the upgrade to Crew asks Paddle for the same price as the checkout', async () => {
    const f = fakeEnv({ answers: { seasonToUpgrade: { sub: 'sub_1' } }, env: { PADDLE_API_KEY: 'k', PADDLE_CLIENT_TOKEN: 'live_x', PADDLE_PRICES: JSON.stringify({ pri_old: 'crew', pri_new: 'crew' }) } });
    const asked = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', asked);
    expect((await call(f.env, '/api/pass/upgrade', { method: 'POST' })).status).toBe(200);
    const checkout = (await (await call(f.env, '/api/config')).json()).paddle.prices.crew;
    expect(JSON.parse(asked.mock.calls[0][1].body).items[0].price_id).toBe(checkout);
    expect(checkout).toBe('pri_new');
  });
});

describe('Paddle purchase messages (#316)', () => {
  const cases = [
    ['address list unavailable', 503, 'err:paddle', false, () => { paddleIps.mockResolvedValueOnce(null); return signed(purchase('pri_day')); }],
    ['address not allowed', 403, 'paddle:refused-ip', false, () => signed(purchase('pri_day'), { ip: '9.9.9.9' })],
    ['bad signature', 401, 'err:paddle', false, () => signed(purchase('pri_day'), { secret: 'other' })],
    ['unreadable body', 400, 'err:paddle', true, () => signed('{not json')],
  ];
  for (const [reason, status, key, writesAtOnce, init] of cases) {
    it(`"${reason}" is answered ${status}, logged and counted as ${key}${writesAtOnce ? ' at once' : ' with the batched count'}`, async () => {
      const f = fakeEnv();
      const res = await call(f.env, '/api/paddle/webhook', init());
      expect(res.status).toBe(status);
      expect(logged()).toContain('paddle failed');
      expect(logged()).toContain(reason);
      expect(f.usage.length > 0).toBe(writesAtOnce);
      flush(f.env, null, { force: true });
      expect(f.counted(key)).toBe(1);
      if (key !== 'err:paddle') expect(f.counted('err:paddle')).toBe(0);
      expect(f.calls.map((c) => c[0])).not.toContain('applyPurchase');
    });
  }

  it('a purchase naming a price the server does not know is answered 500 and not recorded, so Paddle retries it', async () => {
    const f = fakeEnv();
    const res = await call(f.env, '/api/paddle/webhook', signed(purchase('pri_new')));
    expect(res.status).toBe(500);
    expect(logged()).toContain('unknown price');
    expect(logged()).toContain('pri_new');
    expect(f.counted('err:paddle')).toBe(1);
    expect(f.calls.map((c) => c[0])).not.toContain('applyPurchase');
  });

  it('a purchase with a known price is applied and counts no failure', async () => {
    const f = fakeEnv();
    const res = await call(f.env, '/api/paddle/webhook', signed(purchase('pri_day')));
    expect(res.status).toBe(200);
    expect(f.calls.find((c) => c[0] === 'applyPurchase')).toMatchObject(['applyPurchase', 'evt_1', { plan: 'day', account: 'acc1' }]);
    expect(f.counted('err:paddle')).toBe(0);
  });

  it('an approved full refund is recorded as a refund of that transaction, never as a purchase (#322)', async () => {
    const f = fakeEnv();
    const at = '2026-12-01T10:00:00Z';
    const refund = JSON.stringify({
      event_id: 'evt_2', event_type: 'adjustment.created', occurred_at: at,
      data: { id: 'adj_1', action: 'refund', type: 'full', status: 'approved', transaction_id: 'txn_1' },
    });
    const res = await call(f.env, '/api/paddle/webhook', signed(refund));
    expect(res.status).toBe(200);
    expect(f.calls.find((c) => c[0] === 'applyRefund')).toEqual(['applyRefund', 'evt_2', { transaction: 'txn_1', at: Date.parse(at) }]);
    expect(f.calls.map((c) => c[0])).not.toContain('applyPurchase');
  });

  it('a purchase message with an Origin header from elsewhere is still accepted: Paddle is not a browser page (#322)', async () => {
    const f = fakeEnv();
    const init = signed(purchase('pri_day'));
    init.headers.origin = 'https://paddle.example';
    expect((await call(f.env, '/api/paddle/webhook', init)).status).toBe(200);
    expect(f.calls.map((c) => c[0])).toContain('applyPurchase');
  });
});

describe('sign-in emails (#316)', () => {
  const mail = { RESEND_API_KEY: 're_test', MAIL_FROM: 'SkiWithMe <signin@builtbyroger.app>' };
  const start = (f) => call(f.env, '/api/auth/start', { method: 'POST', body: JSON.stringify({ email: 'ski@example.com' }) });

  it('a refusal keeps Resend\'s status and error name in the log, never the address or the code', async () => {
    const f = fakeEnv({ env: mail, answers: { startLogin: { token: 'a'.repeat(64), code: '123456' } } });
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ name: 'validation_error', message: 'You can only send testing emails to your own email address (ski@example.com).' }), { status: 403 }));
    const res = await start(f);
    expect(res.status).toBe(502);
    const text = logged();
    expect(text).toContain('resend failed');
    expect(text).toContain('403');
    expect(text).toContain('validation_error');
    expect(text).not.toContain('ski@example.com');
    expect(text).not.toContain('123456');
    expect(f.counted('err:resend')).toBe(1);
  });

  it('Resend\'s "too many requests" goes with the batched count, written at the next flush', async () => {
    const f = fakeEnv({ env: mail, answers: { startLogin: { token: 'a'.repeat(64), code: '123456' } } });
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ name: 'rate_limit_exceeded' }), { status: 429 }));
    expect((await start(f)).status).toBe(502);
    expect(f.usage).toEqual([]);
    flush(f.env, null, { force: true });
    expect(f.counted('err:resend')).toBe(1);
  });

  it('an unreachable Resend is logged and counted too', async () => {
    const f = fakeEnv({ env: mail, answers: { startLogin: { token: 'a'.repeat(64), code: '123456' } } });
    vi.stubGlobal('fetch', async () => { throw new Error('connection reset'); });
    expect((await start(f)).status).toBe(502);
    expect(logged()).toContain('unreachable');
    flush(f.env, null, { force: true });
    expect(f.counted('err:resend')).toBe(1);
  });
});

describe('Google Play confirmations (#316)', () => {
  const TOKEN = 'abcdefghijklmnop.AO-J1Oz_0123456789';
  const record = { id: 'google:GPA.1', plan: 'day', status: 'active', starts: 1_000_000, ends: 2_000_000, sub: null, account: null, done: false };

  it('a refused confirmation is logged, counted and kept for the daily retry until Google\'s three days end', async () => {
    const f = fakeEnv({ env: { GOOGLE_PLAY_KEY: '{}' } });
    google.lookUp.mockResolvedValueOnce({ record });
    google.confirm.mockResolvedValueOnce(401);
    const res = await call(f.env, '/api/google/purchase', { method: 'POST', body: JSON.stringify({ plan: 'day', token: TOKEN }) });
    expect(res.status).toBe(200);
    await new Promise((r) => setTimeout(r, 0));
    expect(logged()).toContain('google failed');
    expect(logged()).toContain('401');
    expect(logged()).not.toContain(TOKEN);
    expect(f.counted('err:google')).toBe(1);
    expect(f.calls.find((c) => c[0] === 'googleUnconfirmed')).toEqual(['googleUnconfirmed', TOKEN, 'day', record.starts + google.CONFIRM_WINDOW_MS]);
  });

  const sendPurchase = (f) => call(f.env, '/api/google/purchase', { method: 'POST', body: JSON.stringify({ plan: 'day', token: TOKEN }) });

  it('a purchase the app confirms later, or one already confirmed, is taken off the retry list', async () => {
    const f = fakeEnv({ env: { GOOGLE_PLAY_KEY: '{}' } });
    google.confirm.mockClear();
    google.lookUp.mockResolvedValueOnce({ record });
    google.confirm.mockResolvedValueOnce(true);
    expect((await sendPurchase(f)).status).toBe(200);
    google.lookUp.mockResolvedValueOnce({ record: { ...record, done: true } });
    expect((await sendPurchase(f)).status).toBe(200);
    await new Promise((r) => setTimeout(r, 0));
    expect(google.confirm).toHaveBeenCalledTimes(1);
    expect(f.calls.filter((c) => c[0] === 'googleConfirmed')).toEqual([['googleConfirmed', TOKEN], ['googleConfirmed', TOKEN]]);
    expect(f.calls.map((c) => c[0])).not.toContain('googleUnconfirmed');
    expect(f.counted('err:google')).toBe(0);
    google.confirm.mockReset();
  });

  it('the daily job keeps a purchase it could not look up for the next day', async () => {
    const f = fakeEnv({ answers: { googleConfirmDue: { due: [{ token: 'tok-d', plan: 'day' }], expired: 0 } } });
    google.lookUp.mockResolvedValueOnce({ error: 'google' });
    expect(await mod.retryGoogleConfirm({ ...f.env, GOOGLE_PLAY_KEY: '{}' }, ctx, Date.now())).toBe(0);
    expect(logged()).toContain('look-up failed');
    expect(f.calls.map((c) => c[0])).not.toContain('googleConfirmed');
    expect(f.counted('err:google')).toBe(1);
  });

  it('the daily job confirms again, forgets what worked or Google no longer sells, and reports a passed window', async () => {
    const f = fakeEnv({ answers: { googleConfirmDue: { due: [{ token: 'tok-a', plan: 'day' }, { token: 'tok-b', plan: 'day' }, { token: 'tok-c', plan: 'week' }], expired: 1 } } });
    google.lookUp.mockImplementation(async (env, plan, token) => (token === 'tok-c' ? { error: 'not_google' } : { record }));
    google.confirm.mockImplementation(async (env, rec, token) => (token === 'tok-a' ? 500 : true));
    expect(await mod.retryGoogleConfirm({ ...f.env, GOOGLE_PLAY_KEY: '{}' }, ctx, Date.now())).toBe(2);
    expect(f.calls.filter((c) => c[0] === 'googleConfirmed').map((c) => c[1])).toEqual(['tok-b', 'tok-c']);
    expect(logged()).toContain('confirmation window passed');
    expect(f.counted('err:google')).toBe(2);
    google.lookUp.mockReset();
    google.confirm.mockReset();
  });
});

describe('the daily job (#316)', () => {
  const run = async (f) => {
    const jobs = [];
    const jobCtx = { waitUntil: (p) => jobs.push(p) };
    await worker.scheduled({ cron: digest.DIGEST_CRON, scheduledTime: Date.now() }, f.env, jobCtx);
    while (jobs.length) await jobs.shift();
  };
  const daily = (answers = {}, env = {}) => fakeEnv({
    env: { GOOGLE_PLAY_KEY: '{}', ...env },
    answers: { googleDue: [], googleConfirmDue: { due: [{ token: 'tok-x', plan: 'day' }], expired: 0 }, claimReminders: [], ...answers },
  });
  beforeEach(() => flush(fakeEnv().env, null, { force: true }));
  afterEach(() => { google.lookUp.mockReset(); google.confirm.mockReset(); });

  it('retries Google confirmations, counts the finished digest and writes the counts once every job has ended', async () => {
    const f = daily();
    google.lookUp.mockResolvedValue({ record: { id: 'google:GPA.2', plan: 'day', starts: 1, ends: 2, done: false } });
    google.confirm.mockResolvedValue(true);
    await run(f);
    expect(digest.runDigest).toHaveBeenCalled();
    expect(f.calls.filter((c) => c[0] === 'googleConfirmed').map((c) => c[1])).toEqual(['tok-x']);
    expect(f.usage).toEqual([{ 'ok:digest': 1 }]);
  });

  it('a failed digest counts err:digest and no finished run', async () => {
    const f = daily({ googleConfirmDue: { due: [], expired: 0 } });
    digest.runDigest.mockRejectedValueOnce(new Error('resorts unreadable'));
    await run(f);
    expect(logged()).toContain('digest failed');
    expect(f.counted('err:digest')).toBe(1);
    expect(f.counted('ok:digest')).toBe(0);
  });

  it('a renewal reminder Resend refuses is released for tomorrow, not marked as sent', async () => {
    const reminder = { account: 'acc1', email: 'ski@example.com', plan: 'season', renews: Date.now() + 5 * 864e5, amount: 2499, currency: 'USD' };
    const f = daily({ googleConfirmDue: { due: [], expired: 0 }, claimReminders: [reminder] }, { RESEND_API_KEY: 're_test', MAIL_FROM: 'x@y.z' });
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ name: 'validation_error' }), { status: 422 }));
    await run(f);
    expect(f.calls.find((c) => c[0] === 'releaseReminder')).toEqual(['releaseReminder', 'acc1', reminder.renews, 'season']);
    expect(f.counted('err:resend')).toBe(1);
  });

  it('asks Google again about subscriptions near their end and records what it says (#322)', async () => {
    const f = daily({ googleDue: [{ token: 'tok-s', plan: 'season' }], googleConfirmDue: { due: [], expired: 0 } });
    const renewed = { id: 'google:GPA.3', plan: 'season', status: 'active', starts: 1, ends: 3, done: true };
    google.lookUp.mockResolvedValue({ record: renewed });
    await run(f);
    expect(google.lookUp).toHaveBeenCalledWith(expect.anything(), 'season', 'tok-s', expect.any(Function));
    expect(f.calls.find((c) => c[0] === 'googleFromCheck')).toEqual(['googleFromCheck', google.eventId(renewed), renewed]);
  });

  it('a renewal reminder Resend accepts is sent to the account\'s address and not released (#322)', async () => {
    const reminder = { account: 'acc1', email: 'ski@example.com', plan: 'season', renews: Date.now() + 5 * 864e5, amount: 2499, currency: 'USD' };
    const f = daily({ googleConfirmDue: { due: [], expired: 0 }, claimReminders: [reminder] }, { RESEND_API_KEY: 're_test', MAIL_FROM: 'x@y.z' });
    const sent = [];
    vi.stubGlobal('fetch', async (u, init) => { sent.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await run(f);
    expect(sent.map((m) => m.to)).toEqual([['ski@example.com']]);
    expect(f.calls.map((c) => c[0])).not.toContain('releaseReminder');
    expect(f.counted('err:resend')).toBe(0);
  });

  it('the five-minute job runs the forecast steps and none of the daily ones (#322)', async () => {
    const f = daily();
    digest.runDigest.mockClear();
    const steps = [];
    const keeper = {
      ensembleStep: async () => { steps.push('ensemble'); return { action: 'none' }; },
      keep: async (id) => { steps.push('history'); return { id, kept: true }; },
    };
    const env = { ...f.env, FORECASTHIST: { idFromName: (n) => n, get: () => keeper } };
    const jobs = [];
    await worker.scheduled({ cron: '*/5 * * * *', scheduledTime: Date.now() }, env, { waitUntil: (p) => jobs.push(p) });
    await Promise.all(jobs);
    expect(steps.filter((s) => s === 'ensemble')).toHaveLength(1);
    expect(steps).toContain('history');
    expect(digest.runDigest).not.toHaveBeenCalled();
    expect(google.lookUp).not.toHaveBeenCalled();
    expect(f.calls.map((c) => c[0])).not.toContain('claimReminders');
  });
});
