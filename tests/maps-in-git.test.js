import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';

// Map files live in R2 (tools/maps_r2.mjs); only Jay Peak stays in git because the tests load it (2026-12-14).
describe('map files in git', () => {
  it('holds no mountain folder but Jay Peak', () => {
    let files;
    try { files = execFileSync('git', ['ls-files', 'public/data'], { encoding: 'utf8' }).split('\n').filter(Boolean); } catch { return; } // not a git checkout
    const folders = [...new Set(files.filter((f) => f.split('/').length > 3).map((f) => f.split('/')[2]))];
    expect(folders).toEqual(['jay-peak']);
  });
});
