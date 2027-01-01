// The live Worker is deployed from wrangler.assets.jsonc. wrangler.jsonc is for local development and must never
// carry the live Worker's name, or a plain `wrangler deploy` would replace the live app with test settings (#212).
import { describe, it, expect } from 'vitest';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { versionFor } from '../tools/release_version.mjs';
import { SPARE, afterBuild, look } from '../tools/ios_mac.mjs';

const jsonc = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/(^|\s)\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));

/** A workflow's text. Anchors are refused: a job that borrows its steps or secrets that way would go unread here. */
const workflow = (f, text = readFileSync(`.github/workflows/${f}`, 'utf8')) => {
  expect(text, f).not.toMatch(/^\s*(?:- )?(?:[\w-]+: )?[*&][A-Za-z]|<<:/m);
  return text;
};

describe('deploy configuration', () => {
  const live = jsonc('wrangler.assets.jsonc');
  const local = jsonc('wrangler.jsonc');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

  it('npm run deploy uses the live config', () => {
    expect(pkg.scripts.deploy).toContain('-c wrangler.assets.jsonc');
  });

  it('a job that uses a deploy or signing secret runs in the production environment, which only main and release tags may use (#324, #433)', () => {
    const anyBranch = ['CLOUDFLARE_R2_READ_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'];
    const inProduction = /^ {4}environment: (production|\$\{\{ \(github\.ref == 'refs\/heads\/main' \|\| startsWith\(github\.ref, 'refs\/tags\/v'\)\) && 'production' \|\| '' \}\})\s*(#.*)?$/m;
    /** The parts of a workflow (what is above its jobs, then each job) that use a protected secret outside the environment. */
    const wrong = (text) => {
      const [top, jobs] = text.split(/^jobs:.*\n/m);
      return [top, ...jobs.split(/^(?= {2}[\w-]+:\s*(?:#.*)?$)/m)].filter((part) => !inProduction.test(part)
        && [...part.matchAll(/\bsecrets(?:\.(\w+)|\[\s*['"](\w+)|: *inherit)|\(\s*secrets\s*\)/g)].some((m) => !anyBranch.includes(m[1] || m[2])))
        .map((part) => part.trim().split('\n')[0]);
    };
    for (const f of readdirSync('.github/workflows')) expect(wrong(workflow(f)), f).toEqual([]);
    // the check itself: each of these must be caught
    const job = (name, ...lines) => [`  ${name}`, ...lines.map((l) => `    ${l}`), ''].join('\n');
    const use = 'run: ${{ secrets.CLOUDFLARE_API_TOKEN }}', ok = job('a:', 'environment: production', use);
    expect(wrong(`on: push\njobs:\n${ok}`)).toEqual([]);
    expect(wrong(`env:\n  T: \${{ secrets.CLOUDFLARE_API_TOKEN }}\njobs:\n${ok}`)).toEqual(['env:']);
    expect(() => workflow('borrowed', 'jobs:\n  a:\n    steps: *s\n')).toThrow();
    for (const bad of [[use], ["run: ${{ secrets['CLOUDFLARE_API_TOKEN'] }}"], ['secrets: inherit'], ['run: ${{ toJSON(secrets) }}'], ['environment: production-test', use]]) {
      expect(wrong(`on: push\njobs:\n${ok}${job('b: # note', ...bad)}`), bad.join()).toEqual(['b: # note']);
    }
  });

  it('the local config cannot overwrite the live Worker', () => {
    expect(live.name).toBe('skiwithme');
    expect(local.name).not.toBe(live.name);
  });

  it('both configs carry the same stores, migrations, schedules and settings (#327)', () => {
    for (const key of ['main', 'compatibility_date', 'durable_objects', 'migrations', 'triggers']) expect(local[key], key).toEqual(live[key]);
    expect(Object.keys(local.vars).sort()).toEqual(Object.keys(live.vars).sort());
  });

  it('every store in the configs is a class the Worker exports, and every exported store is configured', () => {
    const src = readFileSync('worker/index.js', 'utf8');
    const exported = [...src.matchAll(/^export class (\w+) extends DurableObject/gm)].map((m) => m[1])
      .concat(...[...src.matchAll(/^export \{([^}]+)\} from '\.\/stores\.js'/gm)].map((m) => m[1].split(',').map((s) => s.trim())));
    const bound = live.durable_objects.bindings.map((b) => b.class_name);
    const migrated = live.migrations.flatMap((m) => m.new_sqlite_classes || []);
    expect(bound.sort()).toEqual([...exported].sort());
    expect(migrated.sort()).toEqual([...exported].sort());
  });

  it('the daily report time matches the schedule', async () => {
    const { DIGEST_CRON } = await import('../worker/digest.js');
    expect(live.triggers.crons).toContain(DIGEST_CRON);
  });
});

// Merging updates the test site; only a published release (or a hand run on its tag) goes live (#433). The conditions in
// the workflows are worked out here for each way a run can start, so a rewritten condition is judged by what it does.
// GitHub ignores capitals when it compares, so V1.5.0 fits the live job's condition too; the job "version", which every
// other job of a release waits for, refuses it (#1029).
describe('going live only with a release', () => {
  const started = (event_name, ref, prerelease) => ({ event_name, ref, event: prerelease === undefined ? {} : { release: { prerelease } } });
  const WAYS = {
    merge: started('push', 'refs/heads/main'),
    'hand run on main': started('workflow_dispatch', 'refs/heads/main'),
    'hand run on a branch': started('workflow_dispatch', 'refs/heads/v2-idea'),
    'pull request': started('pull_request', 'refs/pull/7/merge'),
    release: started('release', 'refs/tags/v1.2.0', false),
    'next release': started('release', 'refs/tags/v1.3.0', false),
    'hand run on a release tag': started('workflow_dispatch', 'refs/tags/v1.1.0'),
    'release with a capital V': started('release', 'refs/tags/V1.5.0', false),
    'release with an extra dot': started('release', 'refs/tags/v.1.5.0', false),
    'release with a missing number': started('release', 'refs/tags/v1.5', false),
    'pre-release': started('release', 'refs/tags/v1.4.0', true),
    'release without a version tag': started('release', 'refs/tags/test', false),
    'hand run on another tag': started('workflow_dispatch', 'refs/tags/test'),
  };
  const LIVE = ['release', 'next release', 'hand run on a release tag'], MAIN = ['merge', 'hand run on main'];
  // these fit the conditions on the jobs, and only the job "version" stops them
  const MISTYPED = ['release with a capital V', 'release with an extra dot', 'release with a missing number'];
  const refused = (w) => { try { versionFor(WAYS[w].ref, () => ['v1.0.0']); return false; } catch { return true; } };

  const read = (name) => {
    const text = workflow(name).replace(/^\s*#.*\n/gm, '');
    const jobs = text.split(/^jobs:.*\n/m)[1].split(/^(?= {2}[\w-]+:\s*$)/m).map((t) => [t.match(/^ {2}([\w-]+):/)[1], t]);
    return { text, on: text.match(/^on:\n((?: .*\n)+)/m)[1], jobs: Object.fromEntries(jobs) };
  };
  /** A GitHub expression (or text with ${{ }} in it) worked out for one way of starting. */
  const evaluate = (text, started, { needs = {}, inputs = {}, stopped = false } = {}) => {
    const github = JSON.parse(JSON.stringify(started).toLowerCase());
    const run = (e) => new Function('github', 'startsWith', 'needs', 'inputs', 'cancelled', 'always', `return ${e.replace(/needs\.([\w-]+)/g, "needs['$1']").replace(/\.release\./g, '.release?.').replace(/'[^']*'/g, (s) => s.toLowerCase())}`)(github, (a, b) => a.startsWith(b), needs, inputs, () => stopped, () => true);
    return /\$\{\{/.test(text) ? text.replace(/\$\{\{(.*?)\}\}/g, (_, e) => run(e)) : run(text);
  };
  const field = (job, name) => job.match(new RegExp(`^ {4}${name}: (.*?)(?: +#.*)?$`, 'm'))?.[1];
  const events = (wf) => [...wf.on.matchAll(/^ {2}(\w+):/gm)].map((m) => m[1]);
  /** Whether a job waits for the job "version", directly or through another one. */
  const waits = (wf, job) => (field(job, 'needs') || '').split(/[[\], ]+/).filter(Boolean).some((n) => n === 'version' || waits(wf, wf.jobs[n]));
  /** The ways of starting in which a job of this workflow runs. */
  const runsFor = (wf, job) => Object.keys(WAYS).filter((w) => events(wf).includes(WAYS[w].event_name) && !(waits(wf, job) && refused(w)) && (!field(job, 'if') || evaluate(field(job, 'if'), WAYS[w])));

  const deploy = read('deploy.yml');

  it('the live app is deployed only by a release or a hand run on its tag, after the tests, in the production environment', () => {
    expect(runsFor(deploy, deploy.jobs.live)).toEqual(LIVE);
    expect(field(deploy.jobs.live, 'environment')).toBe('production');
    // without the testing switches, and without the maps the Worker serves from R2
    expect(deploy.jobs.live).toMatch(/- run: node tools\/maps_r2\.mjs drop\n {6}- run: npm run build:assets\n {6}- name: Deploy/);
    expect(deploy.text.split(/^jobs:/m)[0] + deploy.jobs.live + readFileSync('package.json', 'utf8')).not.toContain('VITE_TEST_TOOLS');
  });

  it('the test site is updated only from main, and a failure there fails the run', () => {
    expect(runsFor(deploy, deploy.jobs['test-site'])).toEqual(MAIN);
    expect(deploy.jobs['test-site']).toMatch(/node tools\/preview\/deploy\.mjs --main --prebuilt && exit 0\n[^]*\n {10}exit 1\n/);
    expect(deploy.text).not.toMatch(/continue-on-error|::warning/);
  });

  it('both wait for every test, and the tests run for each of them', () => {
    const tests = Object.keys(deploy.jobs).filter((j) => !['version', 'live', 'test-site', 'test-site-build'].includes(j));
    expect(tests).toEqual(['lint-and-smoke', 'ios-prepare', 'test']);
    for (const j of tests) for (const w of [...MAIN, ...LIVE]) expect(runsFor(deploy, deploy.jobs[j]), `${j}, ${w}`).toContain(w);
    expect(field(deploy.jobs.live, 'needs')).toBe(`[version, ${tests.join(', ')}]`);
    expect(field(deploy.jobs['test-site'], 'needs')).toBe(`[${tests.join(', ')}, test-site-build]`);
    // each step exactly so: nothing that lets it fail quietly, skips the maps or takes other code than the run's own
    expect(deploy.jobs['lint-and-smoke']).toMatch(/\n {6}- run: npm run lint\n {6}- [^]*\n {6}- run: npm run smoke\n {6}- /);
    expect(deploy.jobs['ios-prepare']).toMatch(/\n {6}- run: node ios-beta\/prepare\.mjs\n {6}- run: npm run build:assets\s*$/);
    expect(deploy.jobs.test).toMatch(/\n {10}node tools\/maps_r2\.mjs pull --all\n[^]*\n {6}- run: npm test\s*$/);
    expect(deploy.text).not.toMatch(/WESKI_NO_MAPS|^\s+(- )?(ref|repository):/m);
  });

  it('a mistyped tag stops Deploy and both phone builds before anything is built (#1029)', () => {
    const TAGS = Object.keys(WAYS).filter((w) => WAYS[w].ref.startsWith('refs/tags/'));
    expect(Object.keys(WAYS).filter(refused)).toEqual([...MISTYPED, 'release without a version tag', 'hand run on another tag']);
    // the check runs for every tag, by the one shared script, with no secret; the tag's name is never put in a shell line
    const check = deploy.jobs.version.match(/\n {6}- if: (.*)\n {8}run: node tools\/release_version\.mjs\s*$/)[1];
    expect(Object.keys(WAYS).filter((w) => evaluate(check, WAYS[w]))).toEqual(TAGS);
    for (const f of ['ios-beta.yml', 'android-beta.yml']) expect(read(f).jobs.version).toMatch(/\n {6}- id: version\n {8}run: node tools\/release_version\.mjs\s*$/);
    for (const f of ['deploy.yml', 'ios-beta.yml', 'android-beta.yml']) {
      const wf = read(f), { text, jobs } = wf;
      expect(jobs.version, f).not.toMatch(/^ {4}if:|continue-on-error|secrets|environment:/m);
      // every other job waits for it, and none runs in spite of a failure
      const free = Object.keys(jobs).filter((j) => j !== 'version' && !waits(wf, jobs[j]));
      expect(free, f).toEqual(f === 'deploy.yml' ? ['test-site-build'] : []);   // that one runs on main only
      const inSpite = Object.keys(jobs).filter((j) => /always\(|failure\(|cancelled\(/.test(field(jobs[j], 'if')));
      expect(inSpite, f).toEqual(f === 'ios-beta.yml' ? ['check-mac'] : []);   // played out below (#1076)
      expect(text.match(/^jobs:[^]*/m)[0], f).not.toMatch(/\$\{\{[^}]*(github\.ref_name|github\.ref\s*\}\})/);
    }
  });

  it('both phone apps are named after the version that job found, and neither script holds one of its own (#1029)', () => {
    for (const [f, script] of [['ios-beta.yml', 'configure.py'], ['android-beta.yml', 'configure_android.py']]) {
      const { jobs } = read(f);
      expect(jobs.version).toContain('    outputs:\n      version: ${{ steps.version.outputs.version }}\n');
      expect(jobs.build).toMatch(/ {8}env:\n {10}APP_VERSION: \$\{\{ needs\.version\.outputs\.version \}\}\n(?: {10}.*\n)* {8}run: \|\n/);
      const code = readFileSync(`ios-beta/${script}`, 'utf8');
      expect(code).toContain('os.environ["APP_VERSION"]');
      expect(code).not.toMatch(/(?:VERSION_NAME = |ShortVersionString": )["']/);
    }
  });

  it('the pull-request browser tests run every script of npm run smoke once, and "smoke-test" passes only when all did', () => {
    const { jobs } = read('checks.yml');
    const all = [...JSON.parse(readFileSync('package.json', 'utf8')).scripts.smoke.matchAll(/tests\/smoke\/(\w+)\.mjs/g)].map((m) => m[1]);
    const shared = [...jobs['smoke-part'].matchAll(/^ {12}scripts: (.+)$/gm)].flatMap((m) => m[1].trim().split(/\s+/));
    expect(all.length).toBeGreaterThan(0);
    expect(shared.sort()).toEqual(all.sort());
    expect(jobs['smoke-part']).not.toMatch(/continue-on-error|^ {4}if:/m);
    // the step exactly so: nothing that skips it or lets a script fail quietly
    expect(jobs['smoke-part']).toContain(['', "      - name: Run this part's scripts", '        env:', '          SCRIPTS: ${{ matrix.scripts }}', '        run: |',
      '          for s in $SCRIPTS; do', '            echo "== tests/smoke/$s.mjs"', '            node "tests/smoke/$s.mjs"', '          done', '      - name: Keep a screenshot'].join('\n'));
    expect(field(jobs['smoke-test'], 'needs')).toBe('smoke-part');
    expect(field(jobs['smoke-test'], 'if')).toBe('always()');
    expect(jobs['smoke-test']).toMatch(/RESULT: \$\{\{ needs\.smoke-part\.result \}\}\n[^]*\n {10}test "\$RESULT" = success\s*$/);
  });

  it('the map cache every run starts from is saved on main, and only there', () => {
    const save = deploy.jobs.test.match(/name: Keep the maps[^\n]*\n {8}if: \$\{\{ !cancelled\(\) && (.*?) && steps\.maps-cache\.[^\n]*\n {8}uses: actions\/cache\/save/)[1];
    expect(Object.keys(WAYS).filter((w) => evaluate(save, WAYS[w]))).toEqual(MAIN);
     // pull requests' own copies pushed main's out of GitHub's 10 GB and every run downloaded all the maps (#632)
    for (const f of readdirSync('.github/workflows')) if (f !== 'deploy.yml') expect(read(f).text, f).not.toMatch(/actions\/cache\/save[^]*public\/data|r2-maps-v1-\$\{\{ hashFiles/);
  });

  it('no other job deploys either site', () => {
    for (const f of readdirSync('.github/workflows')) {
      for (const [name, job] of Object.entries(read(f).jobs)) {
        const lines = job.replace(/\\\n\s*/g, '').split('\n').filter((l) => !l.includes('--dry-run') && !(name === 'test-site-build' && /deploy\.mjs --local$/.test(l)));
        const deploys = lines.filter((l) => /wrangler\S*\s+(\S+\s+)*(deploy|rollback)\b|wrangler-action|npm run deploy/.test(l)).map((l) => l.trim());
        expect(deploys, `${f} ${name}: live`).toEqual(f === 'deploy.yml' && name === 'live' ? ['npx wrangler deploy -c wrangler.assets.jsonc && exit 0'] : []);
        expect(/preview\/deploy\.mjs/.test(lines.join('\n')), `${f} ${name}: test site`).toBe(f === 'deploy.yml' && name === 'test-site');
      }
    }
  });

  it('only these jobs get the token that can deploy, and no workflow runs pull-request code with the secrets', () => {
    // the Alps' radar pictures (#561) are checked on their own below, so other pull requests' lines here stay apart
    const withToken = [], alps = [];
    for (const f of readdirSync('.github/workflows')) {
      const wf = read(f);
      expect(wf.text, f).not.toContain('pull_request_target');
      for (const [name, job] of Object.entries(wf.jobs)) if (f !== 'radar-grids.yml' && (/secrets\W+CLOUDFLARE_API_TOKEN\b|\(\s*secrets\s*\)|secrets: *inherit/i.test(job))) (f === 'radar-alps.yml' ? alps : withToken).push(`${f} ${name}`); // radar-grids.yml: its own test below (#559)
    }
    expect(withToken.sort()).toEqual(['deploy.yml live', 'deploy.yml test-site', 'forecast-models.yml models', 'snow-analysis.yml snodas', 'studio.yml rebuild', 'usage.yml usage']);
  });

  it('the Alps radar job (#561) gets the token only on main, and only uploads radar pictures', () => {
    const wf = read('radar-alps.yml');
    expect(Object.keys(wf.jobs)).toEqual(['pictures']);
    expect(wf.jobs.pictures).toMatch(/\n {4}if: github\.ref == 'refs\/heads\/main'\n {4}runs-on: ubuntu-latest\n {4}environment: production\b/);
    expect(wf.text).not.toMatch(/pull_request|wrangler|deploy\.mjs|maps_r2/);
    expect([...wf.text.matchAll(/node (tools\/\S+)/g)].map((m) => m[1])).toEqual(['tools/radar_jobs/alps_upload.mjs', 'tools/radar_jobs/alps_upload.mjs']);
  });

  it('the preview features are built without the deploy token, and sent with main\'s own code (#458)', () => {
    const build = deploy.jobs['test-site-build'];
    expect(runsFor(deploy, build)).toEqual(MAIN);
    expect(build).not.toMatch(/secrets|environment:/);
    // and a combination that leaves a name undefined is never sent (the radar card's missing import, 2026-12-17)
    expect(build).toMatch(/run: bash tools\/preview\/features\.sh build\n {6}- run: npm ci\n(?: {6}#.*\n)* {6}- name: [^\n]+\n {8}run: npx eslint --quiet \.\n {6}- run: node tools\/preview\/deploy\.mjs --local\n/);
    // what test-site runs with the token loads only Node's own modules before it sends the build
    const code = readFileSync('tools/preview/deploy.mjs', 'utf8');
    expect([...code.matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]).filter((m) => !m.startsWith('node:'))).toEqual([]);
    expect(deploy.jobs['test-site']).toMatch(/tar -xf test-site\.tar[^]*deploy\.mjs --main --prebuilt/);
    // and every pull request must combine with the features on the test site before it can be merged
    expect(readFileSync('.github/workflows/checks.yml', 'utf8')).toMatch(/\n {2}lint:\n[^]*run: npm run lint\n[^]*run: bash tools\/preview\/features\.sh check\n[^]*run: npm run build:assets\n/);
  });

  it('the test-site script deploys the test-site Worker and nothing else', () => {
    const code = readFileSync('tools/preview/deploy.mjs', 'utf8').replace(/^\s*\/\/.*$/gm, '');
    expect(code.split('\n').filter((l) => /wrangler|npm.*deploy/.test(l))).toEqual(["execFileSync('npx', ['wrangler', 'deploy', '-c', 'tools/preview/wrangler.jsonc'], {"]);
    expect(jsonc('tools/preview/wrangler.jsonc').name).toBe('skiwithme-preview');
  });

  it('it starts on merges to main and on published releases, not on a pushed tag', () => {
    expect(deploy.on).toBe('  push:\n    branches: [main]\n  release:\n    types: [published]\n  workflow_dispatch:\n');
  });

  it('whatever can go live waits in one line, which nothing else shares', () => {
    const group = (w) => evaluate(deploy.text.match(/^concurrency:\n {2}group: (.*)$/m)[1], WAYS[w]);
    expect(deploy.text).toMatch(/^ {2}cancel-in-progress: false$/m);
    const live = new Set([...LIVE, ...MISTYPED].map(group)), rest = Object.keys(WAYS).filter((w) => ![...LIVE, ...MISTYPED].includes(w));
    expect(live.size).toBe(1);
    expect(rest.filter((w) => live.has(group(w)))).toEqual([]);
    expect(group('merge')).toBe(group('hand run on main'));
    expect(rest.filter((w) => !MAIN.includes(w) && group(w) === group('merge'))).toEqual([]);
  });

  it.each(['ios-beta.yml', 'android-beta.yml'])('%s builds for a release or by hand, not for a merge, with its signing secrets', (f) => {
    const wf = read(f);
    expect(events(wf)).toEqual(['release', ...(f === 'android-beta.yml' ? ['pull_request'] : []), 'workflow_dispatch']);
    expect(wf.on).toContain('  release:\n    types: [published]\n');
    expect(wf.text).not.toContain('VITE_TEST_TOOLS');
    const runs = runsFor(wf, wf.jobs.build);
    for (const w of LIVE) expect(runs, w).toContain(w);
    for (const w of ['pre-release', 'release without a version tag', ...MISTYPED]) expect(runs, w).not.toContain(w);
    for (const w of Object.keys(WAYS)) {
      const signed = [...LIVE, ...MISTYPED, ...MAIN, 'pre-release'].includes(w);
      expect(evaluate(field(wf.jobs.build, 'environment'), WAYS[w]), w).toBe(signed ? 'production' : '');
      // the steps that sign or hand out the app
      for (const [, name, cond] of wf.text.matchAll(/name: ((?:Sign|Build the Play)[^\n]*)(?:\n {8}id: [\w-]+)?\n {8}if: (.*)/g)) expect(evaluate(cond, WAYS[w]), `${name}: ${w}`).toBe(signed);
    }
  });

  describe('the spare Mac of the iPhone build (#1076)', () => {
    const ios = read('ios-beta.yml');
    // how GitHub left the job "build" in runs 52607253053, 49064171179 and 52610776446: only the message differs
    const unused = { status: 'completed', conclusion: 'cancelled', runner_id: 0, steps: [] }, used = { status: 'completed', runner_id: 7, steps: [{ name: 'Set up job' }] };
    const NO_MAC = 'The job was not acquired by Runner of type hosted even after multiple attempts';
    const ENDS = {
      success: [{ ...used, conclusion: 'success' }],
      failure: [{ ...used, conclusion: 'failure' }, 'Process completed with exit code 65.'],
      timeout: [{ ...used, conclusion: 'cancelled' }, 'The job has exceeded the maximum execution time of 35m0s'],
      'no Mac': [unused, NO_MAC],
      'newer build in its place': [unused, 'Canceling since a higher priority waiting request for skiwithme-ios-beta exists'],
      'cancelled by hand while waiting': [unused, 'The run was canceled by @someone.'],
      'cancelled by hand while building': [{ ...used, conclusion: 'cancelled' }, 'The operation was canceled.'],
    };
    /** Plays one run out: the Mac it asked for, whether it started the spare run, how its jobs ended and what TestFlight got. */
    const play = (way, build, inputs = {}) => {
      const needs = {}, out = {};
      // after a hand cancel only always() lets a later job run
      let stopped = false;
      for (const [name, job] of Object.entries(ios.jobs)) {
        const cond = field(job, 'if') || 'true', before = (field(job, 'needs') || '').split(/[[\], ]+/).filter(Boolean);
        const scope = { inputs, stopped, needs: Object.fromEntries(before.map((n) => [n, needs[n]])) };
        needs[name] = { result: 'skipped', outputs: {} };
        if (!/always\(\)/.test(cond) && (stopped || before.some((n) => needs[n].result !== 'success'))) continue;
        if (!evaluate(cond, WAYS[way], scope)) continue;
        needs[name].result = name === 'version' && refused(way) ? 'failure' : 'success';
        if (name === 'build') {
          out.mac = evaluate(field(job, 'runs-on'), WAYS[way], scope);
          expect(evaluate(job.match(/^ {6}MAC: (.*)$/m)[1], WAYS[way], scope)).toBe(out.mac);   // what the run says built it
          // the jobs list says "cancelled" for a job that got no Mac, but a condition sees "abandoned" (reported, not documented)
          needs.build = { result: build === 'no Mac' ? 'abandoned' : ENDS[build][0].conclusion, outputs: { build_number: 'its number' } };
          stopped = build.startsWith('cancelled by hand');
        }
        if (name === 'check-mac') {
          const [record, message] = ENDS[build];
          const r = afterBuild({ labels: [out.mac], ...record }, message ? [message] : []);
          out.spare = r.spare;
          if (r.failed) needs[name].result = 'failure';
        }
        if (name === 'distribute') out.number = evaluate(job.match(/ BUILD_NUMBER: (.*)$/m)[1], WAYS[way], scope);
      }
      return { mac: undefined, spare: false, number: undefined, ...out, results: Object.fromEntries(Object.entries(needs).map(([n, v]) => [n, v.result])) };
    };
    const SENT = [...MAIN, ...LIVE].filter((w) => w !== 'merge');

    it('builds on the Xcode 27 Mac and hands that build to TestFlight, and starts the spare only when GitHub had no Mac', () => {
      for (const w of SENT) {
        expect(play(w, 'success'), w).toMatchObject({ mac: 'xcode-27', spare: false, number: 'its number', results: { 'check-mac': 'skipped', distribute: 'success' } });
        expect(play(w, 'no Mac'), w).toMatchObject({ mac: 'xcode-27', spare: true, number: undefined, results: { 'check-mac': 'success', distribute: 'skipped' } });
      }
      expect(play('hand run on a branch', 'no Mac', { mac: 'macos-26' })).toMatchObject({ mac: 'macos-26', spare: true });
    });

    it.each(Object.keys(ENDS).filter((e) => !['success', 'no Mac'].includes(e)))('starts no other build, nor sends anything on, after: %s', (end) => {
      for (const w of [...SENT, 'hand run on a branch']) expect(play(w, end), w).toMatchObject({ spare: false, number: undefined, results: { distribute: 'skipped' } });
      // whatever the message says, a job that had a Mac is never built again
      expect(afterBuild({ labels: ['xcode-27'], ...ENDS.timeout[0] }, [NO_MAC]).spare).toBe(false);
    });

    it('the run on the spare Mac sends its build like any other, never starts another run, and says so when it found no Mac', () => {
      const inputs = { mac: SPARE, for_run: '7' };
      for (const w of ['hand run on a release tag', 'hand run on main']) expect(play(w, 'success', inputs), w).toMatchObject({ mac: SPARE, number: 'its number', results: { distribute: 'success' } });
      for (const end of Object.keys(ENDS)) expect(play('hand run on a release tag', end, inputs).spare, end).toBe(false);
      expect(play('hand run on a release tag', 'no Mac', inputs).results).toMatchObject({ 'check-mac': 'failure', distribute: 'skipped' });
      expect(afterBuild({ labels: [SPARE], ...unused }, [NO_MAC]).line).toMatch(/^::error title=No free Mac::GitHub had no free macos-26-intel Mac\. Nothing was built/);
    });

    it('nothing is built or started for a pre-release or a mistyped tag', () => {
      for (const w of ['pre-release', 'release without a version tag', ...MISTYPED]) expect(play(w, 'success'), w).toMatchObject({ mac: undefined, spare: false, results: { build: 'skipped', 'check-mac': 'skipped', distribute: 'skipped' } });
    });

    it('a hand run may choose either kind of Mac, no paid one, and what is typed in reaches no shell line', () => {
      expect(ios.on).toMatch(/\n {6}mac:\n {8}description: .*\n {8}type: choice\n {8}options: \[xcode-27, macos-26, macos-26-intel\]\n {8}default: xcode-27\n/);
      expect([...ios.on.matchAll(/^ {6}(\w+):$/gm)].map((m) => m[1])).toEqual(['mac', 'for_run', 'title']);
      expect(SPARE).toBe('macos-26-intel');
      const title = 'RELEASE_TITLE: ${{ github.event.release.name || github.event.release.tag_name || inputs.title }}';
      expect(ios.text.match(/^.*\binputs\b(?!:).*$/gm).map((l) => l.trim())).toEqual(["run-name: ${{ inputs.for_run && format('iPhone beta on the spare Mac, for run {0}', inputs.for_run) || '' }}",
        "runs-on: ${{ inputs.mac || 'xcode-27' }}", "MAC: ${{ inputs.mac || 'xcode-27' }}", title, title]);
    });

    it('only the Intel Mac skips the simulator launch, and the run says so', () => {
      const cond = ios.jobs.build.match(/- name: Launch on iPhone Simulator\n {8}if: (.*)\n/)[1];
      const macs = ios.on.match(/options: \[(.*)\]/)[1].split(', ');
      expect(macs.filter((mac) => !evaluate(cond.replace('env.MAC', `'${mac}'`), WAYS.release))).toEqual([SPARE]);
      expect(ios.jobs.build).toContain(`if [ "$MAC" = ${SPARE} ]; then echo "The launch on the iPhone Simulator was skipped`);
      expect(ios.jobs.build).toMatch(/- name: Build for iPhone\n(?: {8}.*\n)*? {10}xcodebuild -version\n/);
    });

    it('the jobs ask with the run\'s own token, and only the one that starts the spare may start runs', () => {
      expect(ios.jobs['check-mac']).toMatch(/\n {4}permissions:\n {6}contents: read\n {6}actions: write\n {6}checks: read\n {4}steps:\n {6}- uses: actions\/checkout@v7\n {6}- env:\n {10}GITHUB_TOKEN: \$\{\{ github\.token \}\}\n {10}RELEASE_TITLE: .*\n {8}run: node tools\/ios_mac\.mjs\n$/);
      expect(ios.text.match(/: write/g)).toHaveLength(1);
      expect(field(ios.jobs.build, 'name')).toBeUndefined();   // the script finds the job by this name
      // run again by hand, "build" stops before it builds when the spare has it
      expect(ios.jobs.build).toMatch(/\n {4}permissions:\n {6}contents: read\n {6}actions: read\n/);
      expect(ios.jobs.build).toMatch(/ {8}if: github\.run_attempt > 1\n {8}env:\n {10}GITHUB_TOKEN: \$\{\{ github\.token \}\}\n {8}run: node tools\/ios_mac\.mjs again\n {6}- run: npm ci\n/);
    });

    describe('looking up why the job ended', () => {
      /** GitHub's answers one after another (the last one stays), what was asked and how long the script waited. */
      const answers = async (list, name = 'build') => {
        const asked = [];
        let waited = 0, now;
        const gh = async (_, path) => {
          asked.push(path);
          if (!path.includes('/attempts/')) return (now[1] ? [{ message: now[1] }] : []);
          now = list.length > 1 ? list.shift() : list[0];
          return { jobs: [{ id: 5, name: 'version' }, { id: 9, name, labels: ['xcode-27'], ...now[0] }] };
        };
        const result = await look(gh, { run: 1, attempt: 2, wait: (ms) => { waited += ms; } }).catch((e) => e);
        return { result, asked, waited };
      };

      it('waits for the closed record and for GitHub\'s message, about this attempt\'s own job', async () => {
        const { result, asked } = await answers([[{ status: 'in_progress', conclusion: null, runner_id: 0, steps: [] }], [unused], [unused, NO_MAC]]);
        expect(result).toEqual({ spare: true, mac: 'xcode-27' });
        const jobs = '/actions/runs/1/attempts/2/jobs?per_page=100';
        expect(asked).toEqual([jobs, jobs, '/check-runs/9/annotations', jobs, '/check-runs/9/annotations']);
      });

      it.each([['no message', [unused]], ['a message it does not know', [unused, 'Something new']], ['a record that stays open', [{ status: 'in_progress', conclusion: null }]]])('fails rather than guess after some minutes of %s', async (_, answer) => {
        const { result, waited } = await answers([answer]);
        expect(result).toBeInstanceOf(Error);
        expect(waited).toBeGreaterThanOrEqual(120_000);
        expect(waited).toBeLessThan(240_000);   // the job itself is stopped after 5 minutes
      });

      it.each(Object.keys(ENDS).filter((e) => !['success', 'no Mac'].includes(e)))('answers at once, with no spare, after: %s', async (end) => {
        const { result, waited } = await answers([ENDS[end]]);
        expect(result).toMatchObject({ spare: false });
        expect(waited).toBe(0);
      });

      it('fails when the run has no such job', async () => {
        expect((await answers([ENDS.success], 'other')).result.message).toContain('no job "build"');
      });
    });

    describe('starting the run on the spare Mac', () => {
      const SHA = 'a'.repeat(40), made = { display_title: 'iPhone beta on the spare Mac, for run 7', html_url: 'https://github.test/run/8' };
      /** Runs the script as the workflow does, against a GitHub that answers like this; returns what it printed and sent. */
      const script = (args, { label = 'xcode-27', message = NO_MAC, runs = [], sha = SHA, down = '', env = {} } = {}) => {
        const dir = mkdtempSync(join(tmpdir(), 'ios-mac-')), log = join(dir, 'log');
        const answers = [['/jobs?', { jobs: [{ id: 9, name: 'build', labels: [label], ...unused }] }], ['/annotations', [{ message }]], ['/runs?event=', { workflow_runs: runs }], ['/commits/', { sha }], ['/dispatches', made]];
        const fake = `import { appendFileSync } from 'node:fs';
          globalThis.fetch = async (url, { method, body }) => {
            appendFileSync(${JSON.stringify(log)}, JSON.stringify([method, url.replace('https://api.github.com/repos/a/b', ''), body && JSON.parse(body)]) + '\\n');
            if (${JSON.stringify(down)} && url.includes(${JSON.stringify(down)})) return new Response('down', { status: 503 });
            return Response.json(${JSON.stringify(answers)}.find(([part]) => url.includes(part))[1]);
          };`;
        try {
          const { status, stdout } = spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(fake)}`, 'tools/ios_mac.mjs', ...args], { encoding: 'utf8',
            env: { ...process.env, GITHUB_TOKEN: 'x', GITHUB_REPOSITORY: 'a/b', GITHUB_RUN_ID: '7', GITHUB_RUN_ATTEMPT: '1', GITHUB_SHA: SHA, GITHUB_REF: 'refs/tags/v1.4.0', RELEASE_TITLE: 'Fresh snow', ...env } });
          const calls = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
          return { status, stdout, calls, sent: calls.filter(([method]) => method !== 'GET') };
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      };

      it('starts it on the release\'s own tag, with its title, and says where it is', () => {
        const r = script([]);
        expect(r.sent).toEqual([['POST', '/actions/workflows/ios-beta.yml/dispatches', { ref: 'v1.4.0', inputs: { mac: SPARE, for_run: '7', title: 'Fresh snow' } }]]);
        expect(r.calls.map((c) => c[1])).toContain('/commits/tags/v1.4.0');
        expect(r.status).toBe(0);
        expect(r.stdout).toMatch(/^::notice title=No free xcode-27 Mac::.*https:\/\/github\.test\/run\/8/);
        expect(script([], { env: { GITHUB_REF: 'refs/heads/claude/1-x', RELEASE_TITLE: '' } }).sent[0][2]).toEqual({ ref: 'claude/1-x', inputs: { mac: SPARE, for_run: '7', title: '' } });
        // the name by which it is found again is the one the workflow gives it
        const [, given] = ios.text.match(/^run-name: .*format\('(.*?)', inputs\.for_run\)/m);
        expect(given.replace('{0}', '7')).toBe(made.display_title);
      });

      it.each([['it was started before, whatever became of it', { runs: [{ display_title: 'iPhone beta' }, made] }, 0], ['the run was cancelled by hand', { message: 'The run was canceled by @someone.' }, 0],
        ['this is the run on the spare Mac', { label: SPARE }, 1], ['the branch or tag has moved', { sha: 'b'.repeat(40) }, 1], ['GitHub does not say why the build ended', { down: '/annotations' }, 1],
        ['GitHub does not say which runs there are', { down: '/runs?event=' }, 1]])('starts none when %s', (_, github, status) => {
        expect(script([], github)).toMatchObject({ sent: [], status });
      });

      it('fails with what to do when GitHub refuses to start it', () => {
        const r = script([], { down: '/dispatches' });
        expect(r.status).toBe(1);
        expect(r.stdout).toMatch(/^::error title=The spare Mac was not started::.*HTTP 503.*start one by hand on macos-26-intel/);
      });

      it('a build that somebody runs again stops when the spare Mac has it, or when that is not known', () => {
        expect(script(['again'], { runs: [{ display_title: 'iPhone beta on the spare Mac, for run 70' }] })).toMatchObject({ status: 0, stdout: '', sent: [] });
        const r = script(['again'], { runs: [made] });
        expect(r).toMatchObject({ status: 1, sent: [] });
        expect(r.stdout).toMatch(/^::error title=Already on the spare Mac::.*github\.test\/run\/8/);
        expect(script(['again'], { down: '/runs?event=' })).toMatchObject({ status: 1, sent: [] });
      });
    });
  });

  it('only a newer push to a pull request stops a running phone build', () => {
    const android = read('android-beta.yml').text.match(/^ {2}cancel-in-progress: (.*?)(?: +#.*)?$/m)[1];
    expect(Object.keys(WAYS).filter((w) => evaluate(android, WAYS[w]) !== 'false')).toEqual(['pull request']);
    expect(read('ios-beta.yml').text).not.toContain('cancel-in-progress: true');
  });

  it('testers get each signed iPhone build, and Google Play only a release', () => {
    const ios = read('ios-beta.yml'), android = read('android-beta.yml');
    expect(Object.keys(WAYS).filter((w) => evaluate(field(ios.jobs.distribute, 'if'), WAYS[w]))).toEqual([...MAIN, ...LIVE, ...MISTYPED, 'pre-release']);
    expect(ios.text).toMatch(/name: Sign and upload to TestFlight\n {8}if: /);
    expect(android.text).toMatch(/name: Build the Play Store file[^\n]*\n {8}id: play-file\n {8}if: /);
    const send = android.text.match(/name: Send the Play Store file[^\n]*\n {8}if: (.*)/)[1];
    expect(send).toContain("steps.play-file.outputs.built == 'true' && github.event_name == 'release' && ");
  });
  it('the radar grids job (#559) runs only from main, in the production environment, and uploads live only when the owner says', () => {
    const wf = read('radar-grids.yml'), text = readFileSync('.github/workflows/radar-grids.yml', 'utf8');
    expect(Object.keys(wf.jobs)).toEqual(['hrrr']);
    expect(wf.text).not.toContain('pull_request');
    expect(text).toMatch(/\n {4}if: github\.ref == 'refs\/heads\/main'\n {4}runs-on: ubuntu-latest\n {4}environment: production\s/);
    expect(text.match(/upload\.mjs "\$out" --live/g)).toHaveLength(1);
    expect(text).toContain('if [ "$TARGET" = "live" ]; then node tools/radar_jobs/upload.mjs "$out" --live; fi');
    expect(text).toContain('TARGET: ${{ vars.RADAR_GRIDS }}');
  });
});
