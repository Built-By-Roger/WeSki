// The live Worker is deployed from wrangler.assets.jsonc. wrangler.jsonc is for local development and must never
// carry the live Worker's name, or a plain `wrangler deploy` would replace the live app with test settings (#212).
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

const jsonc = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));

describe('deploy configuration', () => {
  const live = jsonc('wrangler.assets.jsonc');
  const local = jsonc('wrangler.jsonc');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

  it('npm run deploy uses the live config', () => {
    expect(pkg.scripts.deploy).toContain('-c wrangler.assets.jsonc');
  });

  it('the automatic deploy uses the live config', () => {
    expect(readFileSync('.github/workflows/deploy.yml', 'utf8')).toContain('wrangler deploy -c wrangler.assets.jsonc');
  });

  it('a job that uses a deploy or signing secret runs in the production environment, which only main may use (#324)', () => {
    const anyBranch = ['CLOUDFLARE_R2_READ_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'];
    const inProduction = /^ {4}environment: (production|\$\{\{ github\.ref == 'refs\/heads\/main' && 'production' \|\| '' \}\})\s*(#.*)?$/m;
    /** The parts of a workflow (what is above its jobs, then each job) that use a protected secret outside the environment. */
    const wrong = (text) => {
      const [top, jobs] = text.split(/^jobs:.*\n/m);
      return [top, ...jobs.split(/^(?= {2}[\w-]+:\s*(?:#.*)?$)/m)].filter((part) => !inProduction.test(part)
        && [...part.matchAll(/\bsecrets(?:\.(\w+)|\[\s*['"](\w+)|: *inherit)|\(\s*secrets\s*\)/g)].some((m) => !anyBranch.includes(m[1] || m[2])))
        .map((part) => part.trim().split('\n')[0]);
    };
    for (const f of readdirSync('.github/workflows')) expect(wrong(readFileSync(`.github/workflows/${f}`, 'utf8')), f).toEqual([]);
    // the check itself: each of these must be caught
    const job = (name, ...lines) => [`  ${name}`, ...lines.map((l) => `    ${l}`), ''].join('\n');
    const use = 'run: ${{ secrets.CLOUDFLARE_API_TOKEN }}', ok = job('a:', 'environment: production', use);
    expect(wrong(`on: push\njobs:\n${ok}`)).toEqual([]);
    expect(wrong(`env:\n  T: \${{ secrets.CLOUDFLARE_API_TOKEN }}\njobs:\n${ok}`)).toEqual(['env:']);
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
