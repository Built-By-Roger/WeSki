// Sending one email: through Resend (the sign-in mail account), and through Brevo when Resend refuses because a limit
// is reached, cannot be reached, or fails on its side (#625). The Worker (worker/index.js) and the Accounts store
// (worker/stores.js, the family consent confirmation) both use it. Each sender needs its key: without RESEND_API_KEY
// and MAIL_FROM nothing is sent, and without BREVO_API_KEY there is no second try.
import { count, reportError } from './usage.js';

/** "SkiWithMe <signin@x>" → {name, email}. */
export function parseFrom(from) {
  const m = /^\s*(.*?)\s*<([^<>\s]+@[^<>\s]+)>\s*$/.exec(String(from || ''));
  return m ? { name: m[1].replace(/^"|"$/g, '') || undefined, email: m[2] } : { email: String(from || '').trim() };
}

/** Send through Brevo's transactional API (free plan: 300 emails a day). Returns true when Brevo accepted it. */
export async function sendBrevo(env, to, mail, ctx, force = false) {
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) return false;
  const sender = parseFrom(env.MAIL_FROM);
  let res;
  try {
    res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json', 'user-agent': 'weski-build' },
      body: JSON.stringify({ sender, to: [{ email: to }], subject: mail.subject, textContent: mail.text, ...(mail.html ? { htmlContent: mail.html } : {}) }),
    });
  } catch (e) {
    reportError(env, ctx, 'brevo', 'unreachable', { message: e?.message }, { force });
    return false;
  }
  if (res.ok) { count('out:brevo'); return true; }
  const why = await res.json().catch(() => null);
  reportError(env, ctx, 'brevo', 'refused', { status: res.status, code: why?.code || null, message: why?.message || null }, { force: force || res.status !== 429 });
  return false;
}

/** Send one email: Resend first, Brevo when Resend is over a limit (429), unreachable or failing (5xx). A refusal of the
 *  email itself (a bad address, 4xx) is not sent again elsewhere. Returns true when one of them accepted it. */
export async function sendMail(env, to, mail, ctx, force = false) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return false;
  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: mail.subject, text: mail.text, html: mail.html }),
    });
  } catch (e) {
    reportError(env, ctx, 'resend', 'unreachable', { message: e?.message }, { force });
    return sendBrevo(env, to, mail, ctx, force);
  }
  if (res.ok) { count('out:resend'); return true; }
  const why = await res.json().catch(() => null);
  reportError(env, ctx, 'resend', 'refused', { status: res.status, code: why?.name || null, message: why?.message || null }, { force: force || res.status !== 429 });
  if (res.status === 429 || res.status >= 500) return sendBrevo(env, to, mail, ctx, force);
  return false;
}
