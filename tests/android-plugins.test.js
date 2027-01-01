// The emulated phone's questions to the native plugins (#1090, ios-beta/plugin_test.mjs): the shrunk Android app must answer as
// the unshrunk one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CALLS, differences } from '../ios-beta/plugin_test.mjs';

const app = () => ({ plugins: { LiveCard: ['end:promise', 'update:promise'] }, answers: { 'LiveCard.end': { answer: 'undefined' } } });

describe('the shrunk Android app against the unshrunk one', () => {
  it('is the same', () => expect(differences(app(), app())).toEqual([]));
  it('has lost a plugin, a method or an answer', () => {
    const noPlugin = app(), noMethod = app(), refused = app();
    delete noPlugin.plugins.LiveCard;
    noMethod.plugins.LiveCard.pop();
    refused.answers['LiveCard.end'] = { refused: 'x' };
    for (const broken of [noPlugin, noMethod, refused]) expect(differences(app(), broken)).toHaveLength(1);
  });
  it('asks every plugin of our own', () => {
    const android = readFileSync('ios-beta/configure_android.py', 'utf8');
    const ours = new Set([...android.matchAll(/registerPlugin\((\w+)Plugin\.class\)/g)].map((m) => m[1]));
    expect(ours.size).toBeGreaterThan(4);
    for (const name of ours) expect(CALLS.map(([plugin]) => plugin)).toContain(name);
  });
});
