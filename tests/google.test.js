// Google Play purchases from the Android app (worker/google.js): the request to Google and the pass records made
// from its answers. Google itself is a fake here: nothing in these tests leaves the machine.
import { describe, it, expect, beforeEach } from 'vitest';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import {
  GOOGLE_PRODUCT, planOfGoogle, validToken, serviceJwt, accessToken, forgetToken, tokenId, productRecord,
  subscriptionRecord, lookUp, confirm, eventId,
} from '../worker/google.js';
import { SANDBOX_PASS_MS } from '../worker/apple.js';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const KEY = { client_email: 'play@example.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
const env = (over = {}) => ({ GOOGLE_PLAY_KEY: JSON.stringify(KEY), ...over });
const TOKEN = 'abcdefghijklmnop.AO-J1Oz_0123456789';
const D = 864e5;
const now = Date.now();

/** A stand-in for Google: answers the token request, then whatever `answers` holds for the path's ending. */
function google(answers = {}) {
  const calls = [];
  const fetcher = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method || 'GET', auth: init.headers?.authorization });
    if (new URL(url).hostname === 'oauth2.googleapis.com') return new Response(JSON.stringify({ access_token: 'tok-1', expires_in: 3600 }));
    const hit = Object.keys(answers).find((k) => String(url).includes(k));
    if (!hit) return new Response('{}', { status: 404 });
    const a = answers[hit];
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status || 200 });
  };
  return { fetcher, calls };
}
const oneTime = (over = {}) => ({ purchaseState: 0, consumptionState: 0, purchaseTimeMillis: String(now), orderId: 'GPA.1234', obfuscatedExternalAccountId: 'acct-token', ...over });
const subscription = (over = {}) => ({
  subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE', startTime: new Date(now).toISOString(), acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
  lineItems: [{ productId: 'season_pass', expiryTime: new Date(now + 365 * D).toISOString() }],
  externalAccountIdentifiers: { obfuscatedExternalAccountId: 'acct-token' }, ...over,
});

beforeEach(() => forgetToken());

describe('the request to Google', () => {
  it('names each plan\'s product and accepts only token-shaped tokens', () => {
    expect(planOfGoogle('crew_season_pass')).toBe('crew');
    expect(planOfGoogle('something_else')).toBeNull();
    expect(Object.keys(GOOGLE_PRODUCT)).toEqual(['day', 'week', 'season', 'crew']);
    expect(validToken(TOKEN)).toBe(true);
    expect(validToken('short')).toBe(false);
    expect(validToken(`${TOKEN}/../x`)).toBe(false);
    expect(validToken(null)).toBe(false);
  });

  it('signs the token request with the service account\'s key', async () => {
    const jwt = await serviceJwt(KEY, now);
    const [head, body, sig] = jwt.split('.');
    expect(JSON.parse(Buffer.from(body, 'base64url'))).toMatchObject({ iss: KEY.client_email, aud: 'https://oauth2.googleapis.com/token' });
    expect(createVerify('RSA-SHA256').update(`${head}.${body}`).verify(publicKey, Buffer.from(sig, 'base64url'))).toBe(true);
  });

  it('asks for an access token once and keeps it; without a key there is none', async () => {
    const g = google();
    expect(await accessToken(env(), g.fetcher)).toBe('tok-1');
    expect(await accessToken(env(), g.fetcher)).toBe('tok-1');
    expect(g.calls).toHaveLength(1);
    forgetToken();
    expect(await accessToken({}, g.fetcher)).toBeNull();
    expect(await accessToken({ GOOGLE_PLAY_KEY: 'not json' }, g.fetcher)).toBeNull();
  });
});

describe('pass records from Google\'s answers', () => {
  it('a paid Day Pass lasts a day from the purchase and belongs to the account that bought it', () => {
    const r = productRecord('day', 'tok8', oneTime());
    expect(r).toMatchObject({ id: 'google:GPA.1234', plan: 'day', status: 'active', starts: now, ends: now + D, sub: null, account: 'acct-token', done: false });
    expect(r.sandbox).toBeUndefined();
  });

  it('a pending or cancelled purchase, or a subscription plan, gives nothing', () => {
    expect(productRecord('day', 't', oneTime({ purchaseState: 2 }))).toBeNull();
    expect(productRecord('day', 't', oneTime({ purchaseState: 1 }))).toBeNull();
    expect(productRecord('season', 't', oneTime())).toBeNull();
  });

  it('a tester\'s free purchase lasts an hour, unless test passes are allowed their full length', () => {
    expect(productRecord('week', 't', oneTime({ purchaseType: 0 }))).toMatchObject({ sandbox: true, ends: now + SANDBOX_PASS_MS });
    expect(productRecord('week', 't', oneTime({ purchaseType: 0 }), { allowSandbox: true }).ends).toBe(now + 7 * D);
  });

  it('a subscription is one record for its whole life, keeping the token for the daily check', async () => {
    const r = await subscriptionRecord(TOKEN, subscription());
    expect(r).toMatchObject({ id: `google:${await tokenId(TOKEN)}`, plan: 'season', status: 'active', sub: `gplay:${TOKEN}`, account: 'acct-token', done: false, replaces: null });
    expect(r.ends).toBeGreaterThan(now + 365 * D);
    const renewed = await subscriptionRecord(TOKEN, subscription({ lineItems: [{ productId: 'season_pass', expiryTime: new Date(now + 730 * D).toISOString() }] }));
    expect(renewed.id).toBe(r.id);
    expect(eventId(renewed)).not.toBe(eventId(r));
  });

  it('cancelled runs to its end; expired, on hold and paused give no access; pending gives nothing', async () => {
    expect((await subscriptionRecord(TOKEN, subscription({ subscriptionState: 'SUBSCRIPTION_STATE_CANCELED' }))).status).toBe('active');
    for (const s of ['EXPIRED', 'ON_HOLD', 'PAUSED']) {
      const r = await subscriptionRecord(TOKEN, subscription({ subscriptionState: `SUBSCRIPTION_STATE_${s}` }));
      expect(r).toMatchObject({ status: 'expired', revoked: true });
      expect(r.ends).toBeLessThanOrEqual(Date.now());
    }
    expect(await subscriptionRecord(TOKEN, subscription({ subscriptionState: 'SUBSCRIPTION_STATE_PENDING' }))).toBeNull();
    expect(await subscriptionRecord(TOKEN, subscription({ lineItems: [{ productId: 'day_pass', expiryTime: new Date(now + D).toISOString() }] }))).toBeNull();
  });

  it('an upgrade names the subscription it replaced, and a test subscription lasts an hour', async () => {
    const r = await subscriptionRecord(TOKEN, subscription({ linkedPurchaseToken: `${TOKEN}-old`, testPurchase: {}, lineItems: [{ productId: 'crew_season_pass', expiryTime: new Date(now + 365 * D).toISOString() }] }));
    expect(r).toMatchObject({ plan: 'crew', replaces: `google:${await tokenId(`${TOKEN}-old`)}`, sandbox: true });
    expect(r.ends).toBeLessThanOrEqual(now + SANDBOX_PASS_MS + 1000);
  });
});

describe('asking Google about a purchase', () => {
  it('looks a Day Pass up as a product and a Season Pass as a subscription, with the access token', async () => {
    const g = google({ [`products/day_pass/tokens/${TOKEN}`]: { body: oneTime() }, [`subscriptionsv2/tokens/${TOKEN}`]: { body: subscription() } });
    expect((await lookUp(env(), 'day', TOKEN, g.fetcher)).record.plan).toBe('day');
    expect((await lookUp(env(), 'season', TOKEN, g.fetcher)).record.plan).toBe('season');
    expect(g.calls.filter((c) => c.url.includes('androidpublisher')).every((c) => c.auth === 'Bearer tok-1')).toBe(true);
  });

  it('the plan Google names wins over the one the phone names', async () => {
    const g = google({ [`subscriptionsv2/tokens/${TOKEN}`]: { body: subscription({ lineItems: [{ productId: 'crew_season_pass', expiryTime: new Date(now + 365 * D).toISOString() }] }) } });
    expect((await lookUp(env(), 'season', TOKEN, g.fetcher)).record.plan).toBe('crew');
  });

  it('says what went wrong: no key, a token Google does not know, Google failing', async () => {
    expect(await lookUp({}, 'day', TOKEN, google().fetcher)).toEqual({ error: 'not_configured' });
    expect(await lookUp(env(), 'day', TOKEN, google().fetcher)).toEqual({ error: 'not_google' });
    expect(await lookUp(env(), 'day', 'bad token', google().fetcher)).toEqual({ error: 'not_google' });
    expect(await lookUp(env(), 'nothing', TOKEN, google().fetcher)).toEqual({ error: 'not_google' });
    expect(await lookUp(env(), 'day', TOKEN, google({ 'products/day_pass': { status: 500, body: {} } }).fetcher)).toEqual({ error: 'google' });
    expect(await lookUp(env(), 'day', TOKEN, google({ 'products/day_pass': { body: oneTime({ purchaseState: 2 }) } }).fetcher)).toEqual({ error: 'not_google' });
  });

  it('confirms delivery: a Day Pass is consumed, a Season Pass acknowledged, and neither twice', async () => {
    const g = google({ ':consume': { status: 200 }, ':acknowledge': { status: 204 } });
    const day = productRecord('day', 't', oneTime());
    const season = await subscriptionRecord(TOKEN, subscription());
    expect(await confirm(env(), day, TOKEN, g.fetcher)).toBe(true);
    expect(await confirm(env(), season, TOKEN, g.fetcher)).toBe(true);
    const posts = g.calls.filter((c) => c.method === 'POST' && c.url.includes('androidpublisher')).map((c) => c.url);
    expect(posts[0]).toContain(`purchases/products/day_pass/tokens/${TOKEN}:consume`);
    expect(posts[1]).toContain(`purchases/subscriptions/season_pass/tokens/${TOKEN}:acknowledge`);
    expect(await confirm(env(), { ...day, done: true }, TOKEN, g.fetcher)).toBe(false);
    expect(g.calls.filter((c) => c.method === 'POST' && c.url.includes('androidpublisher'))).toHaveLength(2);
  });
});
