// Accounts, passes and payments: the pure logic (no Cloudflare APIs), so it can be unit tested.
//
// Security model (see docs/PAID_TIER.md):
// - Sign-in is by a one-time link sent to the email address; nobody chooses or stores a password.
// - A session is a random 256-bit value in an HttpOnly, Secure cookie. The server keeps only its SHA-256 hash.
// - What an account may use is decided only on the server, from payments reported by Paddle's webhook, whose
//   signature (HMAC-SHA256 with a secret only Paddle and the server know) is checked. Nothing the phone sends can
//   grant a pass.
// - Paid features that live on the server (the later forecast days, powder alerts) check the pass there.
//   Features that run only on the phone (spoken directions, costumes, the full Forecast, downloading mountains ahead of time) can
//   be unlocked by someone who edits the app's code; see "How the pass is enforced" in docs/PAID_TIER.md.

// THE ONE PLACE FOR PRICES (set 2026-11-23; may still change). The app's pass sheet and pop-up read them from
// /api/config. To change a price: edit it here, change the matching price in Paddle (docs/PAID_TIER.md, "Changing a
// price"), and run the tests: tests/prices.test.js names every page and document that still shows the old number.
export const PLANS = {
  // id: what the pass is called, price in US dollars, how long one purchase lasts (null = while the subscription is paid), seats
  day: { name: 'Day Pass', price: 1.99, days: 1, seats: 1, renews: false },
  week: { name: 'Week Pass', price: 3.99, days: 7, seats: 1, renews: false },
  season: { name: 'Season Pass', price: 15.99, days: null, seats: 1, renews: true },
  crew: { name: 'Crew Season Pass', price: 29.99, days: null, seats: 6, renews: true },
};
/** Plans bought once (Day, Week): a new one starts when the account's current one ends, so passes add up. */
export const ONE_OFF = Object.keys(PLANS).filter((k) => !PLANS[k].renews);
export const TRIAL_HOURS = 24;               // one free day per account
// (no limit per network: people sharing a Wi-Fi each get theirs; owner, 2026-12-18)
// ...and per address after the account is deleted (#599): deleting an account that used its free day keeps a one-way
// keyed code of its address (never the address) for TRIAL_GONE_DAYS, so signing up again does not give another.
// Two years covers the season it was used in and the next one.
export const TRIAL_GONE_DAYS = 730;
export const MAX_SESSIONS = 2;               // signed-in devices per account; signing in on another signs out the one used longest ago
export const REVOKE_TTL_MS = 7 * 24 * 3600 * 1000; // the "sign out everywhere" link in a new-sign-in email works for 7 days, once
export const LOGIN_TTL_MS = 15 * 60 * 1000;  // a sign-in link works for 15 minutes, once
export const SESSION_TTL_MS = 180 * 24 * 3600 * 1000;
export const GRACE_MS = 3 * 24 * 3600 * 1000; // a renewing pass stays on 3 days past a late payment

const enc = new TextEncoder();
export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const randomToken = (bytes = 32) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
export const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

/** Constant-time comparison of two hex strings. */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

/**
 * Paddle Billing webhook signature: header "Paddle-Signature: ts=1671552777;h1=<hex>", where h1 is
 * HMAC-SHA256(secret, ts + ":" + raw body). Rejects anything older than 5 minutes (replays).
 */
export async function verifyPaddle(header, rawBody, secret, nowMs = Date.now()) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(';').map((p) => p.split('=').map((s) => s.trim())));
  const ts = Number(parts.ts);
  if (!ts || !parts.h1 || Math.abs(nowMs / 1000 - ts) > 300) return false;
  return safeEqual(await hmacHex(secret, `${ts}:${rawBody}`), parts.h1);
}

export const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i;
export const normEmail = (e) => String(e || '').trim().toLowerCase();

/**
 * The address a free day is counted against (#227): name+anything@x and name@x are one person, and Gmail ignores dots
 * (j.o.e@gmail.com is joe@gmail.com; googlemail.com is gmail.com). Sign-in still uses the address as typed.
 */
export function trialEmail(e) {
  const email = normEmail(e), at = email.lastIndexOf('@');
  if (at < 1) return email;
  let local = email.slice(0, at).split('+')[0], domain = email.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return `${local || email.slice(0, at)}@${domain}`;
}

const NOT_RENEWING = new Set(['cancel', 'pause']);
export const REMINDER_DAYS = 7;
export const REMINDER_CAP = 50;
export const REMINDER_PAUSE_MS = 600;

const NO_CHARGE = { amount: null, currency: null };

/** What Paddle will charge each renewal, before tax, in the smallest currency unit: from the subscription's
 *  recurring_transaction_details totals when present, else its item's list price; nothing when a discount, a country
 *  price override or a currency mismatch could make that price wrong. */
function renewalCharge(d, prices) {
  const totals = d.recurring_transaction_details?.totals;
  if (totals) {
    const amount = Number(totals.subtotal) - Number(totals.discount || 0);
    return Number.isInteger(amount) && amount > 0 && /^[A-Z]{3}$/.test(totals.currency_code || '') ? { amount, currency: totals.currency_code } : NO_CHARGE;
  }
  const item = (d.items || []).find((i) => prices[i.price?.id || i.price_id]);
  const unit = item?.price?.unit_price;
  const amount = Number(unit?.amount) * (Number(item?.quantity) || 1);
  if (d.discount || item?.price?.unit_price_overrides?.length || !Number.isInteger(amount) || amount <= 0) return NO_CHARGE;
  if (!/^[A-Z]{3}$/.test(unit.currency_code || '') || unit.currency_code !== d.currency_code) return NO_CHARGE;
  return { amount, currency: unit.currency_code };
}

/**
 * Turn one verified Paddle event into a purchase record (or null if it does not change any pass).
 * prices: {paddle price id: plan id}. Returns {id, account, plan, status, starts, ends, sub, customer, at}, where `at` is
 * when Paddle says the event happened (its messages can arrive out of order, and failed ones are sent again later).
 */
export function purchaseFromEvent(ev, prices) {
  const d = ev?.data;
  if (!d) return null;
  const account = d.custom_data?.account;
  const item = (d.items || []).map((i) => prices[i.price?.id || i.price_id]).find(Boolean);
  if (!account || !item) return null;
  const plan = PLANS[item];
  const at = Date.parse(ev.occurred_at || '') || null;
  if (ev.event_type === 'transaction.completed' && !plan.renews) {
    const starts = Date.parse(d.billed_at || d.created_at || ev.occurred_at);
    return { id: d.id, account, plan: item, status: 'active', starts, ends: starts + plan.days * 86400000, sub: null, customer: d.customer_id || null, at };
  }
  if (ev.event_type?.startsWith('subscription.') && plan.renews) {
    const period = d.current_billing_period;
    const ends = period?.ends_at ? Date.parse(period.ends_at) : null;
    const status = d.status; // active, trialing, past_due, paused, canceled
    const on = status === 'active' || status === 'trialing' || status === 'past_due';
    return { id: d.id, account, plan: item, status, starts: Date.parse(d.started_at || d.created_at || ev.occurred_at),
      ends: on && ends ? ends + GRACE_MS : Date.parse(d.canceled_at || ev.occurred_at), sub: d.id, customer: d.customer_id || null, at, cancelling: NOT_RENEWING.has(d.scheduled_change?.action) ? 1 : 0, ...renewalCharge(d, prices) };
  }
  return null;
}

export function unknownPrices(ev, prices) {
  const d = ev?.data;
  if (!d || !/^(transaction\.completed$|subscription\.)/.test(ev.event_type || '')) return null;
  const ids = (d.items || []).map((i) => i.price?.id || i.price_id).filter(Boolean);
  return ids.length && !ids.some((id) => PLANS[prices[id]]) ? ids.slice(0, 5).join(',') : null;
}

/**
 * A Paddle refund or chargeback (adjustment.created / adjustment.updated) that ends a Day or Week Pass: returns
 * {transaction, at}, or null when the event does not take a pass away. Only a full refund or a chargeback that Paddle
 * has approved counts; a partial refund (a goodwill credit) leaves the pass, and one still waiting for approval, or
 * rejected, changes nothing yet. Subscriptions are not ended here: cancelling one in Paddle sends subscription.canceled,
 * which ends it.
 */
export function refundFromEvent(ev) {
  const d = ev?.data;
  if (!d || !/^adjustment\.(created|updated)$/.test(ev.event_type || '')) return null;
  if (d.status !== 'approved' || !d.transaction_id) return null;
  const takesBack = (d.action === 'refund' && d.type !== 'partial') || d.action === 'chargeback';
  if (!takesBack) return null;
  return { transaction: d.transaction_id, at: Date.parse(ev.occurred_at || d.updated_at || d.created_at || '') || Date.now() };
}

/**
 * What an account may use right now. purchases: its own records; crewOf: records of crews it belongs to;
 * trialUntil: end of its free day (or 0). Returns {active, plan, until, trial}.
 */
export function entitlement(purchases, crewOf = [], trialUntil = 0, now = Date.now()) {
  let best = null;
  for (const p of [...purchases, ...crewOf.map((p) => ({ ...p, member: true }))]) {
    if (p.starts <= now && p.ends > now && (!best || p.ends > best.ends)) best = p;
  }
  if (best) {
    // passes bought back to back (a second Week Pass starts when the first ends) count as one stretch
    let until = best.ends;
    for (let more = true; more;) {
      more = false;
      for (const p of purchases) if (p.starts <= until && p.ends > until) { until = p.ends; more = true; }
    }
    return { active: true, plan: best.plan, until, member: !!best.member, trial: false };
  }
  if (trialUntil > now) return { active: true, plan: 'trial', until: trialUntil, trial: true };
  return { active: false, plan: null, until: 0, trial: false };
}

/** Parse the session cookie. */
export function sessionFromCookie(header) {
  const m = /(?:^|;\s*)sw_session=([0-9a-f]{64})(?:;|$)/.exec(header || '');
  return m ? m[1] : null;
}

export const sessionCookie = (token, maxAgeS) =>
  `sw_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeS}`;

/** A plain name for the kind of device, from its browser's User-Agent ("iPhone", "Mac"...), or null when unclear. */
export function deviceName(ua) {
  const s = String(ua || '');
  if (/iPhone/.test(s)) return 'iPhone';
  if (/iPad/.test(s)) return 'iPad';
  if (/Android/.test(s)) return /Mobile/.test(s) ? 'Android phone' : 'Android tablet';
  if (/CrOS/.test(s)) return 'Chromebook';
  if (/Macintosh|Mac OS X/.test(s)) return 'Mac';
  if (/Windows/.test(s)) return 'Windows computer';
  if (/Linux/.test(s)) return 'Linux computer';
  return null;
}

/** The email sent when an existing account signs in on a device: a warning, and a link to sign out everywhere. */
export function newSignInEmail(device, at, link) {
  const what = !device ? 'a new device' : `${/^[AEIOU]/i.test(device) ? 'an' : 'a'} ${device}`;
  const when = new Date(at).toISOString().slice(0, 16).replace('T', ' at ') + ' UTC';
  const text = `Your SkiWithMe account was just signed in on ${what}, on ${when}.\n\nIf that was you, there is nothing to do.\n\nIf it was not you, or you shared your sign-in code, sign out every device here (the link works for 7 days):\n${link}\n\nAn account can be signed in on 2 devices at once. To ski with friends on one pass, the Crew Season Pass covers ${PLANS.crew.seats} people.`;
  const html = `<p>Your SkiWithMe account was just signed in on <b>${what}</b>, on ${when}.</p><p>If that was you, there is nothing to do.</p><p>If it was not you, or you shared your sign-in code, sign out every device:</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#16a3a3;color:#fff;border-radius:10px;text-decoration:none;font-weight:600">Sign out everywhere</a></p><p style="color:#667">The link works for 7 days. An account can be signed in on 2 devices at once. To ski with friends on one pass, the Crew Season Pass covers ${PLANS.crew.seats} people.</p>`;
  return { subject: 'New sign-in to your SkiWithMe account', text, html };
}

/** The reminder emailed about REMINDER_DAYS before a website yearly pass renews. `renews`: when the next payment is taken
 *  (a UTC date). `charge`: Paddle's recurring price {amount in the smallest unit, currency} when known; without it no figure is named, since
 *  subscribers keep the price they signed up at. Paddle prices exclude tax, so the amount is always worded "plus any applicable tax". */
export function renewalEmail(plan, renews, site, charge = null) {
  const { name } = PLANS[plan];
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const when = day(renews), cancelBy = day(renews - 86400000);
  const money = charge?.amount && charge?.currency && new Intl.NumberFormat('en-US', { style: 'currency', currency: charge.currency });
  const cost = money ? money.format(charge.amount / 10 ** money.resolvedOptions().maximumFractionDigits) : 'the yearly price of your subscription';
  const text = `Your SkiWithMe ${name} renews on ${when} (UTC), and ${cost} plus any applicable tax will be charged to the card you paid with. It then runs for another year.\n\nTo stop it renewing, cancel by ${cancelBy}, the day before: open the receipt email Paddle sent when you bought the pass and tap "Manage subscription". A cancelled pass keeps working until the year you paid for ends.\n\nIf you do nothing, the pass simply carries on.\n\n${site}`;
  const html = `<p>Your SkiWithMe <b>${name}</b> renews on <b>${when}</b> (UTC), and <b>${cost}</b> plus any applicable tax will be charged to the card you paid with. It then runs for another year.</p><p>To stop it renewing, cancel by <b>${cancelBy}</b>, the day before: open the receipt email Paddle sent when you bought the pass and tap <b>Manage subscription</b>. A cancelled pass keeps working until the year you paid for ends.</p><p>If you do nothing, the pass simply carries on.</p><p><a href="${site}">Open SkiWithMe</a></p>`;
  return { subject: `Your SkiWithMe ${name} renews on ${when}`, text, html };
}

/** Once a day: email each website yearly pass that renews within REMINDER_DAYS, once per renewal, at most REMINDER_CAP a
 *  run, pausing between sends. Store passes (Apple, Google) are skipped: those stores send their own notices. A reminder
 *  that fails to send is released to try again tomorrow. `send(to, mail)` returns true when the mail went out.
 *  Returns how many were sent. */
export async function sendRenewalReminders(stub, env, send, site, now = Date.now(), pauseMs = REMINDER_PAUSE_MS) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return 0;
  let sent = 0, released = 0;
  for (const r of await stub.claimReminders(now, REMINDER_CAP)) {
    if (sent + released) await new Promise((done) => setTimeout(done, pauseMs));
    const charge = { amount: r.amount, currency: r.currency };
    if (await send(r.email, renewalEmail(r.plan, r.renews, site, charge)).catch(() => false)) sent++;
    else { released++; await stub.releaseReminder(r.account, r.renews, r.plan); }
  }
  if (sent || released) console.log('renewal reminders', { sent, released });
  return sent;
}

export function signInEmail(link, code) {
  const text = `Your SkiWithMe sign-in code is ${code}\n\nType it in the app, or tap this link in the browser you use SkiWithMe in:\n${link}\n\nIt works once, for 15 minutes. If you did not ask to sign in, ignore this email: nothing happens without the code.`;
  const html = `<p>Your SkiWithMe sign-in code is</p><p style="font-size:30px;font-weight:700;letter-spacing:6px;margin:8px 0">${code}</p><p>Type it in the app. Or, in the browser you use SkiWithMe in, tap:</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#16a3a3;color:#fff;border-radius:10px;text-decoration:none;font-weight:600">Sign in</a></p><p style="color:#667">It works once, for 15 minutes. If you did not ask to sign in, ignore this email: nothing happens without the code.</p>`;
  return { subject: `${code} is your SkiWithMe sign-in code`, text, html };
}

/** The email sent instead of a code when the account's owner turned off email sign-in (#625): it names the ways that
 *  still work and how to turn email back on. Nobody is told whether the address has an account except its inbox. */
export function closedSignInEmail() {
  const text = 'Someone asked for a SkiWithMe sign-in code for this address, but this account signs in with Apple or Google, not with an emailed code.\n\nOpen SkiWithMe and choose Continue with Apple or Continue with Google. To sign in with a code again, open SkiWithMe Pass → Ways to sign in → Add email.\n\nIf you did not ask, ignore this email: nothing changed.';
  const html = `<p>Someone asked for a SkiWithMe sign-in code for this address, but this account signs in with <b>Apple or Google</b>, not with an emailed code.</p><p>Open SkiWithMe and choose Continue with Apple or Continue with Google. To sign in with a code again, open SkiWithMe Pass → Ways to sign in → Add email.</p><p style="color:#667">If you did not ask, ignore this email: nothing changed.</p>`;
  return { subject: 'How to sign in to SkiWithMe', text, html };
}

/** The short-lived cookie that ties a website sign-in with Apple or Google to the browser that started it (#625): Apple
 *  and Google post back from their own sites, so it must be SameSite=None. Only the sign-in paths see it. */
export const flowCookie = (value, maxAgeS) => `sw_oauth=${value}; Path=/api/auth/; HttpOnly; Secure; SameSite=None; Max-Age=${maxAgeS}`;
export function flowFromCookie(header) {
  const m = /(?:^|;\s*)sw_oauth=([0-9a-f]{32})(?:;|$)/.exec(header || '');
  return m ? m[1] : null;
}
