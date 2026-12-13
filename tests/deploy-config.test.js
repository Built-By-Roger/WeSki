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
    const anyBranch = ['CLOUDFLARE_R2_READ_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'], wrong = [];
    let checked = 0;
    for (const f of readdirSync('.github/workflows')) {
      const jobs = readFileSync(`.github/workflows/${f}`, 'utf8').split(/^jobs:\n/m)[1];
      for (const job of jobs.split(/^(?= {2}[\w-]+:\s*$)/m)) {
        const used = [...job.matchAll(/secrets\.(\w+)/g)].map((m) => m[1]).filter((s) => !anyBranch.includes(s));
        if (!used.length) continue;
        checked++;
        if (!/^ {4}environment: (production\b|\$\{\{ github\.ref == 'refs\/heads\/main' && 'production' \|\| '' \}\})/m.test(job)) wrong.push(`${f}: ${job.split(':')[0].trim()} (${[...new Set(used)]})`);
      }
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(0);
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
