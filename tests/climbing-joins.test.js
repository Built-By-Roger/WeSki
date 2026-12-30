import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { forPreview, settled } from '../tools/climbing_joins.mjs';

const J = { a: 1, b: 2, up: 6, len: 30, from: ['trail:#7', 'trail:Blue', '60.1,8.1'], to: ['Lift (base)', '60.2,8.2'] };
const J2 = { ...J, a: 3, from: ['trail:#8', 'trail:Blue', '60.3,8.3'] };
const R = { id: 'a', climbing: [J, J2] };
const why = 'skiers push across, seen on the piste map 2026-12-30';

describe('joins that climb since a map got better heights', () => {
  it('a map without any goes live as it is', () => expect(settled({ id: 'a' })).toEqual({ id: 'a' }));
  it('each needs its own decision, and the mark does not go live', () => {
    expect(() => settled(R)).toThrow(/trail:#7 .*no decision\n.*trail:#8 .*no decision/);
    expect(() => settled(R, { joins_kept: [['trail:#7', 'Lift (base)', why]] })).toThrow(/^[^#]*trail:#8 [^#]*$/);
    expect(settled(R, { joins_kept: [['trail:#7', 'Lift (base)', why], ['60.3,8.3', '60.2,8.2', why]] })).toEqual({ id: 'a' });
  });
  it('a decision without a reason, or for more than one join, does not count', () => {
    for (const k of [['trail:#7', 'Lift (base)'], ['trail:#7', 'Lift (base)', ' '], 'trail:#7']) expect(() => settled({ climbing: [J] }, { joins_kept: [k] })).toThrow('is not [from, to, why');
    expect(() => settled(R, { joins_kept: [['trail:Blue', 'Lift (base)', why]] })).toThrow('more than one join');
  });
  it('a join taken out by drop_links must be gone from the map', () => {
    expect(() => settled({ climbing: [J] }, { drop_links: [['trail:Blue', 'Lift (base)', why]] })).toThrow('build it again');
  });
});

it('the preview takes any map, and the mark stays on it only until all is decided', () => {
  expect(forPreview(R, {})).toEqual(R);
  expect(forPreview({ id: 'a', climbing: [J] }, { joins_kept: [['trail:#7', 'Lift (base)', why]] })).toEqual({ id: 'a' });
});

describe('maps_r2.mjs push', () => {
  const dir = mkdtempSync(join(tmpdir(), 'climb-'));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  it('refuses the map before anything is sent', () => {
    for (const d of ['public/data/ok', 'public/data/a', 'tools/resorts', 'bin']) mkdirSync(join(dir, d), { recursive: true });
    writeFileSync(join(dir, 'public/data/r2.json'), '{"bucket":"b","ids":[]}');
    writeFileSync(join(dir, 'public/data/ok/resort.json'), '{"id":"ok"}');
    writeFileSync(join(dir, 'public/data/a/resort.json'), JSON.stringify(R));
    writeFileSync(join(dir, 'bin/curl'), '#!/bin/sh\necho sent >> sent\nexit 1\n', { mode: 0o755 });      // nothing leaves this machine
    const r = spawnSync(process.execPath, [resolve('tools/maps_r2.mjs'), 'push', 'ok', 'a'], { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: join(dir, 'bin') } });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('a: not pushed, joins that climb now are not settled');
    expect(spawnSync('ls', [dir], { encoding: 'utf8' }).stdout).not.toContain('sent');
  });
});
