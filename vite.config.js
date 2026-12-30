import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { packResort } from './tools/heights_pack.mjs';
import { splitGraph } from './tools/graph_split.mjs';
import { finishPages, isPhone, phoneSettings, websiteLeftovers } from './tools/phone_build.mjs';

// After the build, stamp the service worker with the list of files to precache
// so the whole app (code + resort map data) works offline.
function swManifest(mode) {
  let dist;
  return {
    name: 'sw-manifest',
    apply: 'build',
    configResolved(config) { dist = config.build.outDir; },
    closeBundle() {
      finishPages(dist, mode);
      // Directions data is part of the paid pass: move each resort's routing graph out of resort.json into
      // graph.json, which the Worker serves only to a signed-in phone with a pass (when the paywall is on).
      for (const id of readdirSync(join(dist, 'data'))) {
        const f = join(dist, 'data', id, 'resort.json');
        let R;
        try { R = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
        // compact copies of the height grids, which the app downloads instead of the .bin (src/heights.js)
        for (const [name, buf] of Object.entries(packResort(join(dist, 'data', id), R))) writeFileSync(join(dist, 'data', id, name), buf);
        if (!R.graph) continue;
        // both files carry the same build stamp, so the app never pairs a map with another build's directions (#204)
        const { resort, graph } = splitGraph(R);
        writeFileSync(join(dist, 'data', id, 'graph.json'), JSON.stringify(graph));
        writeFileSync(f, JSON.stringify(resort));
      }
      if (isPhone(mode)) {
        const found = websiteLeftovers(dist);
        if (found.length) throw Error(`This phone build holds parts of the website (src/platform.js):\n${found.join('\n')}`);
        return;   // no service worker to stamp
      }
      const files = [];
      const walk = (d) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else if (f !== 'sw.js') {
            const url = '/' + relative(dist, p).replace(/\\/g, '/');
            // each resort's map (data/<id>/...) is fetched and cached when that resort is opened,
            // not up front: only the app shell, globe and resort list are precached
            // the owners' Map Studio (/studio/) is not part of the app and never goes on phones
            if (!/^\/(data\/[^/]+|forecast|studio)\//.test(url)) files.push(url);
          }
        }
      };
      walk(dist);
      const list = files.map((f) => (f === '/index.html' ? '/' : f)).concat('/offline.json').sort();
      writeFileSync(join(dist, 'offline.json'), JSON.stringify(list));
      files.push('/offline.json');
      const hash = createHash('sha1');
      for (const f of files.sort()) hash.update(f).update(readFileSync(join(dist, f)));
      const sw = readFileSync(join(dist, 'sw.js'), 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 10))
        .replace('"__FILES__"', JSON.stringify(files.map((f) => (f === '/index.html' ? '/' : f))));
      writeFileSync(join(dist, 'sw.js'), sw);
    },
  };
}

// The app's version in its error notes (#317, src/errornotes.js): the commit the build was made from.
function buildId() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try { return execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || 'local'; } catch { return 'local'; }
}

// The target is the build's mode: `--mode ios` and `--mode android` make the phone apps, any other the website (src/platform.js).
export default defineConfig(({ mode }) => ({
  define: Object.fromEntries(Object.entries({ VITE_APP_BUILD: buildId(), ...(isPhone(mode) && phoneSettings(readFileSync('wrangler.assets.jsonc', 'utf8'))) })
    .map(([k, v]) => [`import.meta.env.${k}`, JSON.stringify(v)])),
  // the phone apps' own GPS, purchases and plugins come in here; package.json ("imports") names the website's
  resolve: { alias: isPhone(mode) ? { '#locator': resolve('ios-beta/native.js') } : {} },
  build: {
    target: 'es2020', chunkSizeWarningLimit: 1200,
    rollupOptions: {
      // the app, and the owners' Map Studio (docs/MAP_STUDIO.md), whose files all go under /studio/
      input: { main: 'index.html', studio: 'studio/index.html' },
      output: {
        entryFileNames: (c) => (c.name === 'studio' ? 'studio/assets/[name]-[hash].js' : 'assets/[name]-[hash].js'),
        chunkFileNames: (c) => (c.moduleIds.some((m) => /leaflet|src\/studio\//.test(m)) ? 'studio/assets/[name]-[hash].js' : 'assets/[name]-[hash].js'),
        assetFileNames: (a) => ((a.names || [a.name]).some((n) => /studio|leaflet|layers/.test(n || '')) ? 'studio/assets/[name]-[hash][extname]' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
  plugins: [swManifest(mode)],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', ws: true } } },
  // agent worktrees under .claude/ hold whole copies of the repository, tests included
  // on GitHub every core runs tests (vitest leaves one free by default, which slows the map tests down)
  // the phones' plugins are always the tests' own stand-ins (vi.mock), also where ios-beta/node_modules is installed
  test: { environment: 'node', alias: [{ find: /^@(capacitor|capgo|capawesome)\/(.*)$/, replacement: `${resolve('tests/fixtures/phone-plugin.js')}?$1-$2` }], ...(process.env.CI ? { maxWorkers: '100%' } : {}), exclude: [...configDefaults.exclude, '**/.claude/**'] },
}));
