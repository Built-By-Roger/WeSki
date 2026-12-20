// Sending one email through Resend (the sign-in mail account): the Worker (worker/index.js) and the Accounts store
// (worker/stores.js, the family consent confirmation) both use it.
import { count, reportError } from './usage.js';

/** Send one email through Resend (the sign-in mail account). Returns true when Resend accepted it. */
export async function sendMail(env, to, mail, ctx, force = false) {
  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: mail.subject, text: mail.text, html: mail.html }),
    });
  } catch (e) {
    reportError(env, ctx, 'resend', 'unreachable', { message: e?.message }, { force });
    return false;
  }
  if (res.ok) { count('out:resend'); return true; }
  const why = await res.json().catch(() => null);
  reportError(env, ctx, 'resend', 'refused', { status: res.status, code: why?.name || null, message: why?.message || null }, { force: force || res.status !== 429 });
  return false;
}

