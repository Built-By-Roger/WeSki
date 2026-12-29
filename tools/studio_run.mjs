// Map Studio rebuild (docs/MAP_STUDIO.md, issue #179). Run by the "Map Studio" workflow (.github/workflows/studio.yml),
// which the Worker starts when an owner presses Save or "Run the checks" on /studio.
//
//   node tools/studio_run.mjs <id> build <edits key>   apply the saved edits to the configs, rebuild the mountain,
//                                                     run the checks, upload it to the preview, commit the config
//                                                     changes on the branch studio/<id> and open or update its pull request
//   node tools/studio_run.mjs <id> check               only run the checks on the live map
//   node tools/studio_run.mjs <id> fail <why>          mark the run failed (the workflow, when a step before this fails)
//
// It reports every step to R2 studio/status/<id>.json, which the Studio page reads. It never uploads to the live map:
// that is the owner's Publish button (worker/studio.js). Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID (R2), and
// for the pull request GH_TOKEN and GITHUB_REPOSITORY. Outside requests use the User-Agent weski-build.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { applyEdits, describeEdit, namesFromResort } from '../src/studio/apply.js';

const [id, mode = 'build', editsKey = ''] = process.argv.slice(2);
if (!/^[a-z0-9-]{2,60}$/.test(id || '') || !['build', 'check', 'fail'].includes(mode)) throw new Error('usage: node tools/studio_run.mjs <id> build <edits key> | check | fail <why>');
const WORK = process.env.PIPE_WORK || '/tmp/weski-pipe';
const RUN_URL = process.env.GITHUB_RUN_ID ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || 'proxy-injected';
const AUTH = ['-H', `Authorization: Bearer ${TOKEN}`, '-A', 'weski-build'];
const curl = (args, opts = {}) => execFileSync('curl', ['-s', '--fail-with-body', ...AUTH, ...args], { maxBuffer: 1 << 28, ...opts });
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || JSON.parse(curl(['https://api.cloudflare.com/client/v4/accounts'])).result[0].id;
const BUCKET = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).bucket;
const OBJ = (key) => `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects/${key}`;
const cfgPath = `tools/resorts/${id}.json`;
mkdirSync(WORK, { recursive: true });

function r2get(key) {
  const out = join(WORK, 'r2-' + key.replace(/[^a-z0-9.]+/gi, '_'));
  const r = spawnSync('curl', ['-s', '--fail', ...AUTH, '-o', out, OBJ(key)]);
  return r.status === 0 ? readFileSync(out) : null;
}
function r2put(key, buf, type = 'application/octet-stream') {
  const f = join(WORK, 'put.tmp');
  writeFileSync(f, buf);
  const r = JSON.parse(curl(['-X', 'PUT', '-H', `Content-Type: ${type}`, '--data-binary', `@${f}`, OBJ(key)]).toString());
  if (!r.success) throw new Error(`R2 ${key}: ${JSON.stringify(r.errors)}`);
}

// ---------------------------------------------------------------- status the page shows
const prior = JSON.parse(r2get(`studio/status/${id}.json`) || '{}');
const status = mode === 'fail' ? { ...prior, run: RUN_URL } : { ...prior, mode, edits: editsKey, run: RUN_URL, steps: [] };
const say = (state, extra = {}) => {
  Object.assign(status, extra, { state, updated: Date.now() });
  try { r2put(`studio/status/${id}.json`, JSON.stringify(status), 'application/json'); } catch (e) { console.error('status not written:', e.message); }
};
const step = (text) => { console.log(`\n== ${text}`); status.steps.push(text); say('running'); };
const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opts });
  process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
  if (r.status !== 0) {
    const tail = `${r.stdout || ''}\n${r.stderr || ''}`.trim().split('\n').slice(-25).join('\n');
    const err = new Error(`${[cmd, ...args].join(' ').slice(0, 200)} failed`); err.tail = tail; throw err;
  }
  return r.stdout || '';
};

/** The checks on the map now on disk, compared with the mountain's allow-list (tests/fixtures/connections/<id>.json). */
function checks() {
  const cc = join(WORK, 'connections.json'), dh = join(WORK, 'downhill.json');
  sh('python3', ['tools/check_connections.py', id, '--json', cc, '--quiet']);
  const found = JSON.parse(readFileSync(cc, 'utf8'))[id] || {};
  const allowP = `tests/fixtures/connections/${id}.json`;
  const allow = existsSync(allowP) ? JSON.parse(readFileSync(allowP, 'utf8')) : {};
  const out = {};
  for (const [kind, list] of Object.entries(found)) {
    if (!list.length) continue;
    const known = allow[kind] && typeof allow[kind] === 'object' ? allow[kind] : {};   // {problem: reason it is known and left}
    out[kind] = list.map((x) => ({ what: String(x), known: known[x] || null }));
  }
  let climbing;
  try {
    sh('node', ['tools/check_downhill.mjs', id, '--json', dh]);
    climbing = JSON.parse(readFileSync(dh, 'utf8')).filter((r) => r.id === id).slice(0, 50)
      .map((r) => ({ what: `${r.name || 'unnamed run'} climbs ${r.climb} m, ${r.at} m from its top`, name: r.name, osm: r.osm }));
  } catch (e) { climbing = [{ what: `the downhill check did not run: ${e.message}` }]; }
  return { connections: out, climbing, at: Date.now() };
}

async function main() {
  // the run itself already said why it failed: keep that, not the workflow's general message
  if (mode === 'fail' && RUN_URL && prior.run === RUN_URL && prior.state === 'failed') return;
  if (mode === 'fail') { say('failed', { why: editsKey || 'the rebuild could not start', edits: status.edits }); return; }
  if (mode === 'build') {   // a rebuild always downloads OpenStreetMap: say at once when that is switched off (#661)
    const off = sh('python3', ['-I', '-c', 'import sys; sys.path.insert(0, "tools"); import osm_source; print(osm_source.off_reason() or "")']).trim();
    if (off) throw Object.assign(new Error('rebuilds are switched off until an owner approves the source for OpenStreetMap data (docs/MAP_STUDIO.md). Your edits are kept, and the live map has not changed'), { tail: off });
  }
  const inR2 = JSON.parse(readFileSync('public/data/r2.json', 'utf8')).ids.includes(id);
  if (inR2 && !existsSync(`public/data/${id}/resort.json`)) { step('Downloading the live map'); sh('node', ['tools/maps_r2.mjs', 'pull', id]); }

  if (mode === 'check') {
    step('Running the checks on the live map');
    // a check never changes what is waiting to be published
    say(['ready', 'published'].includes(status.prior) ? status.prior : 'checked', { report: checks() });
    return;
  }

  step('Applying the edits');
  const saved = JSON.parse(r2get(editsKey) || 'null');
  if (!saved?.edits?.length) throw new Error(`no edits found at ${editsKey}`);
  const before = JSON.parse(readFileSync(cfgPath, 'utf8'));
  // the names on the live map, so a new name that another run or lift already has is refused (src/studio/apply.js)
  const builtPath = `public/data/${id}/resort.json`;
  const names = existsSync(builtPath) ? namesFromResort(JSON.parse(readFileSync(builtPath, 'utf8'))) : null;
  const { cfg, applied, skipped } = applyEdits(before, saved.edits, { by: saved.by ? saved.by.split('@')[0] : 'owner', names });
  if (!applied.length) throw Object.assign(new Error('none of the edits could be applied'), { tail: skipped.map((s) => `${describeEdit(s.edit)}: ${s.why}`).join('\n') });
  writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  spawnSync('python3', ['tools/dev/fmt_config.py', cfgPath]);
  status.applied = applied.map((e) => describeEdit(e));
  status.skipped = skipped.map((s) => `${describeEdit(s.edit)}: ${s.why}`);

  // always the newest OpenStreetMap data, as any rebuild of the mountain gets (an older saved extract would undo map
  // fixes made since, in OpenStreetMap or by another rebuild)
  step('Rebuilding the mountain from the newest app and map data (a few minutes)');
  sh('python3', ['tools/pipeline.py', id, '--work', WORK, '--no-cards', '--fresh-osm'], { env: { ...process.env, PIPE_WORK: WORK } });
  const card = existsSync(`tools/cards/${id}.md`) ? readFileSync(`tools/cards/${id}.md`, 'utf8') : '';

  step('Running the checks');
  const report = checks();

  step('Putting the rebuilt map on the preview');
  sh('node', ['tools/preview/maps.mjs', id]);

  step('Recording the change');
  const pr = record(saved, applied);
  say('ready', { report, card: card.slice(0, 20000), pr, built: Date.now() });
}

/** Commit the config changes on studio/<id> and open (or update) the pull request that records them. */
function record(saved, applied) {
  const branch = `studio/${id}`;
  const files = [cfgPath, `tools/cards/${id}.md`, 'public/data/index.json', 'public/data/globe.json'].filter((f) => existsSync(f));
  sh('git', ['config', 'user.name', 'SkiWithMe Map Studio']);
  sh('git', ['config', 'user.email', '41898283+github-actions[bot]@users.noreply.github.com']);
  sh('git', ['add', '--', ...files]);
  const lines = applied.map((e) => `- ${describeEdit(e)}`).join('\n');
  sh('git', ['commit', '-m', `Map Studio: ${id}, ${applied.length} edit${applied.length > 1 ? 's' : ''}\n\n${lines}\n\nSaved by ${saved.by || 'an owner'} in the Map Studio.${saved.note ? `\nNote: ${saved.note}` : ''}`]);
  sh('git', ['push', 'origin', `HEAD:refs/heads/${branch}`]);
  if (!process.env.GH_TOKEN || !process.env.GITHUB_REPOSITORY) return null;
  const api = (path, method = 'GET', body) => {
    const args = ['-s', '-X', method, '-H', `Authorization: Bearer ${process.env.GH_TOKEN}`, '-H', 'Accept: application/vnd.github+json', '-A', 'weski-build',
      ...(body ? ['-H', 'Content-Type: application/json', '-d', JSON.stringify(body)] : []), `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`];
    return JSON.parse(execFileSync('curl', args).toString() || 'null');
  };
  const owner = process.env.GITHUB_REPOSITORY.split('/')[0];
  const open = api(`/pulls?state=open&head=${owner}:${encodeURIComponent(branch)}`);
  const body = `Edits made in the Map Studio (docs/MAP_STUDIO.md) for **${id}**. The rebuilt map is on the preview; the live map changes when an owner presses Publish in the Studio, which also merges this pull request (agreed by both owners, 2026-11-29: Studio edits do not need the usual second review).\n\nLatest save:\n${applied.map((e) => `- ${describeEdit(e)}`).join('\n')}\n\nRebuild: ${RUN_URL || ''}\n\n---\n_Opened by the Map Studio workflow_`;
  if (Array.isArray(open) && open[0]) {
    api(`/pulls/${open[0].number}`, 'PATCH', { body });
    return { number: open[0].number, url: open[0].html_url };
  }
  const made = api('/pulls', 'POST', { title: `Map Studio: ${id}`, head: branch, base: 'main', body });
  return made?.number ? { number: made.number, url: made.html_url } : { error: made?.message || 'not opened' };
}

main().catch((e) => {
  console.error(e);
  say('failed', { why: e.message, tail: e.tail || '' });
  process.exit(1);
});
