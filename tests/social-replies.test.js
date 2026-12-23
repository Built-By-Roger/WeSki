// Comment replies (tools/marketing/replies.mjs, issue #616): the skip list, the check, the fixed replies, the facts.
import { describe, it, expect } from 'vitest';
import { skipReason, checkReply, fixedReply, facts, postInfo, sortComments, prices } from '../tools/marketing/replies.mjs';
import { PLANS } from '../worker/accounts.js';

const index = [{ id: 'killington', name: 'Killington' }, { id: 'smugglers-notch', name: "Smugglers' Notch" }, { id: 'jay-peak', name: 'Jay Peak' }];
const s = { posts: [
  { date: '2026-12-21', time: '12:30', type: 'guess', mountains: ['killington', 'smugglers-notch'] },
  { date: '2026-12-23', time: '12:30', type: 'flyover', mountains: ['jay-peak'] },
] };
const guess = postInfo('2026-12-21-1230-guess-killington', s, index);
const fly = postInfo('2026-12-23-1230-flyover-jay-peak-dry', s, index);

describe('what a person answers', () => {
  it('skips safety, payments, accounts, complaints and links', () => {
    expect(skipReason('my friend got hurt using this')).toMatch(/safety/);
    expect(skipReason('I want a refund')).toMatch(/refund/);
    expect(skipReason("can't log in to my account")).toMatch(/account/);
    expect(skipReason('this app is a scam')).toBeTruthy();
    expect(skipReason('check out www.spam.example')).toMatch(/link/);
    expect(skipReason('so cool!! 🔥')).toBeNull();
    expect(skipReason('what app is this?')).toBeNull();
  });
});

describe('the check before any reply', () => {
  it('lets a good reply through', () => {
    expect(checkReply('Thanks! Open skiwithme.builtbyroger.app and add it to your home screen 🙌', fly)).toBeNull();
    expect(checkReply(`The map is free; the Week Pass is $${PLANS.week.price}.`, fly)).toBeNull();
  });
  it('refuses links, mentions, wrong prices, promises, long text', () => {
    expect(checkReply('See https://evil.example', fly)).toMatch(/link/);
    expect(checkReply('Ask @someone', fly)).toMatch(/mention/);
    expect(checkReply('Only $1.99!', fly)).toMatch(/price/);
    expect(checkReply('We guarantee it works', fly)).toMatch(/promise/);
    expect(checkReply('x'.repeat(301), fly)).toMatch(/longer/);
    expect(checkReply('', fly)).toBe('empty');
  });
  it('never names the answer or the other choice on a guess', () => {
    expect(checkReply("It's Killington!", guess)).toMatch(/guess/);
    expect(checkReply('Not Smugglers, sorry', guess)).toMatch(/guess/);
    expect(checkReply('No spoilers 😉 The answer goes up in our Story.', guess)).toBeNull();
    expect(checkReply('Killington looks great', fly)).toBeNull();
  });
});

describe('the fixed replies (backup)', () => {
  it('fits common comments and always passes the check', () => {
    for (const [text, info] of [['is it killington??', guess], ['how much is it', fly], ['is it on android', fly], ['what app is this', fly], ['🔥🔥', fly], ['love this', fly]]) {
      const r = fixedReply(text, info);
      expect(r, text).toBeTruthy();
      expect(checkReply(r, info), text).toBeNull();
    }
    expect(fixedReply('is it killington??', guess)).toMatch(/spoilers/i);
    expect(fixedReply('the snow at the base was patchy yesterday', fly)).toBeNull();
  });
});

describe('facts and sorting', () => {
  it('the facts carry every pass price from PLANS', () => {
    const f = facts(Array.from({ length: 1343 }, () => ({})));
    for (const p of prices()) expect(f).toContain(p);
    expect(f).toContain('More than 1300 mountains');
  });
  it('sends at most the room left today, one per person per post, and skips to a person', () => {
    const c = (id, user, text) => ({ id, user, text, media: '9', post: '2026-12-23-1230-flyover-jay-peak' });
    const { todo, person } = sortComments([c('1', 'a', 'cool'), c('2', 'a', 'nice'), c('3', 'b', 'refund pls'), c('4', 'd', 'wow'), c('5', 'e', 'sick')], s, index, 2);
    expect(todo.map((x) => x.id)).toEqual(['1', '4']);
    expect(person.map((x) => x.id)).toEqual(['3']);
    expect(todo[0]).toMatchObject({ kind: 'flyover', mountain: 'Jay Peak' });
  });
});
