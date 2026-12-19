// Family groups (#534, docs/FAMILY_SHARING_PLAN.md): the parent's consent and its confirmation email ("email plus" under
// COPPA: the parent agrees in the app while signed in with their own email, and a day later gets this email, which they
// can use to withdraw). Pure text here; the store that keeps the record is Accounts in worker/stores.js.
import { FAMILY_NOTICE, FAMILY_NOTICE_V, FAMILY_CONFIRM_MS } from '../src/familynotice.js';

export { FAMILY_NOTICE_V };
/** A failed confirmation email is tried again this much later, at most this many times. */
export const CONFIRM_RETRY_MS = 60 * 60 * 1000;
export const CONFIRM_TRIES = 24;

/** The delay before the confirmation email: FAMILY_CONFIRM_MS, or the store's setting (the test site: minutes). */
export function confirmDelay(env) {
  const ms = Number(env?.FAMILY_CONFIRM_MS);
  return Number.isFinite(ms) && ms >= 60e3 && ms <= 3 * 864e5 ? ms : FAMILY_CONFIRM_MS;
}

/** Which mail settings the confirmation goes out with, or null: the live site's own, or the test site's (only to its
 *  testers, `only`). */
export function confirmMail(env) {
  if (env?.FAMILY_MAIL) return env.FAMILY_MAIL;
  return env?.RESEND_API_KEY && env?.MAIL_FROM ? { key: env.RESEND_API_KEY, from: env.MAIL_FROM } : null;
}

/** The email that confirms the consent, with the link that withdraws it. */
export function confirmEmail(at, v, link) {
  const when = new Date(at).toUTCString().replace(' GMT', ' UTC');
  const notice = FAMILY_NOTICE.points.map(([h, p]) => `${h}\n${p}`).join('\n\n');
  return {
    subject: 'Please confirm: your child in your SkiWithMe groups',
    text: [
      `On ${when} you agreed in SkiWithMe, signed in with this email address, that a child under 13 may join groups you start, with their location shown to you only.`,
      '',
      'If that was you and you are happy with it, there is nothing to do.',
      '',
      `If it was not you, or you have changed your mind, withdraw your consent here: ${link}`,
      'Withdrawing ends your family groups at once and deletes your child\'s nickname and location.',
      '',
      `What you agreed to (notice version ${v}):`,
      '',
      notice,
      '',
      'SkiWithMe is a guide, not a substitute for supervision, resort signs and ski patrol. Questions: hello@builtbyroger.app',
      'Built By Roger LLC',
    ].join('\n'),
  };
}

/** The small pages behind the email's link (a tap first, so an email scanner opening the link withdraws nothing). */
export function withdrawBody(state, token = '') {
  const safeToken = /^[0-9a-f]{64}$/.test(token) ? token : '';
  return {
    ask: `<h1>Withdraw your consent?</h1><p>Your child will no longer be able to join your SkiWithMe groups. Any family group you started ends now, and your child's nickname and location are deleted.</p><form method="post" action="/api/family/withdraw"><input type="hidden" name="t" value="${safeToken}"><button>Withdraw my consent</button></form><p><a href="/">Not now</a></p>`,
    done: '<h1>Consent withdrawn</h1><p>Your family groups have ended and everything about your child has been deleted. To add a child again later, start a new group in the app and agree to the notice again.</p><p><a href="/">Open SkiWithMe</a></p>',
    gone: '<h1>Nothing to withdraw</h1><p>This consent was already withdrawn, or the account was deleted. Nothing about your child is kept. Questions: hello@builtbyroger.app</p><p><a href="/">Open SkiWithMe</a></p>',
  }[state];
}
