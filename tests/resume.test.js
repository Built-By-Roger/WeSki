import { describe, it, expect } from 'vitest';
import { reopened } from '../src/resume.js';

const group = { code: 'ABC234', resort: 'stowe' };

describe('opening the app again while in a group (src/resume.js)', () => {
  it('sharing was on: rejoins with sharing off and offers to resume', () => {
    expect(reopened({ ...group, sharing: true }, false)).toEqual({ ...group, sharing: false, resume: true });
  });
  it('the offer stays until it is answered, however often the app is closed', () => {
    const once = reopened({ ...group, sharing: true }, false);
    expect(reopened(reopened(once, false), false)).toEqual({ ...group, sharing: false, resume: true });
  });
  it('sharing was paused by the person: nothing is offered', () => {
    expect(reopened({ ...group, sharing: false }, false)).toEqual({ ...group, sharing: false, resume: false });
  });
  it('a Reload tapped moments ago changes nothing: sharing goes on, and an open offer stays open', () => {
    expect(reopened({ ...group, sharing: true }, true)).toEqual({ ...group, sharing: true });
    expect(reopened({ ...group, sharing: false, resume: true }, true)).toEqual({ ...group, sharing: false, resume: true });
  });
  it('no group: nothing to rejoin', () => {
    expect(reopened(null, false)).toBeNull();
  });
});
