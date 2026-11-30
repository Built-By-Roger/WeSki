// Cancelling a website subscription through Paddle's API when an account is deleted (#209). No real request is made.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cancelPaddleSub } from '../worker/paddleapi.js';

const env = { PADDLE_API_KEY: 'pdl_test', PADDLE_ENV: 'sandbox' };
const answer = (status, body = {}) => new Response(JSON.stringify(body), { status });

afterEach(() => vi.unstubAllGlobals());

describe('cancelPaddleSub', () => {
  it('asks Paddle to cancel at once, with the secret key, on the sandbox or live address', async () => {
    const fetch = vi.fn(async () => answer(200, { data: { status: 'canceled' } }));
    vi.stubGlobal('fetch', fetch);
    expect(await cancelPaddleSub(env, 'sub_01abc')).toBe(true);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://sandbox-api.paddle.com/subscriptions/sub_01abc/cancel');
    expect(init.method).toBe('POST');
    expect(init.headers.authorization).toBe('Bearer pdl_test');
    expect(JSON.parse(init.body)).toEqual({ effective_from: 'immediately' });
    await cancelPaddleSub({ ...env, PADDLE_ENV: 'production' }, 'sub_01abc');
    expect(fetch.mock.calls[1][0]).toBe('https://api.paddle.com/subscriptions/sub_01abc/cancel');
  });

  it('counts a subscription Paddle already cancelled as done', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => (url.endsWith('/cancel') ? answer(400, { error: { code: 'subscription_locked' } }) : answer(200, { data: { status: 'canceled' } }))));
    expect(await cancelPaddleSub(env, 'sub_01abc')).toBe(true);
  });

  it('reports failure when Paddle refuses, cannot be reached, or the key is missing', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => (url.endsWith('/cancel') ? answer(500) : answer(200, { data: { status: 'active' } }))));
    expect(await cancelPaddleSub(env, 'sub_01abc')).toBe(false);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await cancelPaddleSub(env, 'sub_01abc')).toBe(false);
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect(await cancelPaddleSub({}, 'sub_01abc')).toBe(false);
    expect(await cancelPaddleSub(env, 'apple:123')).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
});
