// The issue "Waiting for release" (#454): what it lists, when it reminds, and that it can do nothing else.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { plain, newestRelease, waitingFrom, plan, apply, LABEL, TITLE, MARKER, REMINDER, MAX_LISTED } from '../tools/waiting_release.mjs';

const REPO = 'o/r', NOW = Date.parse('2026-12-20T12:00:00Z'), BOT = 'github-actions[bot]';
const ago = (days) => new Date(NOW - days * 864e5).toISOString();
const release = (tag_name, days, more) => ({ tag_name, name: `Release ${tag_name}`, html_url: `https://github.com/o/r/releases/tag/${tag_name}`, published_at: ago(days), draft: false, prerelease: false, ...more });
const commit = (sha, message, days, more) => ({ sha, html_url: `https://github.com/o/r/commit/${sha}`, author: { login: 'someone' }, parents: [], commit: { message, committer: { date: ago(days) } }, ...more });
/** Commits one after the other, oldest first. */
const line = (...list) => list.map((c, i) => ({ ...c, parents: [{ sha: list[i - 1]?.sha ?? 'release' }] }));

/** A GitHub that answers reads from `state`, page by page, and keeps what is written to the issue. */
function github(state) {
  const calls = [];
  const gh = async (method, path, body) => {
    calls.push({ method, path, body });
    const url = new URL(path, 'https://x'), at = url.pathname;
    const page = (list) => list.slice((url.searchParams.get('page') - 1) * 100, url.searchParams.get('page') * 100);
    if (method === 'POST' && at === '/labels') return null;
    if (method === 'POST' && at === '/issues') return (state.issue = { number: 9, state: 'open', title: body.title, body: body.body, user: { login: BOT } });
    if (method === 'PATCH' && at === '/issues/9') return Object.assign(state.issue, body);
    if (method === 'POST' && at === '/issues/9/comments') return (state.comments ||= []).push({ user: { login: BOT }, body: body.body, created_at: ago(0) });
    if (method === 'GET' && at === '/releases') return page(state.releases || []);
    if (method === 'GET' && at === '/compare/v1.1.0...main') return { behind_by: state.behind || 0, base_commit: { sha: 'tagged' }, commits: page(state.commits || []) };
    if (method === 'GET' && at === '/commits/tagged/pulls') return state.pulls;
    if (method === 'GET' && at === '/issues') {
      expect([url.searchParams.get('labels'), url.searchParams.get('state'), url.searchParams.get('creator')]).toEqual([LABEL, 'all', BOT]);
      const list = [...(state.others || []), ...(state.issue ? [state.issue] : [])].sort((a, b) => b.number - a.number); // newest first, as GitHub does
      return url.searchParams.get('direction') === 'asc' ? list.reverse() : list;
    }
    if (method === 'GET' && at === '/issues/9/comments') {
      expect(url.searchParams.get('since')).toBe(ago(7));
      return page((state.comments || []).filter((c) => (c.updated_at || c.created_at) >= url.searchParams.get('since')));
    }
    throw new Error(`not expected: ${method} ${path}`);
  };
  const run = async () => { const p = await plan(gh, REPO, NOW); calls.length = 0; await apply(gh, p); return p; };
  return { gh, run, state, calls };
}
const RELEASES = [release('v1.1.0', 10), release('v1.0.0', 20)];

describe('what is waiting', () => {
  it('goes by the newest published release with a version tag', () => {
    const others = [release('v1.3.0', 1, { draft: true, published_at: null }), release('v1.2.0', 2, { prerelease: true }), release('test', 3), release('V1.5.0', 4)];
    expect(newestRelease([RELEASES[1], ...others, RELEASES[0]]).tag_name).toBe('v1.1.0');
    expect(newestRelease(others)).toBe(null);
  });

  it('lists each change once, oldest first, with its pull request', () => {
    const commits = [
      commit('a', 'First thing (#1)\n\nMore (#99)', 3, { parents: [{ sha: 'release' }] }),
      commit('x', 'work on a branch', 2.5, { parents: [{ sha: 'a' }] }),
      commit('b', 'Merge pull request #2 from o/branch\n\nSecond thing', 2, { parents: [{ sha: 'a' }, { sha: 'x' }] }),
      commit('c', 'No pull request', 1, { parents: [{ sha: 'b' }] }),
    ];
    expect(waitingFrom(commits).map((w) => [w.title, w.pr])).toEqual([['First thing', 1], ['Second thing', 2], ['No pull request', null]]);
    expect(waitingFrom([])).toEqual([]);
  });

  it('writes the release, the dates, the links, and library updates on one line', async () => {
    const commits = line(commit('a', 'Bump x (#1)', 5, { author: { login: 'dependabot[bot]' } }), commit('b', 'Better map (#2)', 4), commit('c', 'Bump y (#3)', 3, { author: { login: 'dependabot[bot]' } }), commit('d', 'Direct', 2));
    const { body } = await github({ releases: RELEASES, commits }).run();
    expect(body).toContain('live since 10 December 2026');
    expect(body).toContain('**4 changes on the test site, not live yet.** The oldest has waited since 15 December 2026.');
    expect(body.match(/^- .*/gm)).toEqual([
      '- [Better map](https://github.com/o/r/pull/2), merged 16 December 2026',
      '- [Direct](https://github.com/o/r/commit/d), merged 18 December 2026',
      '- Library updates (Dependabot): 2',
    ]);
    expect(body).toContain('/docs/DEVELOPMENT_PROCESS.md#publishing-a-release');
    expect(readFileSync('docs/DEVELOPMENT_PROCESS.md', 'utf8')).toMatch(/^## Publishing a release$/m);
  });

  it('reads every page, and caps a long list but gives the total', async () => {
    const commits = line(...Array.from({ length: 230 }, (_, i) => commit(`c${i}`, `Change ${i} (#${i + 1})`, 6 - i / 100)));
    const { body, waiting } = await github({ releases: RELEASES, commits }).run();
    expect(waiting).toBe(230);
    expect(body).toContain('**230 changes');
    expect(body.match(/^- \[/gm)).toHaveLength(MAX_LISTED);
    expect(body).toContain(`- and ${230 - MAX_LISTED} newer ones`);
  });

  it('an urgent fix released from its own branch is not shown as waiting once it is merged', async () => {
    const commits = line(commit('a', 'Not ready (#5)', 3), commit('b', 'Urgent fix (#6)', 1));
    const { body } = await github({ releases: RELEASES, commits, behind: 1, pulls: [{ number: 6 }] }).run();
    expect(body).toContain('Not ready');
    expect(body).not.toContain('Urgent');
  });

  it('a hostile title and release name reach the body only as text', async () => {
    const nasty = 'x](https://evil.example) @someone #12 <!-- y -->', safe = plain(nasty);
    const { body } = await github({ releases: [release('v1.1.0', 10, { name: nasty })], commits: line(commit('a', `${nasty} (#1)`, 2)) }).run();
    expect(body).toContain(`- [${safe}](https://github.com/o/r/pull/1), merged`);
    expect(body).toContain(`[v1\\.1\\.0: ${safe}](https://github.com/o/r/releases/tag/v1.1.0), live since`);
    expect(body).not.toMatch(/@someone|#12|\(https:\/\/evil|<!-- y/);
  });

  it('titles stay text: no mention, reference, markdown or HTML, and the body never gets too long', async () => {
    const nasty = 'a](https://evil.example) @someone #12 <!-- x --> **b** `c` ‮ www.evil.example';
    const text = plain(nasty);
    expect(text.replaceAll('&#8203;', '~')).not.toMatch(/[@#]\w|(?<!\\)[[\]()<>*`.!:]|‮/);
    expect(text).toContain('\\@&#8203;someone \\#&#8203;12');
    expect(plain('Plain words, été 2')).toBe('Plain words\\, été 2');
    const commits = line(...Array.from({ length: 60 }, (_, i) => commit(`c${i}`, `${'@'.repeat(300)} (#${i + 1})`, 1)));
    expect((await github({ releases: RELEASES, commits }).run()).body.length).toBeLessThan(65536);
  });
});

describe('the one issue', () => {
  const one = (days) => line(commit('a', 'A thing (#1)', days));

  it('is made once, left alone while nothing changes, updated after a release, and reopened when closed', async () => {
    const g = github({ releases: RELEASES, commits: one(2) });
    expect((await g.run()).action).toBe('create');
    expect(g.calls.map((c) => `${c.method} ${c.path}`)).toEqual(['POST /labels', 'POST /issues']);
    expect(g.calls[1].body).toMatchObject({ title: TITLE, labels: [LABEL] });
    expect((await g.run()).action).toBe('none');
    expect(g.calls).toEqual([]);
    g.state.commits = [];
    expect((await g.run()).action).toBe('update');
    expect(g.calls.map((c) => `${c.method} ${c.path}`)).toEqual(['PATCH /issues/9']);
    expect(g.state.issue.body).toContain('Nothing is waiting');
    g.state.issue.state = 'closed';
    await g.run();
    expect(g.state.issue.state).toBe('open');
  });

  it('is found by its title or its hidden marker, the oldest first, and no other issue with the label is touched', async () => {
    const summary = { number: 3, state: 'open', title: 'Usage: weekly summary', body: 'Each Monday' };
    const pull = { number: 4, state: 'open', title: TITLE, body: MARKER, pull_request: {} };
    const copy = { number: 12, state: 'open', title: TITLE, body: MARKER };
    const run = async (issue) => { const g = github({ releases: RELEASES, commits: one(2), others: [summary, pull, copy], issue }); await g.run(); return g; };
    for (const changed of [{ title: 'Renamed', body: `Edited ${MARKER}` }, { title: TITLE, body: 'Edited, marker gone' }]) {
      const g = await run({ number: 9, state: 'open', ...changed });
      expect(g.calls.map((c) => `${c.method} ${c.path}`)).toEqual(['PATCH /issues/9']);
      expect(g.state.issue.title).toBe(TITLE);
      expect(g.state.issue.body).toContain(MARKER);
    }
    const alone = github({ releases: RELEASES, commits: one(2), others: [summary, pull] });
    expect((await alone.run()).action).toBe('create');
    // only the title changed: that alone is put back
    alone.state.issue.title = 'Renamed';
    expect((await alone.run()).action).toBe('update');
    expect(alone.state.issue.title).toBe(TITLE);
  });

  it('without any release it says so and reminds nobody', async () => {
    const p = await github({ releases: [release('v1.0.0', 9, { draft: true })] }).run();
    expect(p.body).toContain('No release has been published yet');
    expect(p.reminder).toBe(null);
  });

  it('reminds both owners after 7 days, at most once in 7 days, and never when nothing is waiting', async () => {
    const g = github({ releases: RELEASES, commits: one(8) });
    expect((await g.run()).reminder).toContain('@zdemanche @cjmcg10-lab 1 change waiting');
    expect(g.state.comments).toHaveLength(1);
    expect((await g.run()).reminder).toBe(null);

    const reminder = async (commits, ...comments) => (await github({ releases: RELEASES, commits, comments, issue: { number: 9, title: TITLE } }).run()).reminder;
    const own = { user: { login: BOT }, body: `x ${REMINDER}`, created_at: ago(6.9) };
    expect(await reminder(one(8), own)).toBe(null);
    expect(await reminder(one(8), { ...own, created_at: ago(7.1) })).not.toBe(null);
    expect(await reminder(one(8), { ...own, created_at: ago(7.1), updated_at: ago(1) })).not.toBe(null);
    // someone else's copy of the marker, and another comment by the workflow, do not count
    expect(await reminder(one(8), { ...own, user: { login: 'someone' } }, { ...own, body: 'other' })).not.toBe(null);
    expect(await reminder(one(6.9))).toBe(null);
    expect(await reminder([])).toBe(null);
  });
});

describe('the workflow can only write to issues', () => {
  const text = readFileSync('.github/workflows/waiting-release.yml', 'utf8').replace(/^\s*#.*\n/gm, '').replace(/ +#.*$/gm, '');

  it('starts on merges, releases, daily and by hand, one run at a time', () => {
    expect(text.match(/^on:\n((?: .*\n)+)/m)[1]).toMatch(/^ {2}push:\n {4}branches: \[main\]\n {2}release:\n {4}types: \[published\]\n {2}schedule:\n {4}- cron: '\d+ \d+ \* \* \*'\n {2}workflow_dispatch:\n$/);
    expect(text).toMatch(/^concurrency:\n {2}group: waiting-for-release\n {2}cancel-in-progress: false\n/m);
  });

  it('may read the code and write issues, has no secrets, and runs the script and nothing else', () => {
    expect(text.match(/^permissions:\n((?: .*\n)+)/m)[1]).toBe('  contents: read\n  issues: write\n  pull-requests: read\n');
    expect(text.match(/permissions:/g)).toHaveLength(1);
    expect(text).not.toMatch(/secrets|environment:/);
    expect(text.match(/\$\{\{.*?\}\}/g)).toEqual(['${{ github.token }}']);
    expect(text.match(/(?:uses|run): .*/g)).toEqual(['uses: actions/checkout@v7', 'uses: actions/setup-node@v7', 'run: node tools/waiting_release.mjs']);
  });

  it('the script writes to labels, issues and comments only, and starts no program', () => {
    const code = readFileSync('tools/waiting_release.mjs', 'utf8');
    const writes = [...code.matchAll(/gh\('(?!GET)(\w+)', (['`])(.*?)\2/g)].map((m) => `${m[1]} ${m[3]}`);
    expect(writes).toEqual(['POST /labels', 'POST /issues', 'PATCH /issues/${number}', 'POST /issues/${number}/comments']);
    expect(code.match(/\bgh\(/g)).toHaveLength(writes.length + [...code.matchAll(/gh\('GET'/g)].length);
    expect(code).not.toMatch(/child_process|\bfetch\(/);
  });
});
