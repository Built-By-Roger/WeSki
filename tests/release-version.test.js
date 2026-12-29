// The version taken from the release tag, and the refusal of a mistyped one (tools/release_version.mjs, #1029).
import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { versionOfTag, newestVersion, versionFor } from '../tools/release_version.mjs';

const SCRIPT = resolve('tools/release_version.mjs');

describe('the version of a run', () => {
  it('is the number in a well-written tag', () => {
    expect(versionOfTag('v1.4.0')).toBe('1.4.0');
    expect(versionOfTag('v10.0.12')).toBe('10.0.12');
  });

  it.each(['V1.4.0', 'v.1.4.0', 'v1.4', 'v1', '1.4.0', 'v1.4.0.1', 'v1..0', 'v1.4.0-beta.1', 'v1.04.0', 'v1.4.0 ', 'v1.4.0\n', 'test', '', 'v1.4.0;ls', '$(ls)'])('refuses the tag %j', (tag) => {
    expect(() => versionOfTag(tag)).toThrow(/is not a version.*for example v1\.4\.0/);
  });

  it('is the highest version among the tags when there is no tag, not the last in the list or the alphabet', () => {
    expect(newestVersion(['v1.10.0', 'v1.9.5', 'v1.2.3'])).toBe('1.10.0');
    expect(newestVersion(['v2.0.0', 'v1.99.99', 'marketing-assets-2026-12', 'v3', 'v4.0.0-beta'])).toBe('2.0.0');
  });

  it('reads the older spellings, so a hand run is never numbered below a released version', () => {
    const today = ['v.1.3.0', 'V1.2.3', 'v1.0.0', 'v1.1.0', 'v1.2.0', 'v1.2.1', 'v1.2.2', 'v1.2.3'];
    expect(newestVersion(today)).toBe('1.3.0');
    expect(newestVersion([...today, 'v1.3.1'])).toBe('1.3.1');
  });

  it('stops when no tag can be read, rather than guess', () => {
    expect(() => newestVersion(['test'])).toThrow(/No version tag/);
  });

  it('comes from the tag for a release, and from the tags for main, a branch or a pull request', () => {
    const tags = () => ['v1.4.0', 'v1.5.0'];
    expect(versionFor('refs/tags/v1.4.0', tags)).toBe('1.4.0');
    for (const ref of ['refs/heads/main', 'refs/heads/v9.9.9', 'refs/pull/7/merge', '']) expect(versionFor(ref, tags), ref).toBe('1.5.0');
  });
});

describe('the script the workflows run', () => {
  /** A repository of its own whose "origin" has these tags; the script is run in it as a workflow would. */
  const run = (ref, tags = []) => {
    const dir = mkdtempSync(join(tmpdir(), 'release-version-'));
    try {
      const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args], { cwd: dir, stdio: 'pipe' });
      git('init', '-q');
      git('commit', '-q', '--allow-empty', '-m', 'x');
      git('remote', 'add', 'origin', dir);
      for (const t of tags) git('tag', '-a', t, '-m', t);
      const out = join(dir, 'output');
      const { status, stdout } = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_REF: ref, GITHUB_OUTPUT: out } });
      let output = '';
      try { output = readFileSync(out, 'utf8'); } catch { /* nothing was written */ }
      return { status, stdout, output };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it('hands the version of a good tag to the build', () => {
    expect(run('refs/tags/v1.4.0')).toMatchObject({ status: 0, output: 'version=1.4.0\n' });
  });

  it('fails with a clear message for a mistyped tag, and hands over nothing', () => {
    const r = run('refs/tags/v.1.4.0', ['v1.3.0']);
    expect(r).toMatchObject({ status: 1, output: '' });
    expect(r.stdout).toMatch(/^::error title=No version::The tag "v\.1\.4\.0" is not a version\./);
  });

  it('asks the repository for its tags on a hand run on main', () => {
    expect(run('refs/heads/main', ['v1.2.3', 'v.1.3.0', 'other'])).toMatchObject({ status: 0, output: 'version=1.3.0\n' });
    expect(run('refs/heads/main')).toMatchObject({ status: 1, output: '' });
  });
});
