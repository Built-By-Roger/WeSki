import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

// The freshness record (tools/freshness.py), the change detectors and the re-check queue (tools/freshness_detect.py),
// and the one-mountain check runner (tools/recheck.py). docs/MAP_FRESHNESS.md. No network: every download is faked.
const py = (code) => {
  const r = spawnSync('python3', ['-c', `import sys, json\nsys.path.insert(0, 'tools')\nimport freshness as F\nimport freshness_detect as D\n${code}`],
    { encoding: 'utf8', env: { ...process.env, WESKI_TODAY: '2026-12-20' } });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

describe('the freshness record', () => {
  it('every built mountain has a valid record', () => {
    const r = spawnSync('python3', ['tools/freshness.py', 'check'], { encoding: 'utf8' });
    expect(r.stdout + r.stderr).toMatch(/of \d+ records valid/);
    expect(r.status, r.stdout).toBe(0);
  });

  it('reads a season, a year or nothing from a source line, never a date', () => {
    expect(py(`print(json.dumps([F.season_of(s) for s in [
      "Jay Peak trail map 2025-26 (jaypeakresort.com)", "Trail map 2026/27", "piste map 2013 (skimap.org map 15983)",
      "resort feed, fetched 2026-12-14", "Winter 2025–26 map", "map 2025-27 odd", ""]]))`))
      .toEqual([['2025-26', 2025], ['2026-27', 2026], [null, 2013], [null, null], ['2025-26', 2025], [null, 2025], [null, null]]);
    expect(py(`print(json.dumps([F.skimap_map_of("Afton Alps trail map (skimap.org/skimaps/view/37396)"), F.skimap_map_of("(skimap.org 32434)"), F.skimap_map_of("no map")]))`))
      .toEqual(['37396', '32434', null]);
  });

  it('reads the last full check, the aerial check and open owner questions from a checklist row', () => {
    const r = py(`print(json.dumps([F.hand_check_of(x) for x in [
      "Rebuilt 2026-11-23; Full check 2026-12-15 (#487), sections 3, 3b and 4: ok; aerial check (ign) run on 52 runs: best shift 3 m",
      "Full check 2026-12-15 (#487): fine. Left: aerial photo check not run (still to do)",
      "Full check 2026-12-15 | 2026-12-15, tests pass | Georgeanna, Flat Iron no longer drawn (not on the resort list; owner to look); Lady Morgan Bowl no longer climbs",
      "no check yet"]]))`);
    expect(r[0]).toEqual(['2026-12-15', true, []]);
    expect(r[1]).toEqual(['2026-12-15', false, []]);
    expect(r[2][2]).toEqual(['Georgeanna, Flat Iron no longer drawn (not on the resort list; owner to look)']);
    expect(r[3]).toEqual([null, false, []]);
  });

  it('sync only moves a date forward and keeps what a session typed', () => {
    const r = py(`
rec = {"id": "x", "trail_map": {"season": "2026-27", "year": None, "url": "https://resort/map.pdf", "read_on": "2026-12-20", "source": "by hand"},
       "feed": [], "ratings": {"source": "a", "fetched": "2026-12-01"}, "osm": {"built": "2026-12-18"}, "terrain": {"source": None},
       "aerial": {"date": None, "source": "naip"}, "hand_check": {"date": "2026-12-19", "note": "#620"}, "questions": ["q1"]}
der = {"trail_map": {"season": "2025-26", "year": None, "url": None, "read_on": "2026-11-17", "source": "old"},
       "feed": [{"kind": "mtnpowder", "id": "70", "read_on": "2026-12-05"}],
       "ratings": {"source": "b", "fetched": "2026-12-10"}, "osm": {"built": "2026-12-15"}, "terrain": {"source": "USGS"},
       "aerial": {"date": None, "source": "naip"}, "hand_check": {"date": "2026-12-15", "note": "row"}, "questions": ["q1", "q2"]}
ch = F.merge(rec, der)
print(json.dumps([ch, rec]))`);
    const [ch, rec] = r;
    expect(rec.trail_map).toMatchObject({ season: '2026-27', url: 'https://resort/map.pdf', read_on: '2026-12-20' });
    expect(rec.osm.built).toBe('2026-12-18');
    expect(rec.hand_check).toEqual({ date: '2026-12-19', note: '#620' });
    expect(rec.ratings).toEqual({ source: 'b', fetched: '2026-12-10' });
    expect(rec.terrain.source).toBe('USGS');
    expect(rec.feed).toEqual([{ kind: 'mtnpowder', id: '70', read_on: '2026-12-05' }]);
    expect(rec.questions).toEqual(['q1', 'q2']);
    expect(ch).toEqual(['feed', 'questions', 'ratings', 'terrain']);
  });

  it('set checks what it writes', () => {
    const r = py(`
rec = {k: None for k in F.SECTIONS}
rec.update({"id": "x", "feed": [], "questions": []})
F.set_fields(rec, ["trail_map.season=2026-27", "trail_map.read_on=2026-12-20", "question+=Is Rob Roy open?"])
bad = []
for p in ["trail_map.season=26-27", "osm.built=yesterday", "feed.id=3", "nonsense=1"]:
    try:
        F.set_fields(json.loads(json.dumps(rec)), [p])
    except SystemExit as e:
        bad.append(str(e)[:20])
print(json.dumps([rec["trail_map"], rec["questions"], len(bad)]))`);
    expect(r[0]).toEqual({ season: '2026-27', read_on: '2026-12-20' });
    expect(r[1]).toEqual(['Is Rob Roy open?']);
    expect(r[2]).toBe(4);
  });
});

describe('the change detectors', () => {
  const rec = `{"id": "x", "name": "X", "trail_map": {"season": "2025-26", "skimap_area": "205", "skimap_map": None, "read_on": "2026-11-17"},
    "feed": [{"kind": "mtnpowder", "id": "70", "read_on": "2026-11-17"}], "ratings": {"source": "feed", "fetched": "2026-11-17"},
    "osm": {"built": "2026-11-26"}, "aerial": {"date": "2026-12-15", "source": "naip"}, "hand_check": {"date": "2026-12-15"}, "questions": []}`;

  it('asks Overpass for edits since the build, and notices deletions against the first count', () => {
    const r = py(`
rec = ${rec}
cfg = {"osm_bbox": [-72.975, 44.105, -72.845, 44.215]}
q = D.overpass_query(cfg["osm_bbox"], "2026-11-26")
ans = {"elements": [{"type": "count", "tags": {"ways": "120"}},
                    {"type": "way", "id": 1, "tags": {"piste:type": "downhill", "name": "Rob Roy"}},
                    {"type": "way", "id": 2, "tags": {"aerialway": "chair_lift", "name": "Heaven's Gate"}}]}
st = {"osm": D.check_osm("x", rec, cfg, {}, get=lambda q: ans)}
first = D.reasons(rec, st, "Vermont, USA")
ans2 = {"elements": [{"type": "count", "tags": {"ways": "117"}}]}
st2 = {"osm": D.check_osm("x", rec, cfg, st, get=lambda q: ans2)}
second = D.reasons(rec, st2, "Vermont, USA")
rec["osm"]["built"] = "2026-12-21"   # rebuilt after the edits: the old finding no longer counts
third = D.reasons(rec, st2, "Vermont, USA")
print(json.dumps([q, st["osm"]["base_count"], first, second, third]))`);
    const [q, base, first, second, third] = r;
    expect(q).toContain('[bbox:44.105,-72.975,44.215,-72.845]');
    expect(q).toContain('newer:"2026-11-26T00:00:00Z"');
    expect(q).toContain('way["aerialway"]');
    expect(base).toBe(120);
    expect(first.map((x) => x[0])).toEqual(['osm', 'season']);
    expect(first[0][1]).toMatch(/2 pistes\/lifts edited since the build of 2026-11-26 \(1 lifts\): Heaven's Gate, Rob Roy/);
    expect(second.find((x) => x[0] === 'osm')[1]).toMatch(/3 pistes\/lifts deleted or untagged/);
    expect(third.find((x) => x[0] === 'osm')).toBeUndefined();
  });

  it('finds a newer winter trail map on skimap.org, not a summer one, and maps uploaded since the last look', () => {
    const page = (maps) => maps.map(([y, id, cap]) => `<div id="maps-year-${y}"><a href="/skimaps/view/${id}" data-turbo="false">${cap}</a></div>`).join('');
    const r = py(`
rec = ${rec}
html1 = ${JSON.stringify(page([[2026, 50001, '2026 summer hiking map'], [2025, 45000, 'Winter 2025-26']]))}
st = {"skimap": D.check_skimap("x", rec, {}, get=lambda u: html1)}
a = D.reasons(rec, st, "Vermont, USA")
html2 = ${JSON.stringify(page([[2026, 50004, 'Parking map'], [2026, 50003, 'Map art!'], [2026, 50005, 'Alpine touring / ascent trails'], [2026, 50002, 'Winter 2026-27 trail map'], [2026, 50001, '2026 summer hiking map'], [2025, 45000, 'Winter 2025-26']]))}
st2 = {"skimap": D.check_skimap("x", rec, st, get=lambda u: html2)}
b = D.reasons(rec, st2, "Vermont, USA")
print(json.dumps([st["skimap"]["newest"], a, st2["skimap"]["newest"], b, st2["skimap"]["new"]]))`);
    const [n1, a, n2, b, nw] = r;
    expect(n1).toEqual([2025, '45000', 'Winter 2025-26']);
    expect(a.map((x) => x[0])).toEqual(['season']);
    expect(n2[1]).toBe('50002');
    expect(py(`print(json.dumps(D.newest_map([('2026', '9', '2026 Winter Map With New Canyons Village Skyway')])))`)).toEqual([2026, '9', '2026 Winter Map With New Canyons Village Skyway']);
    expect(b[0]).toEqual(['skimap', 'newer trail map on skimap.org: 2026 (map 50002, Winter 2026-27 trail map); ours is 2025-26']);
    expect(nw.map((x) => x.id)).toEqual(['50002']);
  });

  it('flags a run the resort feed rates harder than our list first, and feed changes and new runs', () => {
    // sugarbush's stored list (tools/official/sugarbush.json) rates Birch Run 1 (blue)
    const r = py(`
rec = ${rec}
feed1 = {"runs": [{"name": "Birch Run", "rating": 2}, {"name": "Brand New Glade", "rating": 3}, {"name": "Park", "rating": None}]}
st = {"feed": D.check_feed("sugarbush", rec, {}, take=lambda arg: feed1, today="2026-12-20")}
a = D.reasons(rec, st, "Vermont, USA")
feed2 = {"runs": [{"name": "Birch Run", "rating": 1}, {"name": "Brand New Glade", "rating": 2}]}
st2 = {"feed": D.check_feed("sugarbush", rec, st, take=lambda arg: feed2, today="2026-12-21")}
b = D.reasons(rec, st2, "Vermont, USA", today="2026-12-21")
st3 = {"feed": D.check_feed("sugarbush", rec, st2, take=lambda arg: feed2, today="2026-12-22")}
c = D.reasons(rec, st3, "Vermont, USA", today="2026-12-22")
rec["ratings"]["fetched"] = "2026-12-23"   # the list was read again after the change
d = D.reasons(rec, st3, "Vermont, USA", today="2026-12-23")
print(json.dumps([a, b, c, d]))`);
    const [a, b, c, d] = r;
    expect(a[0]).toEqual(['feed_harder', 'resort feed rates Birch Run 2 (our list 1) harder']);
    expect(a.find((x) => x[0] === 'feed_new')[1]).toMatch(/1 runs on the resort feed not on our list \(Brand New Glade\)/);
    expect(b.find((x) => x[0] === 'feed_harder')).toBeUndefined();
    expect(b.find((x) => x[0] === 'feed_changed')[1]).toMatch(/Birch Run 2→1, Brand New Glade 3→2/);
    expect(c.find((x) => x[0] === 'feed_changed')).toBeDefined(); // a change stays until the list is read again
    expect(d.find((x) => x[0] === 'feed_changed')).toBeUndefined();
  });

  it('two runs of one name on the feed count as harder only when both are', () => {
    const r = py(`
rec = ${rec}
feed = {"runs": [{"name": "Birch Run", "rating": 1}, {"name": "Birch Run", "rating": 3}]}
print(json.dumps(D.check_feed("sugarbush", rec, {}, take=lambda arg: feed)["harder"]))`);
    expect(r).toEqual([]);
  });

  it('rolls the season over on 1 November in the north and 1 June in the south', () => {
    const r = py(`print(json.dumps([D.season_start(d, s) for d, s in [("2026-10-31", False), ("2026-11-01", False), ("2027-03-01", False),
      ("2026-05-31", True), ("2026-06-01", True)]]))`);
    expect(r).toEqual([2025, 2026, 2026, 2025, 2026]);
    const s = py(`
rec = ${rec}
print(json.dumps([D.reasons(rec, {}, "Vermont, USA", today="2026-10-20"), D.reasons(rec, {}, "Vermont, USA", today="2026-11-02"),
                  D.reasons(dict(rec, trail_map={"season": None, "year": 2026}), {}, "Victoria, Australia", today="2026-12-20")]))`);
    expect(s[0]).toEqual([]);
    expect(s[1]).toEqual([['season', 'trail map is 2025-26, the season is 2026-27']]);
    expect(s[2]).toEqual([]);
    const t = py(`
rec = ${rec}
rec["aerial"] = {"date": None, "source": "naip"}
print(json.dumps(D.reasons(rec, {}, "Vermont, USA", today="2026-10-20")))`);
    expect(t).toEqual([['season', 'no aerial check yet']]);
  });

  it('counts skier map reports made after the last full check', () => {
    const r = py(`
rec = ${rec}
def get(path):
    return {"days": 4} if "heat" in path else [{"at": 1797292800000}, {"at": 1797638400000}, {"at": "2026-12-19"}]
u = D.check_usage("x", rec, get=get)
print(json.dumps([u["days"], u["reports"], D.reasons(rec, {"usage": u}, "Vermont, USA")[0]]))`);
    expect(r).toEqual([4, 2, ['reports', '2 skier map reports since the last full check']]);
  });
});

describe('the queue', () => {
  it('ranks safety first, then new data, then the season; by skier use, then fame', () => {
    const r = py(`
base = {"trail_map": {"season": "2026-27"}, "osm": {"built": "2026-11-26"}, "hand_check": {"date": "2026-12-15"}, "feed": [], "ratings": None}
recs = {i: dict(base, id=i, name=i.title()) for i in ["famous", "busy", "feedy", "osmy", "plain"]}
recs["plain"] = dict(base, id="plain", name="Plain", hand_check={"date": None})
recs["famous"] = dict(base, id="famous", name="Famous", hand_check={"date": None})
osm = {"since": "2026-11-26", "count": 10, "base_count": 10, "n_changed": 1, "changed": [{"name": "A", "kind": "run"}], "checked": "2026-12-20"}
state = {"osmy": {"osm": osm}, "busy": {"osm": osm, "usage": {"days": 50, "reports": 0}},
         "feedy": {"feed": {"checked": "2026-12-20", "harder": [{"run": "A", "ours": 1, "feed": 2}], "changed": [], "new": []}}}
rows = D.rank(recs, state, {}, {"famous": 1, "busy": 9, "feedy": 8, "osmy": 2, "plain": 5}, {"osmy": "#615"})
md = D.markdown(rows, state, "2026-12-20")
print(json.dumps([[r["id"] for r in rows], rows[2]["busy"], md]))`);
    const [order, busy, md] = r;
    expect(order).toEqual(['feedy', 'busy', 'osmy', 'famous', 'plain']);
    expect(busy).toBe('#615');
    expect(md).toMatch(/\*\*5 mountains to check:\*\* 1 for safety/);
    expect(md).toMatch(/\| 3 \| Osmy \(`osmy`\) \| OpenStreetMap: 1 pistes\/lifts edited .* \| #615 \|/);
  });

  it('matches skimap.org area names only when sure', () => {
    const r = py(`
areas = [("1", "Sugarbush Resort"), ("2", "Magic Mountain"), ("3", "Magic Mountain"), ("4", "Mount Snow"), ("5", "Snow King")]
print(json.dumps([D.pick_area("Sugarbush", areas), D.pick_area("Mount Snow", areas), D.pick_area("Snow Valley", areas), D.pick_area("Magic Mountain", areas)]))`);
    expect(r).toEqual(['1', '4', null, null]);
  });
});

describe('the one-mountain check runner', () => {
  it('lists every run, lift and place that changed against the live map', () => {
    const r = spawnSync('python3', ['-c', `import sys, json
sys.path.insert(0, 'tools')
import recheck as C
old = {"trails": [{"name": "A", "len": 500}, {"name": "B", "len": 300}, {"name": "C", "len": 200}], "lifts": [{"name": "L1"}], "pois": [{"name": "Lodge"}]}
new = {"trails": [{"name": "A", "len": 505}, {"name": "B", "len": 260}, {"name": "D", "len": 100}, {"name": "E", "len": 90, "hidden": True}], "lifts": [{"name": "L1"}, {"name": "L2"}], "pois": [{"name": "Lodge"}, {"name": "L2 (top)"}, {"name": "Cafe"}]}
print(json.dumps([C.compare_live(new, old), C.places(new)]))`], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);
    const [msgs, places] = JSON.parse(r.stdout);
    expect(msgs).toEqual(['run length: B 300 m -> 260 m', 'run gone: C (was 200 m)', 'run new: D (100 m)', 'lift new: L2', 'place new: Cafe', 'place new: L2 (top)']);
    expect(places).toEqual(['Cafe', 'Lodge']);
  });
});
