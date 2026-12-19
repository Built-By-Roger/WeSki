// The phone apps run from files inside the app, so they must name the live site. They read it from wrangler.assets.jsonc
// (ios-beta/prepare.mjs): a literal left behind would keep the apps on the old address after a move (#327).
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const config = readFileSync('wrangler.assets.jsonc', 'utf8');
const live = config.match(/"pattern":\s*"([^"]+)"/)[1];
// the website's address and the Worker's own (<name>.<account>.workers.dev); not email addresses or the app id
const escaped = live.replaceAll('.', '\\.'), worker = config.match(/"name":\s*"([^"]+)"/)[1];
const named = new RegExp(`(?<![\\w.@-])(${escaped}|${worker}\\.[a-z0-9-]+\\.workers\\.dev)`, 'i');
const moved = 'moved.example.com';

describe.each([['iPhone', []], ['Android', ['--android']]])("the %s app's live address", (_, args) => {
  it('comes from wrangler.assets.jsonc everywhere', () => {
    const dir = mkdtempSync(join(tmpdir(), 'weski-address-'));
    try {
      mkdirSync(join(dir, 'public'));
      for (const p of ['src', 'public/legal', 'public/about.html']) cpSync(p, join(dir, p), { recursive: true });
      cpSync('ios-beta', join(dir, 'ios-beta'), { recursive: true, filter: (p) => !p.includes('node_modules') });
      writeFileSync(join(dir, 'wrangler.assets.jsonc'), config.replace(`"pattern": "${live}"`, `"pattern": "${moved}"`));
      const run = spawnSync(process.execPath, [resolve('ios-beta/prepare.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
      expect(run.stderr).toBe('');
      const read = (f) => readFileSync(join(dir, f), 'utf8');
      expect(read('ios-beta/native.js')).toContain(`export const server = 'https://${moved}';`);
      expect(read('src/main.js')).toContain(`inviteMessage(code, 'https://${moved}')`);
      expect(read('src/group.js')).toContain(`wss://${moved}/api/groups/`);
      const naming = ['src', 'ios-beta'].flatMap((d) => readdirSync(join(dir, d), { recursive: true, withFileTypes: true }))
        .filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).filter((f) => named.test(readFileSync(f, 'utf8')));
      expect(naming).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
