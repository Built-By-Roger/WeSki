// Calls to Paddle's server API (the PADDLE_API_KEY secret): upgrading a Season Pass to Crew, and cancelling a
// website subscription when its account is deleted (#209).

/** Paddle's server API (needs the PADDLE_API_KEY secret): the live or sandbox address by PADDLE_ENV. */
export const paddleApi = (env, path, method = 'GET', body) => fetch(`${env.PADDLE_ENV === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com'}${path}`, {
  method, headers: { authorization: `Bearer ${env.PADDLE_API_KEY}`, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
}).catch(() => null);

/** Cancel a website subscription at once (account deletion, #209). True when Paddle cancelled it, or it was already
 *  cancelled; false when it could not be done (no PADDLE_API_KEY, Paddle unreachable or refusing). */
export async function cancelPaddleSub(env, sub) {
  if (!env.PADDLE_API_KEY || !/^sub_[a-z0-9]+$/i.test(sub)) return false;
  const path = `/subscriptions/${encodeURIComponent(sub)}`;
  const res = await paddleApi(env, `${path}/cancel`, 'POST', { effective_from: 'immediately' });
  if (res?.ok) return true;
  // already cancelled (Paddle then refuses to cancel again): look before giving up
  const got = await paddleApi(env, path);
  if (!got?.ok) return false;
  try { return (await got.json())?.data?.status === 'canceled'; } catch { return false; }
}
