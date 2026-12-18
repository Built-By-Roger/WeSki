import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// tools/resort_snapshot.py and tools/line_compare.py (docs/LINE_ACCURACY.md, "Checking a map against the resort's own
// data"): what the resort publishes, saved, and every run compared with it.
// The made-up mountain: 1190 m square falling to the south (north is high), runs drawn top (north) to bottom.
const N = 120, CELL = 10, ZMIN = 600;
const grid = { nx: N, ny: N, cell: CELL, zmin: ZMIN, zmax: 1000 };
const KX = 78000, KY = 111000; // metres per degree: the projection of the made-up map is a plain scale
const proj = { lon0: 7, lat0: 46, cx: [0, KX, 0, 0, 0, 0, 0, 0, 0, 0], cy: [0, 0, KY, 0, 0, 0, 0, 0, 0, 0] };
const lonlat = (pts) => { const o = []; for (let i = 0; i < pts.length; i += 2) o.push([7 + pts[i] / KX, 46 + pts[i + 1] / KY]); return o; };
const down = (x, bend = 0) => { const p = []; for (let y = 1000; y >= 200; y -= 50) p.push(x + bend * Math.sin((y - 200) / 800 * Math.PI), y); return p; };
const run = (id, name, pts, extra = {}) => ({ id, osm: 1000 + id, name, d: 1, c: 1, glade: false, len: 800, pts, ok: true, ...extra });
const resort = (trails) => ({ id: 'fake', name: 'Fake', scheme: 'eu', grid, proj, summary: { top: 1000, base: 600 }, sources: {}, trails, lifts: [] });
const feature = (name, pts, props = {}) => ({ type: 'Feature', properties: { name, difficulty: 'blue', status: 'open', ...props }, geometry: { type: 'LineString', coordinates: pts } });

let tmp;
beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'linecompare-'));
  for (const d of ['data/fake', 'off', 'cfg']) mkdirSync(join(tmp, d), { recursive: true });
  const h = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = Math.round((700 + 0.3 * j * CELL - ZMIN) * 10);
  writeFileSync(join(tmp, 'data', 'fake', 'terrain.bin'), Buffer.from(h.buffer));
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const py = (code, input) => {
  const r = spawnSync('python3', ['-c', `import sys, json\nsys.path.insert(0, 'tools')\nimport resort_snapshot as S\n${code}`], { encoding: 'utf8', input });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

// take a snapshot from a file of lines and compare the made-up map with it
function compare({ trails, features, collection = {}, official = {}, config = {} }) {
  const w = (f, v) => { writeFileSync(join(tmp, f), JSON.stringify(v)); return join(tmp, f); };
  w('data/fake/resort.json', resort(trails));
  w('off/fake.json', official);
  w('cfg/fake.json', config);
  const geo = w('lines.geojson', { type: 'FeatureCollection', accuracy_m: 5, ...collection, features });
  const snap = join(tmp, 'off', 'fake.snapshot.json');
  let r = spawnSync('python3', ['tools/resort_snapshot.py', 'take', 'fake', '--source', `geojson:${geo}`, '--out', snap], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  r = spawnSync('python3', ['tools/line_compare.py', 'run', 'fake', '--data', join(tmp, 'data'), '--official', join(tmp, 'off'), '--config', join(tmp, 'cfg'),
    '--snapshot', snap, '--json', join(tmp, 'out.json')], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  const out = JSON.parse(readFileSync(join(tmp, 'out.json'), 'utf8'));
  out.row = (n) => out.rows.find((x) => x.run === n);
  out.problem = (n) => out.problems.filter((p) => p.run === n).map((p) => p.what).join('; ');
  return out;
}

describe('resort snapshot: only sources that allow automated reading', () => {
  it('follows robots.txt, wildcards included', () => {
    const r = py(`
im = "User-Agent: *\\nDisallow: /*/\\nAllow: /*/detail-info-*\\n"
mp = "User-agent: *\\nDisallow: /?resort=Steamboat-Summer\\n"
ours = "User-agent: *\\nAllow: /\\n\\nUser-agent: weski-build\\nDisallow: /feed\\n"
print(json.dumps([S.robots_allows(im, "/skiwelt/data?lang=de"), S.robots_allows(im, "/skiwelt/detail-info-3"),
                  S.robots_allows(mp, "/feed?resortId=61"), S.robots_allows(ours, "/feed?resortId=61"), S.robots_allows("", "/x")]))`);
    expect(r[0][0]).toBe(false);          // the interactive-map data path is closed to automated clients
    expect(r[0][1]).toBe('Disallow: /*/');
    expect(r[1][0]).toBe(true);           // the longer Allow wins
    expect(r[2][0]).toBe(true);
    expect(r[3][0]).toBe(false);          // a rule naming us wins over the rule for everyone
    expect(r[4][0]).toBe(true);
  });

  it('skips a closed source and says why; a written permission is recorded; 403 is a refusal', () => {
    const r = py(`
import urllib.error, tempfile, os
calls = []
def get(url, timeout=60):
    calls.append(url)
    if url.endswith("/robots.txt"):
        return (b"User-Agent: *\\nDisallow: /*/\\n", "text/plain")
    return (json.dumps({"slopes": [{"popup": {"title": "2a Pletzerwald", "difficulty": "easy"}, "subtitle": "Skipiste (blau)", "number": "2a", "status": "closed"}]}).encode(), "application/json")
def refuse(url, timeout=60):
    if url.endswith("/robots.txt"):
        raise urllib.error.HTTPError(url, 404, "nf", {}, None)
    raise urllib.error.HTTPError(url, 403, "no", {}, None)
d = tempfile.mkdtemp()
a = S.take("x", ["intermaps:skiwelt"], get=get, official_dir=d)
n = len(calls)
S._robots.clear()
b = S.take("x", ["intermaps:skiwelt"], permission="Intermaps, by email, 2026-12-20", get=get, official_dir=d)
S._robots.clear()
c = S.take("x", ["mtnpowder:61"], get=refuse, official_dir=d)
print(json.dumps({"a": a, "calls": n, "b": b, "c": c}))`);
    expect(r.a.sources[0].state).toBe('skipped');
    expect(r.a.sources[0].why).toMatch(/robots\.txt .* closes this path/);
    expect(r.calls).toBe(1);              // only robots.txt was asked for
    expect(r.a.runs).toEqual([]);
    expect(r.b.sources[0].state).toBe('read');
    expect(r.b.sources[0].robots).toMatch(/written permission: Intermaps, by email/);
    expect(r.b.runs[0]).toMatchObject({ name: '2a Pletzerwald', rating: 1, number: '2a', status: 'closed' });
    expect(r.c.sources[0].state).toBe('skipped');
    expect(r.c.sources[0].why).toMatch(/403: it refuses automated clients/);
  });

  it('reads the resort feed: closed runs are kept, the stored list fills in what the feed leaves out', () => {
    const r = py(`
import tempfile, os
feed = {"MountainAreas": [{"Name": "North", "Trails": [
  {"Name": "Easy Street", "TrailIcon": "GreenCircle", "StatusEnglish": "open"},
  {"Name": "The Wall", "TrailIcon": "DoubleBlackDiamond", "StatusEnglish": "closed", "Glades": "Yes"},
  {"Name": "Uphill Route", "TrailIcon": "Touring", "Difficulty": "Uphill", "StatusEnglish": "open"}],
  "Lifts": [{"Name": "Summit Express", "StatusEnglish": "closed", "LiftType": "Quad"}]}]}
def get(url, timeout=60):
    return (b"User-agent: *\\nDisallow: /private\\n", "text/plain") if url.endswith("robots.txt") else (json.dumps(feed).encode(), "application/json")
d = tempfile.mkdtemp()
json.dump({"source": "trail map", "fetched": "2026-11-01", "runs": {"Easy Street": 0, "Back Bowl": 2}, "lifts": ["Summit Express"]}, open(os.path.join(d, "x.json"), "w"))
print(json.dumps(S.take("x", ["mtnpowder:61", "list"], get=get, official_dir=d, today="2026-12-15")))`);
    const by = Object.fromEntries(r.runs.map((x) => [x.name, x]));
    expect(by['The Wall']).toMatchObject({ rating: 3, status: 'closed', glade: true, area: 'North', src: 0 });   // closed is not gone
    expect(by['Easy Street']).toMatchObject({ rating: 0, status: 'open', src: 0 });
    expect(by['Back Bowl']).toMatchObject({ rating: 2, status: 'unknown', src: 1 });       // only on the stored list
    expect(by['Uphill Route'].rating).toBe(null);
    expect(r.runs.length).toBe(4);
    expect(r.lifts).toEqual([{ name: 'Summit Express', status: 'closed', type: 'Quad', area: 'North', src: 0 }]);
    expect(r.sources.map((s) => s.state)).toEqual(['read', 'read']);
    expect(r.sources[1].read_on).toBe('2026-11-01');
    expect(r.taken).toBe('2026-12-15');
  });

  it('reads the 3 Vallées live list: colour from the dot, lifts have none, only the valleys asked for', () => {
    const item = (name, fill, tag) => `<div class="prl__state-track-item"> <p class="prl__state-track-label"> ${fill === null ? '<svg width="1"><path d="M0"/></svg>' : `<svg width="12"><circle cx="6" cy="6" r="6" fill="${fill}"/></svg>`}
      <span class="prl__state-track-label-name"> <span class="prl__state-track-label-container"> <span>${name}</span> </span> </span> </p>
      <p class="prl__state-track-tag"> <svg><path d="M1"/></svg> <span class="tag tag--x">${tag}</span> </p> </div>`;
    const page = `<span class="prl__state-action-name"> Vallée de Courchevel </span> <li><span class="tag tag--success"></span> Ouvert</li>
      ${item('Verdons.', null, 'Ouvert')} ${item('Am&eacute;ricain', '#D71B0D', 'Prévision')} ${item('Roches Grises', '#000', 'Fermé')}
      <span class="prl__state-action-name"> Vallée de Val Thorens </span> ${item('Christine', '#00A0FF', 'Ouvert')}`;
    const r = py('print(json.dumps(S.parse_les3vallees(sys.stdin.read(), ["Courchevel"])))', page);
    expect(r[0]).toEqual([
      { name: 'Américain', rating: 2, status: 'expected', area: 'Vallée de Courchevel' },
      { name: 'Roches Grises', rating: 3, status: 'closed', area: 'Vallée de Courchevel' },
    ]);
    expect(r[1]).toEqual([{ name: 'Verdons', status: 'open', type: '', area: 'Vallée de Courchevel' }]);
  });
});

describe('line comparison: our lines against the resort\'s own', () => {
  const A = down(350), B = down(500, 40), C = down(640);

  it('surveyed coordinates: a run on the resort\'s line is high confidence, one 60 m aside is a problem', () => {
    const out = compare({
      trails: [run(1, 'Alpha', A), run(2, 'Bravo', down(560, 40)), run(3, 'Charlie', C)],
      features: [feature('Alpha', lonlat(A)), feature('Bravo', lonlat(B)), feature('Charlie', lonlat(C))],
    });
    expect(out.row('Alpha').confidence).toBe('high');
    expect(out.row('Alpha').position.resort_line.verdict).toBe('on');
    expect(out.row('Bravo').confidence).toBe('low');
    expect(out.row('Bravo').position.resort_line.median).toBeGreaterThan(50);
    expect(out.problem('Bravo')).toMatch(/60 m from the resort's own/);
    expect(out.position_evidence.surveyed_runs).toBe(3);
    expect(out.position_evidence.feed_shift).toBe(null);      // one run aside is not the whole feed aside
  });

  it('a feed that sits to one side as a whole is recognised, not blamed on every run', () => {
    const sh = (p) => p.map((v, i) => (i % 2 ? v + 5 : v + 22));
    const D = [200, 900, 400, 820, 600, 880, 800, 800];      // a traverse, so the shift shows in both directions
    const out = compare({
      trails: [run(1, 'Alpha', A), run(2, 'Bravo', B), run(3, 'Charlie', C), run(4, 'Delta', D)],
      features: [feature('Alpha', lonlat(sh(A))), feature('Bravo', lonlat(sh(B))), feature('Charlie', lonlat(sh(C))), feature('Delta', lonlat(sh(D)))],
    });
    expect(out.position_evidence.feed_shift.east).toBeGreaterThan(15);
    expect(out.rows.every((r) => r.position.resort_line.verdict === 'on')).toBe(true);
    expect(out.problems).toEqual([]);
  });

  it('a line drawn on the neighbouring run is caught by name', () => {
    const out = compare({
      trails: [run(1, 'Alpha', A), run(2, 'Bravo', C.map((v, i) => (i % 2 ? v : v - 4))), run(3, 'Charlie', C)],
      features: [feature('Alpha', lonlat(A)), feature('Bravo', lonlat(B)), feature('Charlie', lonlat(C))],
    });
    expect(out.row('Bravo').position.resort_line.on_other).toBe('Charlie');
    expect(out.problem('Bravo')).toMatch(/lies on the resort's line for Charlie/);
    expect(out.row('Charlie').confidence).toBe('high');       // being close to another run is never held against a run
  });

  it('a trail-map picture is not to scale: only the order of neighbours is compared, never a distance', () => {
    // the picture: squeezed, bent, in pixels with y down (so left and right are swapped against the ground). Distances mean nothing on it.
    const pic = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([100 + 0.4 * p[i] + 0.0002 * p[i + 1] * p[i + 1], 700 - 0.5 * p[i + 1]]); return o; };
    const trails = [run(1, 'Alpha', A), run(2, 'Bravo', B, { glade: true }), run(3, 'Charlie', C)];
    const good = compare({ trails, collection: { picture: true }, features: [feature('Alpha', pic(A)), feature('Bravo', pic(B)), feature('Charlie', pic(C))] });
    expect(good.position_evidence).toMatchObject({ surveyed_runs: 0, picture_pairs: 3, picture_mirrored: true });
    expect(good.row('Bravo').position.resort_line).toBeUndefined();
    expect(good.row('Bravo').position.order.agree.sort()).toEqual(['Alpha', 'Charlie']);
    expect(good.row('Bravo').reasons.join(' ')).toMatch(/tree run: no visible cut, placed by its neighbours' order/);
    expect(good.problems).toEqual([]);
    // the resort's picture has Bravo outside Charlie; ours has it between Alpha and Charlie
    const far = down(900, 40);
    const bad = compare({ trails: [...trails, run(4, 'Delta', down(100))], collection: { picture: true },
      features: [feature('Alpha', pic(A)), feature('Bravo', pic(far)), feature('Charlie', pic(C)), feature('Delta', pic(down(100)))] });
    expect(bad.row('Bravo').position.order.differ).toEqual(['Charlie']);
    expect(bad.row('Alpha').position.order.differ).toEqual([]);
    expect(bad.row('Bravo').confidence).not.toBe('high');
  });

  it('closed is not gone, easier is never right, and a run the resort lacks is said so', () => {
    const out = compare({
      trails: [run(1, 'Alpha', A, { c: 1 }), run(2, 'Bravo', B, { hide: 'hidden by hand: lift removed' }), run(3, 'Charlie', C, { ok: false }),
        run(4, 'Link', down(900), { ok: false, unl: 1 }), run(5, 'Faded', down(1000), { ok: false, unof: 1 })],
      features: [feature('Alpha', lonlat(A), { difficulty: 'black' }), feature('Bravo', lonlat(B), { status: 'closed' }), feature('Echo', lonlat(down(100)), { difficulty: 'red', status: 'closed' })],
    });
    expect(out.problem('Alpha')).toMatch(/rated easier than the resort: map blue, resort black/);
    expect(out.row('Alpha').confidence).toBe('low');
    expect(out.problem('Bravo')).toMatch(/the resort shows it \(closed\); the map hides it/);
    expect(out.problem('Charlie')).toMatch(/not on the resort's list/);
    expect(out.problem('Echo')).toMatch(/the resort shows it \(red, closed\); it is not on the map/);
    expect(out.problem('Link')).toBe('');                     // a connecting piece is allowed
    expect(out.row('Faded').confidence).toBe('low');
    expect(out.problem('Faded')).toBe('');
  });

  it('without the resort\'s coordinates the map\'s own evidence decides: photo strip, hand-drawn, climbing, tree run', () => {
    const up = [300, 300, 300, 600, 300, 900, 300, 600];      // goes up 90 m and comes back
    const out = compare({
      trails: [run(1, 'Photo', A, { w: 24 }), run(2, 'Plain', B), run(3, 'Traced', C, { traced: 1 }), run(4, 'Pine Glade', down(900), { glade: true }),
        run(5, 'Climber', up)],
      features: [feature('Nowhere', lonlat(down(100)))],
      official: { not_runs: { Nowhere: 'a test line' } },
    });
    expect(out.row('Photo').confidence).toBe('high');
    expect(out.row('Photo').reasons.join(' ')).toMatch(/found on its cut strip in the aerial photo/);
    expect(out.row('Plain').confidence).toBe('medium');
    expect(out.row('Traced').confidence).toBe('low');
    expect(out.row('Pine Glade').confidence).toBe('medium');
    expect(out.row('Pine Glade').reasons.join(' ')).toMatch(/order among neighbours is not yet read/);
    expect(out.row('Climber').confidence).toBe('low');
    expect(out.problems).toEqual([]);                          // an explained list entry is not "missing"
    expect(out.confidence).toEqual({ high: 1, medium: 2, low: 2 });
  });
});
