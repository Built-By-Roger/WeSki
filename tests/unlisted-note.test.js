// #649: a run the resort's list does not name is called a connecting piece only when it is short and has no name.
import { describe, it, expect } from 'vitest';
import { unlistedNote } from '../src/ontrail.js';
import en from '../src/i18n/en.js';

const PIECE = 'Connecting piece: not named on the resort’s trail list';
const RUN = 'Not named on the resort’s trail list';

describe('unlistedNote', () => {
  it('says nothing about a run on the list', () => {
    expect(unlistedNote({ name: 'Vulcún', len: 1900 })).toBe(null);
    expect(unlistedNote(null)).toBe(null);
  });
  it('a named run is a real run, however short', () => {
    expect(unlistedNote({ unl: 1, name: 'Piste Pauli', len: 650 })).toBe(RUN);
    expect(unlistedNote({ unl: 1, name: 'Stub', len: 40 })).toBe(RUN);
  });
  it('an unnamed run longer than 100 m is a real run', () => {
    expect(unlistedNote({ unl: 1, len: 101 })).toBe(RUN);
  });
  it('only a short unnamed piece is a connecting piece', () => {
    expect(unlistedNote({ unl: 1, len: 100 })).toBe(PIECE);
    expect(unlistedNote({ unl: 1, name: '  ', len: 30 })).toBe(PIECE);
    expect(unlistedNote({ unl: 1 })).toBe(PIECE);
  });
  it('both sentences are in the language files', () => {
    const all = Object.values(en);
    expect(all).toContain(PIECE);
    expect(all).toContain(RUN);
  });
});
