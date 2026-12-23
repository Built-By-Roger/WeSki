import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { Guide, Speaker } from '../src/voice.js';

describe('spoken directions', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('say every sentence: only the first one cuts off what is being said', () => {
    const heard = [];
    vi.stubGlobal('speechSynthesis', { cancel: () => { heard.length = 0; }, speak: (u) => heard.push(u.text), getVoices: () => [] });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    const speaker = new Speaker(), guide = new Guide((m) => `${m} metres`);
    const steps = [{ kind: 'ski', name: 'Wall', dist: 300, over: true }], nav = { route: { steps, time: 60 }, name: 'Hut', fresh: true, wayOn: { title: 'x', text: 'y' } };
    speaker.say('old');
    speaker.sayAll(guide.update(nav, 5), nav.fresh);
    expect(heard).toEqual(['Ski Wall. 1 minute to Hut. Caution: that is above your limit.', 'Caution: the way on from Hut is above your limit.']);
    speaker.sayAll(['Turn left.']);
    expect(heard.length).toBe(3);   // an ordinary sentence waits for its turn
    expect(readFileSync('src/main.js', 'utf8')).toContain('speaker.sayAll(guide.update(nav, S.me?.speed || 0), nav.fresh)');
  });
});
