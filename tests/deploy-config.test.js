// The live Worker is deployed from wrangler.assets.jsonc. wrangler.jsonc is for local development and must never
// carry the live Worker's name, or a plain `wrangler deploy` would replace the live app with test settings (#212).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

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

  it('the local config cannot overwrite the live Worker', () => {
    expect(live.name).toBe('skiwithme');
    expect(local.name).not.toBe(live.name);
  });
});
