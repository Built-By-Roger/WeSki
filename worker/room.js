// Pure group-room logic (no Cloudflare APIs) so it can be unit tested.
import { MAX_CHILDREN } from '../src/familynotice.js';
import { randomChars } from '../src/random.js';
export const MAX_MEMBERS = 20;
export const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
export const IDLE_MS = 12 * 60 * 60 * 1000; // rooms are wiped after 12 h without activity
// Messages one socket may send in MSG_WINDOW_MS; more are dropped unanswered. The app sends a position at most every
// 4 s, a ping every 25 s and a few messages on connecting, so 20 in 10 s is far above any real phone.
export const MSG_PER_WINDOW = 20;
export const MSG_WINDOW_MS = 10000;
// Group-code lookups and connections that find no group, per network (worker/index.js, a daily-changing network key):
// once this many misses in an hour, that network gets 429 until the hour is up. Typing a code wrong a few times is
// fine; guessing codes is slowed to a crawl (#223).
export const GROUP_MISSES_PER_HOUR = 30;
// Messages that change nothing (pings, positions while sharing is paused) still count as activity: the time of the last
// one is written to storage at most this often, so a group that is only pinging is not wiped after the room sleeps.
export const TOUCH_SAVE_MS = 60 * 60 * 1000;
// Positions stay in the room's memory and reach storage at most this often; every other change is stored at once.
// If Cloudflare restarts the room in between, at most this much of the newest positions is lost.
export const SAVE_MS = 60 * 1000;
// Phones are sent the group at most this often: changes arriving in between go out together.
export const SEND_MS = 1000;
// A member whose phone has sent nothing for this long (no position, no ping: the app pings every 25 s while connected)
// no longer counts toward the group's size or its limit, and is not shown, until their phone comes back.
export const AWAY_MS = 3 * 60 * 60 * 1000;
// Pings keep a group going for this long after the last thing someone did in it (see `active` in applyMessage); it is
// then wiped IDLE_MS later. A day covers a ski day with lunch, also in a group where nobody shares a position.
export const PINGS_KEEP_MS = 24 * 60 * 60 * 1000;
// How often a group asks whether its creator still has a pass, at the latest (a renewal, a refund or a deleted account)
export const PASS_CHECK_MS = 24 * 60 * 60 * 1000;
// A group with no record of its creator's pass has spoken directions this long from the first request: a week's trip can finish.
export const OLD_GROUP_PASS_MS = 7 * 24 * 60 * 60 * 1000;
// A group with nobody in it for this long gives up its place when its creator needs it for a new one
export const EMPTY_MS = 10 * 60 * 1000;
// A group's place is taken before its room is made: for this long a missing room is one still being made, not one that ended
export const OPENING_MS = 60 * 1000;
export const HELLO_MS = 10000;
export const MAX_SOCKETS = 2 * MAX_MEMBERS;
export const REPORTS_PER_MEMBER = 20;
export const REPORTS_PER_DAY = 20;
export const HELD_MAX = 200;
export const HELD_LISTED = 50;
export const REPORTERS_MAX = 2 * MAX_MEMBERS;
const DAY_MS = 24 * 60 * 60 * 1000;
// Family groups (#534, docs/FAMILY_SHARING_PLAN.md): a parent adds a child under 13 with a one-time code shown as a QR
// code on the parent's phone. The child is seen by the parent only; everyone else who joins waits for the parent's yes.
export { MAX_CHILDREN };
export const INVITE_MS = 10 * 60 * 1000;      // a child code works once, for this long
export const INVITES_MAX = 3;                 // codes open at one time (a new one replaces the oldest)
export const INVITE_TRIES = 10;               // wrong child codes before every open code is cancelled
export const WAITING_MAX = 10;                // people waiting for the parent's yes at one time
const token = () => crypto.randomUUID().replace(/-/g, '');
const away = (m, now) => now - (m.seen ?? m.pos?.at ?? m.joined) >= AWAY_MS;
/** The members who count: everyone heard from in the last AWAY_MS. */
export const present = (room, now) => Object.values(room.members).filter((m) => !away(m, now));
/** The member with this number, if there is one. */
const memberOf = (room, id) => (id && Object.hasOwn(room.members, id) ? room.members[id] : undefined);
const leftOf = (room, id) => (id && room.left && Object.hasOwn(room.left, id) ? room.left[id] : undefined);
/** Take a member out, keeping their number and key: only their own phone can come back under that number.
 *  Children and people waiting are deleted outright, never placed in room.left (so a reconnect never drops kid/wait). */
function depart(room, m) {
  delete room.members[m.id];
  if (m.kid || m.wait) return;
  const { id, key, from } = m;
  const left = [...Object.entries(room.left || {}).filter(([k]) => k !== id), [id, { key, from }]];
  room.left = Object.fromEntries(left.filter(([k], i) => i >= left.length - 100 || k === room.creator)); // the creator's number stays theirs
}
/** When the last message of any kind came. */
export const heard = (room) => room?.heard ?? room?.touched;
/** Should the room be written to storage only to keep its times? savedHeard: `heard` as last stored. */
export const touchDue = (room, savedHeard) => !!room && heard(room) - (savedHeard ?? 0) >= TOUCH_SAVE_MS;

const AVATAR_RE = /^(boy|girl)-(ski|board)(~[a-z0-9]{0,40})?$/;
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
// Words that never appear in a name other members see (App Store guideline 1.2: a filter for content people post).
// Deliberately short, so a friend's nickname is rarely caught: a few words are caught anywhere in the text (also with
// simple letter swaps such as 5 for s), the rest only as whole words ("Hancock" and "Grape" pass). A caught name becomes
// "Skier N"; a caught meeting-point name "Meeting point".
const RUDE_ANY = ['fuck', 'shit', 'nigg', 'whore', 'faggot', 'asshole', 'motherf'];
const RUDE_WORD = new Set(['cunt', 'cunts', 'bitch', 'bitches', 'slut', 'fag', 'fags', 'retard', 'retarded', 'rape', 'rapist', 'nazi', 'kike',
  'spic', 'chink', 'tranny', 'dick', 'cock', 'pussy', 'twat', 'wank', 'wanker', 'cum', 'porn', 'hitler']);
const UNLEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
/** Does this text contain a word from the filter? */
export function rude(s) {
  const low = String(s ?? '').toLowerCase().replace(/[013457@$!]/g, (c) => UNLEET[c]);
  const flat = low.replace(/[^a-z]/g, '');
  return RUDE_ANY.some((w) => flat.includes(w)) || low.split(/[^a-z]+/).some((w) => RUDE_WORD.has(w));
}
/** Text with filtered words replaced, for longer free text (map-report notes). */
export const unrude = (s) => String(s ?? '').replace(/[^\s]+/g, (w) => (rude(w) ? '[removed]' : w));

// Comparing totals (#1015): the most a member's own numbers can say, far above any real skier (metres, runs, ski days).
export const TOTALS_MAX = { today: { v: 40000, r: 300 }, season: { v: 5000000, r: 20000, d: 366 } };
/** A member's totals as sent, cut to the caps above, or null when anything is missing or not a number from 0 up. Nothing
 *  else in the message is kept (no speed, place or mountain). */
export function cleanTotals(msg) {
  const out = {};
  for (const [span, caps] of Object.entries(TOTALS_MAX)) {
    out[span] = {};
    for (const [k, max] of Object.entries(caps)) {
      const v = num(msg?.[span]?.[k], 0, Infinity);
      if (v === null) return null;
      out[span][k] = Math.min(Math.round(v), max);
    }
  }
  return out;
}

const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null);

/** Why a member can report another member (the app's report sheet). */
export const REPORT_REASONS = ['name', 'tracking', 'harassment', 'other'];

/** The email a member's report becomes, to hello@ (plain text; names and the note are as the members typed them). */
export function reportEmail(r) {
  const label = { name: 'Offensive name or meeting point', tracking: 'Unwanted tracking or following', harassment: 'Harassment or bullying', other: 'Something else' }[r.why] || r.why;
  return {
    subject: `Group member report: ${r.code}`,
    text: [`A member of group ${r.code}${r.resort ? ` (at ${r.resort})` : ''} reported another member.`, '',
      `Reason: ${label}`, `Reported: "${r.target.name}" (member ${r.target.id})`, `Reported by: "${r.by.name}" (member ${r.by.id})`,
      `Time: ${new Date(r.at).toISOString()}`, '', `Note: ${r.note || '(none)'}`, '',
      'The group and everything it holds is deleted 12 hours after its last activity. Member numbers are not stored with accounts; only the group\'s code is, with the account that created the group.'].join('\n'),
  };
}

export function reportNoticeEmail(code) {
  return {
    subject: `Group member reports: ${code} (daily limit reached)`,
    text: [`Group ${code} has sent ${REPORTS_PER_DAY} member reports today.`, '',
      'Further reports from this group today are kept and emailed together at the next midnight UTC, or when the group ends if that comes first.'].join('\n'),
  };
}

export function heldReportsEmail(code, list, extra = 0) {
  const total = list.length + extra, more = total - Math.min(list.length, HELD_LISTED);
  return {
    subject: `Group member reports: ${code} (${total} kept)`,
    text: [`These ${total} reports from group ${code} were kept to be emailed together: they came after its daily email limit, or an earlier email could not be sent.`,
      ...list.slice(0, HELD_LISTED).map((r) => reportEmail(r).text), ...(more ? [`And ${more} more.`] : [])].join('\n\n----\n\n'),
  };
}

export function newRoom(code, now) {
  return { code, created: now, touched: now, active: now, owner: null, creator: null, resort: null, members: {}, meet: null, closures: [] };
}

/** Keep the group going: always when someone did something, for a ping or a reconnecting phone only for PINGS_KEEP_MS. */
function keep(room, now, did) {
  room.heard = now;
  room.active = did ? now : room.active ?? now;
  if (now - room.active < PINGS_KEEP_MS) room.touched = now;
}
const DID = ['meet', 'closures', 'leave', 'remove', 'block', 'report'];

/**
 * Apply one client message. `memberId` is the id this socket already joined as (or null).
 * Returns { changed, pos (only a position changed), join, key, left, gone, closed } or { error, message, close }.
 */
export function applyMessage(room, memberId, msg, now) {
  if (!msg || typeof msg !== 'object') return { error: 'bad_message', message: 'Bad message' };
  if (msg.t === 'hello') {
    let id = clean(msg.id, 40);
    if (!/^[A-Za-z0-9_-]{8,40}$/.test(id) || id in {}) return { error: 'bad_id', message: 'Bad member id', close: true };
    // one socket is one member: a second id on the same connection could fill the group with made-up members
    if (memberId && id !== memberId) return { error: 'one_id', message: 'One member per connection' };
    let existing = memberOf(room, id);
    const known = existing || leftOf(room, id), same = known && ((existing && memberId) || (known.key && msg.key === known.key));
    let from = known?.from;
    // removed by the group's creator: the same phone may not come back into this group
    if (!same && (room.removed || []).includes(id)) return { error: 'removed', message: 'The group creator removed you from this group.', close: true, closeCode: 5 };
    // Coming back as a member takes that member's key. Without it a phone joins as someone new; an app that sends no key
    // at all could not follow its new number, so it is told to update ('bad_id' is a code it stops at).
    if (known && !same) {
      if (typeof msg.key !== 'string') return { error: 'bad_id', message: 'Update the app to come back to this group.', close: true };
      from = id; id = token(); existing = undefined;
    }
    const key = same ? known.key : token();
    // A family group: the parent (who started it, holding its parent key) comes first; a child joins only with a code
    // from the parent's phone; anyone else waits until the parent lets them in. Someone who was let in before and left
    // comes back without waiting (`same`: their own key); a child or a waiting person who left starts again.
    const fam = room.family, fresh = !existing && !same;
    let kid = !!existing?.kid, wait = !!existing?.wait, inviteAt = -1;
    if (fam && fresh) {
      if (room.creator === null) {
        if (typeof msg.pk !== 'string' || msg.pk !== fam.pk) return { error: 'not_open', message: 'This group is not open yet. Try again in a moment.', close: true };
      } else if (typeof msg.invite === 'string' && msg.invite) {
        const code = clean(msg.invite, 12).toUpperCase(), at = (fam.invites || []).findIndex((x) => x.tk === code && x.until > now);
        if (at < 0) {
          fam.tries = (fam.tries || 0) + 1;
          if (fam.tries >= INVITE_TRIES) { fam.invites = []; fam.tries = 0; }
          return { error: 'bad_invite', message: 'This child code has expired. Ask your parent to show a new one.', close: true, closeCode: 6, save: true };
        }
        if (Object.values(room.members).filter((m) => m.kid).length >= MAX_CHILDREN) return { error: 'full', message: `A group can hold ${MAX_CHILDREN} children.`, close: true, closeCode: 3 };
        inviteAt = at;
        kid = true;
      } else {
        if (Object.values(room.members).filter((m) => m.wait).length >= WAITING_MAX) return { error: 'full', message: 'Too many people are waiting to join this group. Try again later.', close: true, closeCode: 3 };
        wait = true;
      }
    }
    // A display name is optional: without one you are "Skier 1", "Skier 2"…
    let name = (rude(msg.name) ? '' : clean(msg.name, 20)) || (existing && /^Skier \d+$/.test(existing.name) ? existing.name : '');
    if (!name) {
      const taken = new Set(Object.values(room.members).map((m) => m.name));
      for (let n = 1; !name; n++) if (!taken.has(`Skier ${n}`)) name = `Skier ${n}`;
    }
    if (!existing) {
      // waiting strangers are capped by WAITING_MAX and must not lock out approved members or children
      if (!wait && present(room, now).filter((m) => !m.wait).length >= MAX_MEMBERS) return { error: 'full', message: `This group is full (${MAX_MEMBERS} people)`, close: true, closeCode: 3 };
      // the stored list stays short: someone long gone (never the creator; non-children first) gives up their place
      const nonWait = Object.values(room.members).filter((m) => !m.wait);
      const gone = !wait && nonWait.length >= MAX_MEMBERS && (nonWait.find((m) => away(m, now) && m.id !== room.owner && !m.kid) || nonWait.find((m) => away(m, now) && m.id !== room.owner));
      if (gone) depart(room, gone);
      if (inviteAt >= 0) fam.invites.splice(inviteAt, 1);
      if (same) delete room.left[id];
    }
    room.members[id] = {
      id,
      name,
      // one of the four characters, optionally followed by a customisation code (see src/look.js)
      avatar: typeof msg.avatar === 'string' && AVATAR_RE.test(msg.avatar) ? msg.avatar : 'boy-ski',
      color: /^#[0-9a-fA-F]{6}$/.test(msg.color) ? msg.color : '#ff5a36',
      sharing: existing ? existing.sharing : false,
      pos: existing ? existing.pos : null,
      joined: existing && !msg.back ? existing.joined : now, // back: they had left, and the "leave" may still be on its way
      seen: now,
      ...(existing?.totals && !msg.back && { totals: existing.totals }), // shown by choice (#1015); a new stay starts without
      ...(key && { key }),
      ...(from && { from }), // the number the phone gave when the server gave it another one; never sent to phones
      ...(kid && { kid: true }),                       // a child added by the parent: seen by the parent only
      ...(wait && { wait: true }),                     // waiting for the parent's yes: sees and sends nothing
    };
    // Whoever made the group has the creator's role (`owner`) whenever they are in it. Groups from before 2026-12-13
    // have no `creator`: there the role stays with whom it passed to.
    if (room.creator === null) room.creator = id;
    if (!kid && !wait && (!room.owner || (same && room.creator === id))) room.owner = id;
    // The group's mountain: set by the first member to arrive (the creator), so a code alone tells a
    // new member's phone which map to open.
    if (!room.resort && typeof msg.resort === 'string' && /^[a-z0-9-]{2,40}$/.test(msg.resort)) room.resort = msg.resort;
    keep(room, now, !existing || away(existing, now));
    return { changed: true, join: id, ...(key && key !== existing?.key && { key }), ...(wait && { wait: true }) };
  }
  if (msg.t === 'gone' && !memberId) {
    // A "leave" that had no connection at the time, said later without joining. The answer is the same whatever the
    // number and key are; without `since` it could mean a newer stay, so nothing happens.
    const them = memberOf(room, clean(msg.id, 40));
    const mine = them?.key && msg.key === them.key && num(msg.since, 0, Infinity) !== null;
    const r = mine ? act(room, them.id, them, { t: 'leave', since: msg.since }, now) : {};
    return { changed: !!r.changed, gone: true, ...(r.closed && { closed: true }) };
  }
  const me = memberOf(room, memberId);
  if (!me) return { error: 'not_joined', message: 'Join the group first' };
  me.seen = now;
  const was = me.sharing, res = act(room, memberId, me, msg, now);
  keep(room, now, !res.error && (msg.t === 'pos' ? was : msg.t === 'share' ? me.sharing !== was : DID.includes(msg.t)));
  return res;
}

/** Carry out a joined member's message (see applyMessage). */
// What a child's phone and a phone waiting for the parent's yes may send.
const KID_MAY = ['pos', 'share', 'ping', 'leave'], WAIT_MAY = ['share', 'ping', 'leave'];
/** Is this member a child added by the parent? */
const kidOf = (room, id) => !!memberOf(room, id)?.kid;

function act(room, memberId, me, msg, now) {
  if (me.wait && !WAIT_MAY.includes(msg.t)) return { error: 'waiting', message: 'Waiting for the group creator to let you in.' };
  if (me.kid && !KID_MAY.includes(msg.t)) return { error: 'not_allowed', message: 'A child\'s phone cannot do this in a group.' };
  switch (msg.t) {
    case 'pos': {
      // Only accepted while the member has opted in to sharing, and once they are in the group.
      if (!me.sharing || me.wait) return { changed: false };
      const lat = num(msg.lat, -90, 90), lon = num(msg.lon, -180, 180);
      if (lat === null || lon === null) return { error: 'bad_pos', message: 'Bad position' };
      me.pos = {
        lat, lon,
        acc: num(msg.acc, 0, 100000) ?? 0,
        spd: num(msg.spd, 0, 200) ?? 0,
        hdg: num(msg.hdg, -360, 360),
        st: ['ski', 'lift', 'idle'].includes(msg.st) ? msg.st : 'idle',
        at: now, // server time, so "last updated" is comparable across phones
      };
      // "Warn my group when my battery is low" (#552): only the flag, never the level; kept with the position
      if (msg.lowBat === true) me.pos.lowBat = true;
      return { changed: true, pos: true };
    }
    case 'share': {
      if (!!msg.on === me.sharing && !msg.clear) return { changed: false };   // said again on every connection
      me.sharing = !!msg.on;
      if (msg.clear) me.pos = null; // member chose to remove their last location too
      return { changed: true };
    }
    case 'totals': {
      // "Show my totals to this group" (#1015): only the newest numbers, gone when switched off and with the member
      if (msg.on !== true) {
        if (!me.totals) return { changed: false };
        delete me.totals;
        return { changed: true };
      }
      const totals = cleanTotals(msg);
      if (!totals) return { error: 'bad_totals', message: 'Bad totals' };
      me.totals = { ...totals, at: now };
      return { changed: true };
    }
    case 'meet': {
      if (msg.point === null) { room.meet = null; return { changed: true }; }
      const p = msg.point || {};
      const lat = num(p.lat, -90, 90), lon = num(p.lon, -180, 180);
      if (lat === null || lon === null) return { error: 'bad_meet', message: 'Bad meeting point' };
      room.meet = { lat, lon, name: (rude(p.name) ? '' : clean(p.name, 60)) || 'Meeting point', by: me.name, byId: memberId, at: now };
      return { changed: true };
    }
    case 'closures': {
      if (!Array.isArray(msg.list)) return { error: 'bad_closures', message: 'Bad closures' };
      room.closures = [...new Set(msg.list.filter((s) => typeof s === 'string' && /^[tl]\d{1,4}$/.test(s)))].slice(0, 300);
      // Closures are run and lift numbers, which only mean something on the map build of the phone that marked them:
      // the list carries that build's stamp, and a phone holding another build leaves it alone (src/main.js).
      room.closuresBuild = typeof msg.build === 'string' && /^[\w.-]{1,64}$/.test(msg.build) ? msg.build : null;
      return { changed: true };
    }
    case 'leave': {
      if (num(msg.since, 0, Infinity) !== null && msg.since < me.joined) return { changed: false }; // meant an earlier stay: they are back
      // the parent leaving ends a family group, and with it everything about the children
      if (room.family && memberId === room.creator) return { closed: true };
      // a child or someone still waiting leaves nothing behind: coming back takes a new code, or a new yes
      if (me.kid || me.wait) { delete room.members[memberId]; return { changed: true, left: true }; }
      depart(room, me);
      if (room.removed) room.removed = room.removed.filter((id) => id !== memberId);
      if (room.owner === memberId) room.owner = (present(room, now)[0] || Object.values(room.members)[0])?.id || null;
      return { changed: true, left: true };
    }
    case 'remove': {
      // the creator takes someone out of the group (App Store guideline 1.2: blocking): their position is deleted and
      // their phone cannot rejoin this group with the same profile
      if (room.owner !== memberId) return { error: 'not_owner', message: 'Only the group creator can remove someone' };
      const who = clean(msg.id, 40);
      const them = memberOf(room, who);
      if (!them || who === memberId) return { error: 'bad_member', message: 'No such member' };
      delete room.members[who];
      // a child removed by the parent is simply gone, with their location: the parent can add them again with a new code
      if (them.kid) return { changed: true, kick: who };
      // also the number their phone gave, unless a member with that number was active meanwhile or left: then it is someone else's
      const others = memberOf(room, them.from)?.seen > them.joined || leftOf(room, them.from), own = them.from && !others ? [them.from] : [];
      room.removed = [...(room.removed || []), who, ...own].slice(-100);
      return { changed: true, kick: who, ...(them.wait && { refused: true }) };
    }
    case 'block': {
      // any member blocks another (App Store guideline 1.2): from then on neither sees the other's position, name or
      // meeting point in this group (publicState). Kept with the room, so it is wiped with it.
      const who = clean(msg.id, 40);
      if (!memberOf(room, who) || who === memberId || kidOf(room, who) || memberOf(room, who).wait) return { error: 'bad_member', message: 'No such member' };
      room.blocks = { ...(room.blocks || {}), [memberId]: [...new Set([...(room.blocks?.[memberId] || []), who])].slice(-50) };
      return { changed: true };
    }
    case 'report': {
      // a member reports another (App Store 1.2, Google Play's user-content rules): emailed to us by the room
      // (worker/index.js); one report per member about the same person, kept with the room and wiped with it
      const who = clean(msg.id, 40);
      const target = memberOf(room, who);
      if (!target || who === memberId || target.kid || target.wait) return { error: 'bad_member', message: 'No such member' };
      const mine = room.reported?.[memberId] || [];
      if (mine.includes(who)) return { error: 'already_reported', message: 'You already reported this person' };
      const day = Math.floor(now / DAY_MS), today = room.reportDay?.day === day ? room.reportDay.n : 0;
      if (mine.length >= REPORTS_PER_MEMBER) return { error: 'report_limit', message: 'You cannot send more reports in this group. Write to hello@builtbyroger.app instead.' };
      room.reported = { ...(room.reported || {}), [memberId]: [...mine, who] };
      for (const k of Object.keys(room.reported)) {
        if (Object.keys(room.reported).length <= REPORTERS_MAX) break;
        if (!memberOf(room, k)) delete room.reported[k];
      }
      room.reportDay = { day, n: today + 1 };
      const why = REPORT_REASONS.includes(msg.why) ? msg.why : 'other';
      if (today >= REPORTS_PER_DAY) room.heldDue ||= (day + 1) * DAY_MS;
      return { changed: true, mail: today < REPORTS_PER_DAY ? 'each' : today === REPORTS_PER_DAY ? 'notice' : 'held',
        report: { code: room.code, resort: room.resort, at: now, why, note: clean(msg.note, 500),
          target: { id: who, name: target.name }, by: { id: memberId, name: me.name } } };
    }
    case 'approve': {
      // the parent lets someone waiting into a family group
      if (!room.family || room.owner !== memberId) return { error: 'not_owner', message: 'Only the group creator can let people in' };
      const them = memberOf(room, clean(msg.id, 40));
      if (!them?.wait) return { error: 'bad_member', message: 'No such member' };
      const nonWait = Object.values(room.members).filter((m) => !m.wait);
      if (nonWait.filter((m) => !away(m, now)).length >= MAX_MEMBERS) return { error: 'full', message: `This group is full (${MAX_MEMBERS} people)` };
      const gone = nonWait.length >= MAX_MEMBERS && (nonWait.find((m) => away(m, now) && m.id !== room.owner && !m.kid) || nonWait.find((m) => away(m, now) && m.id !== room.owner));
      if (gone) depart(room, gone);
      delete them.wait;
      return { changed: true };
    }
    case 'invite': {
      // the parent asks for a child code, shown on their phone as a QR code; only this phone is told it
      if (!room.family || room.owner !== memberId) return { error: 'not_owner', message: 'Only the parent who started the group can add a child' };
      let tk;
      do tk = randomChars(ALPHABET, 6); while (room.family.invites?.some((x) => x.tk === tk));
      room.family.invites = [...(room.family.invites || []).filter((x) => x.until > now), { tk, until: now + INVITE_MS }].slice(-INVITES_MAX);
      return { changed: true, invite: { code: tk, until: now + INVITE_MS } };
    }
    case 'close': {
      if (room.owner !== memberId) return { error: 'not_owner', message: 'Only the group creator can close the group' };
      return { closed: true };
    }
    case 'ping':
      return { changed: false };
    default:
      return { error: 'bad_message', message: 'Unknown message' };
  }
}

/** Have a and b blocked each other, either way round? */
export const blocked = (room, a, b) => !!(a && b && (room.blocks?.[a]?.includes(b) || room.blocks?.[b]?.includes(a)));

/** What a member (viewer) sees. Positions of members who paused are kept but flagged. Members blocked either way
 *  round are left out, and so is a meeting point one of them set. So are members not heard from for AWAY_MS. */
export function publicState(room, onlineIds, now, viewer = null) {
  const me = memberOf(room, viewer), fam = !!room.family, parent = fam ? room.creator : null;
  // Someone waiting for the parent's yes sees nothing of the group, only that they are waiting.
  if (me?.wait) {
    return { code: room.code, owner: null, resort: room.resort || null, now, since: me.joined, max: MAX_MEMBERS, family: true, waiting: true,
      meet: null, blocked: [], closures: [], closuresBuild: null,
      members: [{ id: me.id, name: me.name, avatar: me.avatar, color: me.color, sharing: me.sharing, online: onlineIds.has(me.id), pos: null }] };
  }
  const isParent = fam && !!viewer && viewer === parent;
  // A child is seen by the parent only (and by themselves); a child sees the parent only. People waiting are listed to
  // the parent apart from the members.
  const famHidden = (m) => fam && m.id !== viewer && (m.wait || (m.kid && !isParent) || (me?.kid && m.id !== parent));
  const hidden = (id) => viewer && blocked(room, viewer, id);
  return {
    code: room.code,
    owner: room.owner,
    resort: room.resort || null,
    now,
    since: memberOf(room, viewer)?.joined, // the viewer's own, sent back with a "leave"
    max: MAX_MEMBERS,
    meet: room.meet && (hidden(room.meet.byId) || (me?.kid && room.meet.byId !== parent)) ? null : room.meet,
    blocked: viewer ? room.blocks?.[viewer] || [] : [],
    closures: room.closures,
    closuresBuild: room.closuresBuild || null,
    members: present(room, now).filter((m) => !hidden(m.id) && !famHidden(m)).map((m) => ({
      id: m.id, name: m.name, avatar: m.avatar, color: m.color,
      sharing: m.sharing, online: onlineIds.has(m.id), pos: m.pos, ...(m.kid && { kid: true }),
      ...(me?.totals && m.totals && { totals: m.totals }), // totals only between members who both show theirs
    })),
    ...(fam && { family: true }),
    ...(me?.kid && { kid: true }),
    ...(isParent && { waiting: Object.values(room.members).filter((m) => m.wait && !away(m, now)).map((m) => ({ id: m.id, name: m.name })) }),
  };
}

/**
 * What a phone may learn before joining, from the code alone: the group's mountain and how many are in it. Never a
 * position (until #223, older groups with no mountain recorded gave out the newest shared position here).
 */
export function roomInfo(room, now) {
  // children and people waiting are not counted: a code alone must not tell that a group holds a child
  const n = present(room, now).filter((m) => !m.kid && !m.wait).length;
  return { code: room.code, resort: room.resort || null, members: n };
}

/**
 * Per-socket message budget: `b` is {start, n} for the current window (or undefined). Returns [allowed, next b].
 */
export function spend(b, now, max = MSG_PER_WINDOW, windowMs = MSG_WINDOW_MS) {
  if (!b || now - b.start >= windowMs) return [true, { start: now, n: 1 }];
  if (b.n >= max) return [false, b];
  return [true, { start: b.start, n: b.n + 1 }];
}
