import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { packResort } from './tools/heights_pack.mjs';
import { splitGraph } from './tools/graph_split.mjs';

// After the build, stamp the service worker with the list of files to precache
// so the whole app (code + resort map data) works offline.
function swManifest() {
  return {
    name: 'sw-manifest',
    apply: 'build',
    closeBundle() {
      const dist = 'dist';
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
      const files = [];
      const walk = (d) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else if (f !== 'sw.js') {
            const url = '/' + relative(dist, p).replace(/\\/g, '/');
            // each resort's map (data/<id>/...) is fetched and cached when that resort is opened,
            // not up front: only the app shell, globe and resort list are precached
            // the owners' Map Studio (/studio/) is not part of the app and never goes on phones; /.well-known/ is for Apple and Google
            if (!/^\/(data\/[^/]+|forecast|studio|\.well-known)\//.test(url)) files.push(url);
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

export default defineConfig({
  define: { 'import.meta.env.VITE_APP_BUILD': JSON.stringify(buildId()) },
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
  plugins: [swManifest()],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', ws: true } } },
  // agent worktrees under .claude/ hold whole copies of the repository, tests included
  // on GitHub every core runs tests (vitest leaves one free by default, which slows the map tests down)
  test: { environment: 'node', ...(process.env.CI ? { maxWorkers: '100%' } : {}), exclude: [...configDefaults.exclude, '**/.claude/**'] },
});
