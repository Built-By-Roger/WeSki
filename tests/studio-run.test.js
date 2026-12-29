// tools/studio_run.mjs with OpenStreetMap switched off (#661): the Studio page gets the reason in plain words. A pretend
// curl stands in for R2, so nothing leaves this computer.
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'studio-run-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const status = join(dir, 'status.json');
for (const d of ['tools', 'public/data', 'bin']) mkdirSync(join(dir, d), { recursive: true });
writeFileSync(join(dir, 'public/data/r2.json'), JSON.stringify({ bucket: 'b', ids: [] }));
writeFileSync(join(dir, 'tools/osm_source.py'), readFileSync('tools/osm_source.py', 'utf8').replace(/^OWNER_APPROVED_HOST = \S+/m, 'OWNER_APPROVED_HOST = None'));
writeFileSync(join(dir, 'bin/curl'), `#!${process.execPath}
const fs = require('fs'), a = process.argv.slice(2), after = (k) => a[a.indexOf(k) + 1];
if (a.includes('PUT')) { fs.copyFileSync(after('--data-binary').slice(1), ${JSON.stringify(status)}); console.log('{"success":true}'); }
else if (fs.existsSync(${JSON.stringify(status)})) fs.copyFileSync(${JSON.stringify(status)}, after('-o'));
else process.exit(22);
`);
chmodSync(join(dir, 'bin/curl'), 0o755);
const run = (runId, ...args) => {
  const r = spawnSync(process.execPath, [resolve('tools/studio_run.mjs'), 'some-mountain', ...args], { cwd: dir, encoding: 'utf8',
    env: { ...process.env, PATH: `${join(dir, 'bin')}:${process.env.PATH}`, PIPE_WORK: join(dir, 'work'), CLOUDFLARE_ACCOUNT_ID: 'x', GITHUB_RUN_ID: runId, GITHUB_REPOSITORY: 'o/r' } });
  return { code: r.status, status: existsSync(status) ? JSON.parse(readFileSync(status, 'utf8')) : null };
};

describe('a Studio rebuild while OpenStreetMap is switched off', () => {
  it('fails at once, saying who decides, and the workflow\'s general message does not replace that', () => {
    const built = run('1', 'build', 'studio/edits/some-mountain/1.json');
    expect(built.code).toBe(1);
    expect(built.status).toMatchObject({ state: 'failed', steps: [], edits: 'studio/edits/some-mountain/1.json' });
    expect(built.status.why).toMatch(/^rebuilds are switched off until an owner approves the source for OpenStreetMap data/);
    expect(run('1', 'fail', 'It stopped before it started').status.why).toBe(built.status.why);
    expect(run('2', 'fail', 'It stopped before it started').status.why).toBe('It stopped before it started');
  });
});
