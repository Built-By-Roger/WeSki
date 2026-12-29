// "Invite your crew" (#606, src/invite.js): the message and how it is shared, with stand-ins for the browser.
import { describe, it, expect } from 'vitest';
import { inviteMessage, shareInvite } from '../src/invite.js';
import { useTable } from '../src/i18n.js';
import fr from '../src/i18n/fr.js';
import { readFileSync } from 'node:fs';

const nav = ({ share, copy } = {}) => {
  const sent = [];
  return {
    sent,
    ...(share && { share: async (data) => { sent.push(['share', data]); if (share !== true) throw Object.assign(new Error('no'), { name: share }); } }),
    clipboard: { writeText: async (text) => { sent.push(['copy', text]); if (copy === false) throw new Error('denied'); } },
  };
};

describe('the invite message', () => {
  it('names the code and the link', () => {
    expect(inviteMessage('https://skiwithme.builtbyroger.app', 'K7M2QX'))
      .toBe('Ski with me on SkiWithMe — join my group with code K7M2QX: https://skiwithme.builtbyroger.app/join#K7M2QX');
  });
  it('every language keeps the code and the link', async () => {
    for (const lang of ['de', 'es', 'fr', 'it', 'pt', 'nl', 'ja', 'ko', 'zh']) {
      const text = (await import(`../src/i18n/${lang}.js`)).default[2623];
      expect(text, lang).toContain('{0}');
      expect(text, lang).toContain('{1}');
    }
  });
  it('translates the message through the language table', () => {
    useTable('fr', fr);
    try {
      expect(inviteMessage('https://skiwithme.builtbyroger.app', 'K7M2QX'))
        .toBe(fr[2623].replace('{0}', 'K7M2QX').replace('{1}', 'https://skiwithme.builtbyroger.app/join#K7M2QX'));
    } finally { useTable('en', null); }
  });
  it('the phone apps put the site address in, not the app\'s own (ios-beta/prepare.mjs)', () => {
    expect(readFileSync('src/main.js', 'utf8')).toContain('inviteMessage(location.origin, S.group.code)');
    expect(readFileSync('ios-beta/prepare.mjs', 'utf8')).toContain('replace(main,"location.origin, S.group.code"');
  });
});

describe('sharing it', () => {
  it('uses the share sheet when there is one', async () => {
    const n = nav({ share: true });
    expect(await shareInvite('hi', n)).toBe('shared');
    expect(n.sent).toEqual([['share', { text: 'hi' }]]);
  });
  it('does nothing more when the person closes or already opened the share sheet', async () => {
    for (const err of ['AbortError', 'InvalidStateError']) {
      const n = nav({ share: err });
      expect(await shareInvite('hi', n), err).toBe('cancelled');
      expect(n.sent, err).toHaveLength(1);
    }
  });
  it('copies when the share sheet refuses or is missing', async () => {
    const refused = nav({ share: 'NotAllowedError' });
    expect(await shareInvite('hi', refused)).toBe('copied');
    expect(refused.sent.at(-1)).toEqual(['copy', 'hi']);
    const missing = nav();
    expect(await shareInvite('hi', missing)).toBe('copied');
    expect(missing.sent).toEqual([['copy', 'hi']]);
  });
  it('says so when nothing works, so the code can be shown instead', async () => {
    expect(await shareInvite('hi', nav({ copy: false }))).toBe('failed');
    expect(await shareInvite('hi', {})).toBe('failed');
    expect(await shareInvite('hi', null)).toBe('failed');
  });
});
