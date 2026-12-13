// Pure group-room logic (no Cloudflare APIs) so it can be unit tested.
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
export const HELLO_MS = 10000;
export const MAX_SOCKETS = 2 * MAX_MEMBERS;
export const REPORTS_PER_MEMBER = 20;
export const REPORTS_PER_DAY = 20;
export const HELD_MAX = 200;
export const HELD_LISTED = 50;
export const REPORTERS_MAX = 2 * MAX_MEMBERS;
const DAY_MS = 24 * 60 * 60 * 1000;
const token = () => crypto.randomUUID().replace(/-/g, '');
const away = (m, now) => now - (m.seen ?? m.pos?.at ?? m.joined) >= AWAY_MS;
/** The members who count: everyone heard from in the last AWAY_MS. */
export const present = (room, now) => Object.values(room.members).filter((m) => !away(m, now));
/** Should the room be written to storage only to keep its activity time? savedTouched: `touched` as last stored. */
export const touchDue = (room, savedTouched) => !!room && room.touched - (savedTouched ?? 0) >= TOUCH_SAVE_MS;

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
      'The group and everything it holds is deleted 12 hours after its last activity. Member numbers are not tied to accounts.'].join('\n'),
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
    text: [`These ${total} reports from group ${code} arrived after its daily email limit.`,
      ...list.slice(0, HELD_LISTED).map((r) => reportEmail(r).text), ...(more ? [`And ${more} more.`] : [])].join('\n\n----\n\n'),
  };
}

export function newRoom(code, now) {
  return { code, created: now, touched: now, owner: null, resort: null, members: {}, meet: null, closures: [] };
}

/**
 * Apply one client message. `memberId` is the id this socket already joined as (or null).
 * Returns { changed, pos (only a position changed), join, key, left, closed } or { error, message, close }.
 */
export function applyMessage(room, memberId, msg, now) {
  if (!msg || typeof msg !== 'object') return { error: 'bad_message', message: 'Bad message' };
  if (msg.t === 'hello') {
    let id = clean(msg.id, 40);
    if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) return { error: 'bad_id', message: 'Bad member id', close: true };
    // one socket is one member: a second id on the same connection could fill the group with made-up members
    if (memberId && id !== memberId) return { error: 'one_id', message: 'One member per connection' };
    // removed by the group's creator: the same phone may not come back into this group
    if ((room.removed || []).includes(id)) return { error: 'removed', message: 'The group creator removed you from this group.', close: true, closeCode: 5 };
    let existing = room.members[id];
    if (!memberId && existing && (existing.key ? msg.key !== existing.key : typeof msg.key === 'string')) { id = token(); existing = undefined; }
    const key = existing?.key || (!memberId && typeof msg.key === 'string' ? token() : null);
    // A display name is optional: without one you are "Skier 1", "Skier 2"…
    let name = (rude(msg.name) ? '' : clean(msg.name, 20)) || (existing && /^Skier \d+$/.test(existing.name) ? existing.name : '');
    if (!name) {
      const taken = new Set(Object.values(room.members).map((m) => m.name));
      for (let n = 1; !name; n++) if (!taken.has(`Skier ${n}`)) name = `Skier ${n}`;
    }
    if (!existing) {
      if (present(room, now).length >= MAX_MEMBERS) return { error: 'full', message: `This group is full (${MAX_MEMBERS} people)`, close: true, closeCode: 3 };
      // the stored list stays short: someone long gone (never the creator) gives up their place to the newcomer
      const gone = Object.keys(room.members).length >= MAX_MEMBERS && Object.values(room.members).find((m) => away(m, now) && m.id !== room.owner);
      if (gone) delete room.members[gone.id];
    }
    room.members[id] = {
      id,
      name,
      // one of the four characters, optionally followed by a customisation code (see src/look.js)
      avatar: typeof msg.avatar === 'string' && AVATAR_RE.test(msg.avatar) ? msg.avatar : 'boy-ski',
      color: /^#[0-9a-fA-F]{6}$/.test(msg.color) ? msg.color : '#ff5a36',
      sharing: existing ? existing.sharing : false,
      pos: existing ? existing.pos : null,
      joined: existing ? existing.joined : now,
      seen: now,
      ...(key && { key }),
    };
    if (!room.owner) room.owner = id;
    // The group's mountain: set by the first member to arrive (the creator), so a code alone tells a
    // new member's phone which map to open.
    if (!room.resort && typeof msg.resort === 'string' && /^[a-z0-9-]{2,40}$/.test(msg.resort)) room.resort = msg.resort;
    room.touched = now;
    return { changed: true, join: id, ...(key && key !== existing?.key && { key }) };
  }
  const me = memberId && room.members[memberId];
  if (!me) return { error: 'not_joined', message: 'Join the group first' };
  room.touched = me.seen = now;
  switch (msg.t) {
    case 'pos': {
      // Only accepted while the member has opted in to sharing.
      if (!me.sharing) return { changed: false };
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
      return { changed: true, pos: true };
    }
    case 'share': {
      if (!!msg.on === me.sharing && !msg.clear) return { changed: false };   // said again on every connection
      me.sharing = !!msg.on;
      if (msg.clear) me.pos = null; // member chose to remove their last location too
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
      delete room.members[memberId];
      if (room.owner === memberId) room.owner = (present(room, now)[0] || Object.values(room.members)[0])?.id || null;
      return { changed: true, left: true };
    }
    case 'remove': {
      // the creator takes someone out of the group (App Store guideline 1.2: blocking): their position is deleted and
      // their phone cannot rejoin this group with the same profile
      if (room.owner !== memberId) return { error: 'not_owner', message: 'Only the group creator can remove someone' };
      const who = clean(msg.id, 40);
      if (!room.members[who] || who === memberId) return { error: 'bad_member', message: 'No such member' };
      delete room.members[who];
      room.removed = [...(room.removed || []), who].slice(-50);
      return { changed: true, kick: who };
    }
    case 'block': {
      // any member blocks another (App Store guideline 1.2): from then on neither sees the other's position, name or
      // meeting point in this group (publicState). Kept with the room, so it is wiped with it.
      const who = clean(msg.id, 40);
      if (!room.members[who] || who === memberId) return { error: 'bad_member', message: 'No such member' };
      room.blocks = { ...(room.blocks || {}), [memberId]: [...new Set([...(room.blocks?.[memberId] || []), who])].slice(-50) };
      return { changed: true };
    }
    case 'report': {
      // a member reports another (App Store 1.2, Google Play's user-content rules): emailed to us by the room
      // (worker/index.js); one report per member about the same person, kept with the room and wiped with it
      const who = clean(msg.id, 40);
      const target = room.members[who];
      if (!target || who === memberId) return { error: 'bad_member', message: 'No such member' };
      const mine = room.reported?.[memberId] || [];
      if (mine.includes(who)) return { error: 'already_reported', message: 'You already reported this person' };
      const day = Math.floor(now / DAY_MS), today = room.reportDay?.day === day ? room.reportDay.n : 0;
      if (mine.length >= REPORTS_PER_MEMBER) return { error: 'report_limit', message: 'You cannot send more reports in this group. Write to hello@builtbyroger.app instead.' };
      room.reported = { ...(room.reported || {}), [memberId]: [...mine, who] };
      for (const k of Object.keys(room.reported)) {
        if (Object.keys(room.reported).length <= REPORTERS_MAX) break;
        if (!room.members[k]) delete room.reported[k];
      }
      room.reportDay = { day, n: today + 1 };
      const why = REPORT_REASONS.includes(msg.why) ? msg.why : 'other';
      if (today >= REPORTS_PER_DAY) room.heldDue ||= (day + 1) * DAY_MS;
      return { changed: true, mail: today < REPORTS_PER_DAY ? 'each' : today === REPORTS_PER_DAY ? 'notice' : 'held',
        report: { code: room.code, resort: room.resort, at: now, why, note: clean(msg.note, 500),
          target: { id: who, name: target.name }, by: { id: memberId, name: me.name } } };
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
  const hidden = (id) => viewer && blocked(room, viewer, id);
  return {
    code: room.code,
    owner: room.owner,
    resort: room.resort || null,
    now,
    max: MAX_MEMBERS,
    meet: room.meet && hidden(room.meet.byId) ? null : room.meet,
    blocked: viewer ? room.blocks?.[viewer] || [] : [],
    closures: room.closures,
    closuresBuild: room.closuresBuild || null,
    members: present(room, now).filter((m) => !hidden(m.id)).map((m) => ({
      id: m.id, name: m.name, avatar: m.avatar, color: m.color,
      sharing: m.sharing, online: onlineIds.has(m.id), pos: m.pos,
    })),
  };
}

/**
 * What a phone may learn before joining, from the code alone: the group's mountain and how many are in it. Never a
 * position (until #223, older groups with no mountain recorded gave out the newest shared position here).
 */
export function roomInfo(room, now) {
  return { code: room.code, resort: room.resort || null, members: present(room, now).length };
}

/**
 * Per-socket message budget: `b` is {start, n} for the current window (or undefined). Returns [allowed, next b].
 */
export function spend(b, now, max = MSG_PER_WINDOW, windowMs = MSG_WINDOW_MS) {
  if (!b || now - b.start >= windowMs) return [true, { start: now, n: 1 }];
  if (b.n >= max) return [false, b];
  return [true, { start: b.start, n: b.n + 1 }];
}
