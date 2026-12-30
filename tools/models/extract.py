#!/usr/bin/env python3
"""Second weather models for the Forecast (issue #555): NOAA GFS and ECMWF IFS (open data), cut to our resorts.

    python3 tools/models/extract.py --model gfs|ecmwf|gfs-long|ecmwf-long --out <empty folder> [--run YYYYMMDDHH] [--catalog <path>]

Fetches only the fields and forecast steps the Forecast needs from the newest complete run (byte ranges named by the
run's .idx / .index files), decodes them with ecCodes, keeps the grid cells nearest the summit and base of every
catalog resort with both heights, and writes 64 small gzipped JSON shards plus manifest.json into --out. Nothing else
is kept: each downloaded field is decoded in memory and dropped. tools/models/upload.mjs then sends the folder to R2.
Run by .github/workflows/forecast-models.yml on a schedule (from main only), or once by hand for the test site.

Shard format (docs/FORECAST_SOURCES.md, "Second forecast models"):
  { v, model, family, label, km, run, steps: [hours after the run],
    cells: { "<j>_<i>": { lat, lon, z, t, p, f, w, g, c, v? } },   # one 0.25 degree grid cell
    resorts: { "<resort id>": ["<summit cell>", "<base cell>"] } }
  t: 2 m temperature at the step, tenths of degC, for the cell's own ground height z (metres; the Worker corrects it to
     the resort's height). p: precipitation in the interval ending at the step, tenths of mm. f: the part of it that
     fell as snow according to the model, tenths (0 to 10). w: 10 m wind at the step, tenths of m/s. g: gust, tenths of
     m/s (ECMWF: the strongest in the interval; GFS: at the step). c: total cloud, percent. v: visibility, hundreds of m
     (GFS only). A value the run does not have is null.
  GFS shards also carry the model's snowfall of the last 14 days (score 2.1.0, issue #582): snowStart (the first block's
  start, UTC), snowStep (6) and snow: { "<resort id>": [[summit], [base]] }, tenths of cm per 6-hour block, null for a
  run missing from the archive. Each block is the first 6 hours of one of the last 56 runs (the run itself included).
The two "-long" models (issue #1014) are the days 8 to 15 of the same models, as separate runs in separate folders: a
problem with one never touches the 7 day files above, and R2 keeps the newest long run until a newer one replaces it.
Only the 00 and 12 UTC runs are taken (ECMWF's 06 and 18 UTC runs stop at 144 h). Same shards, with 6-hourly steps from
144 to 360 h and other fields per cell: t, p, f, w as above (p and f null at the first step, which only anchors the
interpolation), x and n: the model's highest and lowest 2 m temperature in the 6 hours ending at the step, tenths of
degC. GFS also has zeroSteps (6-hourly, 6 to 360 h) and per cell z0: the height of the 0 degC level in metres above the
sea at those steps, as GFS writes it.
The shard of a resort is fnv1a32(id) % 64, the same function as worker/sources/models.js.
"""
import argparse
import concurrent.futures as cf
import gzip
import json
import math
import os
import random
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

import eccodes
import numpy as np

UA = {'User-Agent': 'weski-build'}
SHARDS = 64
G = 9.80665

MODELS = {
    'gfs': {
        'label': 'NOAA GFS', 'family': 'gfs', 'km': 25, 'every': 6, 'lag_h': 4,
        'steps': list(range(3, 169, 3)),
        'base': 'https://noaa-gfs-bdp-pds.s3.amazonaws.com/gfs.{d}/{h}/atmos/gfs.t{h}z.pgrb2.0p25.f{s:03d}',
    },
    'ecmwf': {
        'label': 'ECMWF IFS', 'family': 'ecmwf_ifs', 'km': 25, 'every': 12, 'lag_h': 7,
        'steps': list(range(3, 145, 3)) + list(range(150, 169, 6)),
        'base': 'https://data.ecmwf.int/forecasts/{d}/{h}z/ifs/0p25/oper/{d}{h}0000-{s}h-oper-fc',
    },
}


for _m in ('gfs', 'ecmwf'):
    # from 144 h: the run can be up to 20 h younger than the local midnight the forecast's day 1 starts at
    MODELS[f'{_m}-long'] = {**MODELS[_m], 'every': 12, 'steps': list(range(144, 361, 6))}
ZERO_STEPS = list(range(6, 361, 6))

# ECMWF's own copy of its open data on AWS (same files, same licence), asked when its server drops a connection
MIRRORS = [('https://data.ecmwf.int/forecasts/', 'https://ecmwf-forecasts.s3.eu-central-1.amazonaws.com/')]


def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xffffffff
    return h


def hosts(url):
    return [url] + [url.replace(a, b, 1) for a, b in MIRRORS if url.startswith(a)]


def get(url, rng=None, tries=6):
    """The bytes of a file or a range of it. Each try after a failure asks the next host, with growing pauses."""
    urls = hosts(url)
    for k in range(tries):
        try:
            req = urllib.request.Request(urls[k % len(urls)], headers={**UA, **({'Range': f'bytes={rng[0]}-{rng[1]}'} if rng else {})})
            with urllib.request.urlopen(req, timeout=60) as r:
                if rng and r.status != 206:
                    raise RuntimeError(f'asked for a part, got status {r.status}')
                return r.read()
        except Exception as e:  # network hiccups: retry with backoff
            if k == tries - 1:
                raise RuntimeError(f'{url}: {e}') from e
            time.sleep(min(30, 2 * 2 ** k) * random.uniform(0.7, 1.3))


def exists(url, tries=6):
    """Whether a file is published. A server that does not answer is an error, never a "no": a "no" would make the job
    take an older run than the one R2 already has."""
    urls = hosts(url)
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(urls[k % len(urls)], headers=UA, method='HEAD'), timeout=30):
                return True
        except Exception as e:
            if isinstance(e, urllib.error.HTTPError) and e.code == 404:
                return False
            if k == tries - 1:
                raise RuntimeError(f'{url}: {e}') from e
            time.sleep(min(30, 2 * 2 ** k) * random.uniform(0.7, 1.3))


def newest_run(model, now):
    """The newest run (YYYYMMDDHH) whose last needed step is published."""
    m = MODELS[model]
    t = now.replace(minute=0, second=0, microsecond=0)
    t -= timedelta(hours=t.hour % m['every'])
    for _ in range(8):
        d, h = t.strftime('%Y%m%d'), t.strftime('%H')
        last = m['base'].format(d=d, h=h, s=m['steps'][-1]) + ('.idx' if model.startswith('gfs') else '.index')
        if exists(last):
            return t.strftime('%Y%m%d%H')
        t -= timedelta(hours=m['every'])
    raise RuntimeError(f'{model}: no complete run in the last {8 * m["every"]} hours')


# ---- which messages of a step file we need, by the .idx (GFS) or .index (ECMWF) file

def gfs_ranges(idx_text, first):
    lines = [l.split(':') for l in idx_text.strip().split('\n')]
    out = {}
    for n, p in enumerate(lines):
        start = int(p[1])
        end = int(lines[n + 1][1]) - 1 if n + 1 < len(lines) else None
        var, lev, fc = p[3], p[4], p[5]
        key = None
        if var == 'TMP' and lev == '2 m above ground': key = 't'
        elif var == 'UGRD' and lev == '10 m above ground': key = 'u'
        elif var == 'VGRD' and lev == '10 m above ground': key = 'v10'
        elif var == 'GUST' and lev == 'surface': key = 'g'
        elif var == 'APCP' and lev == 'surface' and fc.startswith('0-'): key = 'apcp'
        elif var == 'CSNOW' and lev == 'surface' and 'ave' not in fc: key = 'csnow'
        elif var == 'TCDC' and lev == 'entire atmosphere' and 'ave' not in fc: key = 'c'
        elif var == 'VIS' and lev == 'surface': key = 'vis'
        elif first and var == 'HGT' and lev == 'surface': key = 'z'
        if key and key not in out:
            out[key] = (start, end)
    return out


def ecmwf_ranges(index_text, first):
    want = {'2t': 't', '10u': 'u', '10v': 'v10', '10fg': 'g', 'tp': 'tp', 'sf': 'sf', 'tcc': 'c'}
    out = {}
    for line in index_text.strip().split('\n'):
        d = json.loads(line)
        if d.get('levtype') != 'sfc':
            continue
        key = want.get(d.get('param'))
        if first and d.get('param') == 'z':
            key = 'z'
        if key and key not in out:
            out[key] = (d['_offset'], d['_offset'] + d['_length'] - 1)
    return out


# ---- GFS's past snowfall (score 2.1.0, issue #582): the 0-6 h block of each of the last SNOW_RUNS runs

SNOW_RUNS = 56   # 14 days of 6-hourly runs
LAPSE = 0.0065   # degC per metre, as worker/weather-util.js
cells_flat = None
cell_index = {}
alt_by_resort = {}


def gfs_snow_ranges(idx_text):
    lines = [l.split(':') for l in idx_text.strip().split('\n')]
    out = {}
    for n, p in enumerate(lines):
        start = int(p[1])
        end = int(lines[n + 1][1]) - 1 if n + 1 < len(lines) else None
        var, lev, fc = p[3], p[4], p[5]
        key = None
        if var == 'APCP' and lev == 'surface' and fc == '0-6 hour acc fcst': key = 'p'
        elif var == 'CSNOW' and lev == 'surface' and fc == '0-6 hour ave fcst': key = 'f'
        elif var == 'TMP' and lev == '2 m above ground': key = 't'
        elif var == 'HGT' and lev == 'surface': key = 'z'
        if key and key not in out:
            out[key] = (start, end)
    return out


def site_snow(p, f, t, zc, alt):
    """cm of snow at a site from a block's water (mm), snow category average, cell temperature (degC) and ground height."""
    if any(x is None or math.isnan(x) for x in (p, f, t, zc)):
        return None
    ts = t - LAPSE * (alt - zc)
    part = 1.0 if ts <= 0 else 0.0 if ts > 2 else f
    return max(0.0, p) * part   # 1 cm of snow per mm of water


def snow_history(run, workers=8):
    """Per resort [[summit], [base]] tenths of cm per block for the last SNOW_RUNS runs, and the first block's start."""
    m = MODELS['gfs']
    t_run = datetime.strptime(run, '%Y%m%d%H')
    runs = [t_run - timedelta(hours=6 * k) for k in range(SNOW_RUNS - 1, -1, -1)]

    def one(t):
        url = m['base'].format(d=t.strftime('%Y%m%d'), h=t.strftime('%H'), s=6)
        try:
            ranges = gfs_snow_ranges(get(url + '.idx').decode())
            if set(ranges) != {'p', 'f', 't', 'z'}:
                return t, None
            out = {}
            for key, rng in ranges.items():
                gid, vals = decode(get(url, rng if rng[1] is not None else (rng[0], rng[0] + 4_000_000)))
                eccodes.codes_release(gid)
                out[key] = vals[cells_flat]
            return t, out
        except Exception as e:  # a run missing from the archive leaves its block unknown
            print(f'snow history: {url}: {e}', file=sys.stderr)
            return t, None

    with cf.ThreadPoolExecutor(workers) as pool:
        got = dict(pool.map(one, runs))
    snow = {}
    for rid, pair in keys_by_resort.items():
        rows = []
        for k, alt in zip(pair, alt_by_resort[rid]):
            ci = cell_index[k]
            row = []
            for t in runs:
                b = got.get(t)
                v = None if b is None else site_snow(float(b['p'][ci]), float(b['f'][ci]), float(b['t'][ci]) - 273.15, float(b['z'][ci]), alt)
                row.append(None if v is None else int(round(v * 10)))
            rows.append(row)
        snow[rid] = rows
    print(f'snow history: {sum(1 for v in got.values() if v is not None)}/{len(runs)} runs', file=sys.stderr)
    return runs[0].replace(tzinfo=timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), snow


class Grid:
    """Nearest-cell lookup for a regular lat/lon grid, read from the first decoded message."""

    def __init__(self, gid):
        g = lambda k: eccodes.codes_get(gid, k)
        self.ni, self.nj = g('Ni'), g('Nj')
        self.lat0, self.lon0 = g('latitudeOfFirstGridPointInDegrees'), g('longitudeOfFirstGridPointInDegrees')
        self.di, self.dj = g('iDirectionIncrementInDegrees'), g('jDirectionIncrementInDegrees')
        self.jpos = g('jScansPositively') == 1

    def cell(self, lat, lon):
        j = round((lat - self.lat0) / self.dj) if self.jpos else round((self.lat0 - lat) / self.dj)
        i = round(((lon - self.lon0) % 360) / self.di) % self.ni
        j = min(max(j, 0), self.nj - 1)
        return j, i

    def latlon(self, j, i):
        lat = self.lat0 + j * self.dj if self.jpos else self.lat0 - j * self.dj
        lon = (self.lon0 + i * self.di + 180) % 360 - 180
        return round(lat, 3), round(lon, 3)


def decode(buf):
    gid = eccodes.codes_new_from_message(buf)
    try:
        return gid, eccodes.codes_get_values(gid)
    except Exception:
        eccodes.codes_release(gid)
        raise


def load_resorts(path):
    cat = json.load(open(path, encoding='utf-8'))
    at = {f: cat['fields'].index(f) for f in ['id', 'lat', 'lon', 'baseLat', 'baseLon', 'top', 'base']}
    out = []
    for r in cat['rows']:
        top, base = r[at['top']], r[at['base']]
        if top is None or base is None:
            continue
        out.append((r[at['id']], r[at['lat']], r[at['lon']], r[at['baseLat']], r[at['baseLon']]))
        alt_by_resort[r[at['id']]] = (top, base)
    return out


def run_model(model, run, resorts, outdir, workers=8):
    m = MODELS[model]
    d, h = run[:8], run[8:]
    steps = m['steps']
    grid = None
    cells = None  # flat indices of the cells we keep
    keys = None
    series = {}
    z = None
    downloaded = 0

    def step_fields(n, s):
        url = m['base'].format(d=d, h=h, s=s)
        idx = get(url + ('.idx' if model == 'gfs' else '.index')).decode()
        ranges = (gfs_ranges if model == 'gfs' else ecmwf_ranges)(idx, n == 0)
        if model == 'ecmwf' and n == 0:
            # the model's ground height is in the step 0 file only
            idx0 = get(m['base'].format(d=d, h=h, s=0) + '.index').decode()
            r0 = ecmwf_ranges(idx0, True)
            ranges['z'] = ('step0', r0['z'])
        got = {}
        for key, rng in ranges.items():
            if isinstance(rng[0], str):
                got[key] = get(m['base'].format(d=d, h=h, s=0) + '.grib2', rng[1])
            else:
                got[key] = get(url + ('' if model == 'gfs' else '.grib2'), rng if rng[1] is not None else (rng[0], rng[0] + 4_000_000))
        return n, got

    with cf.ThreadPoolExecutor(workers) as pool:
        futures = [pool.submit(step_fields, n, s) for n, s in enumerate(steps)]
        results = {}
        for f in cf.as_completed(futures):
            n, got = f.result()
            # decode at once and keep only our cells, so the downloads never pile up in memory
            row = {}
            for key, buf in got.items():
                downloaded += len(buf)
                gid, vals = decode(buf)
                if grid is None:
                    grid = Grid(gid)
                    keys, flat = [], []
                    seen = {}
                    for rid, lat, lon, blat, blon in resorts:
                        pair = []
                        for la, lo in ((lat, lon), (blat, blon)):
                            j, i = grid.cell(la, lo)
                            k = f'{j}_{i}'
                            if k not in seen:
                                seen[k] = len(flat)
                                flat.append(j * grid.ni + i)
                                keys.append((k, j, i))
                            pair.append(k)
                        keys_by_resort[rid] = pair
                    cells = np.array(flat)
                    global cells_flat
                    cells_flat = cells
                    cell_index.update({k: n for n, (k, _, _) in enumerate(keys)})
                eccodes.codes_release(gid)
                row[key] = vals[cells]
            results[n] = row
            if len(results) % 8 == 0:
                print(f'{model} {run}: {len(results)}/{len(steps)} steps, {downloaded / 1e6:.0f} MB read', file=sys.stderr)

    ns = len(steps)
    nc = len(cells)
    arr = lambda: np.full((nc, ns), np.nan)
    t, p, f, w, g, c, v = arr(), arr(), arr(), arr(), arr(), arr(), arr()
    prev_acc = np.zeros(nc)
    prev_sf = np.zeros(nc)
    prev_snowflag = None
    for n in range(ns):
        r = results[n]
        if 'z' in r:
            z = r['z'] / G if model == 'ecmwf' else r['z']
        if 't' in r: t[:, n] = r['t'] - 273.15
        if 'u' in r and 'v10' in r: w[:, n] = np.hypot(r['u'], r['v10'])
        if 'g' in r: g[:, n] = r['g']
        if 'c' in r: c[:, n] = r['c'] * (100 if model == 'ecmwf' else 1)
        if 'vis' in r: v[:, n] = r['vis']
        if model == 'gfs':
            if 'apcp' in r:
                acc = r['apcp']
                p[:, n] = np.maximum(0, acc - prev_acc)
                prev_acc = acc
            if 'csnow' in r:
                flag = r['csnow']
                f[:, n] = flag if prev_snowflag is None else (flag + prev_snowflag) / 2
                prev_snowflag = flag
        else:
            if 'tp' in r:
                acc = r['tp'] * 1000
                p[:, n] = np.maximum(0, acc - prev_acc)
                prev_acc = acc
            if 'sf' in r:
                sacc = r['sf'] * 1000
                snow = np.maximum(0, sacc - prev_sf)
                prev_sf = sacc
                with np.errstate(divide='ignore', invalid='ignore'):
                    f[:, n] = np.where(p[:, n] > 0.05, np.clip(snow / p[:, n], 0, 1), np.where(np.isnan(p[:, n]), np.nan, 0))

    def ints(a, scale):
        return [None if math.isnan(x) else int(round(x * scale)) for x in a]

    cell_json = {}
    for ci, (k, j, i) in enumerate(keys):
        lat, lon = grid.latlon(j, i)
        o = {'lat': lat, 'lon': lon, 'z': None if z is None else int(round(float(z[ci]))),
             't': ints(t[ci], 10), 'p': ints(p[ci], 10), 'f': ints(f[ci], 10), 'w': ints(w[ci], 10),
             'g': ints(g[ci], 10), 'c': ints(c[ci], 1)}
        if model == 'gfs':
            o['v'] = ints(np.minimum(v[ci], 20000), 0.01)
        cell_json[k] = o

    extra = {}
    if model == 'gfs':
        snow_start, snow = snow_history(run)
        extra = {'snowStart': snow_start, 'snowStep': 6, 'snow': snow}
    return write_shards(model, run, outdir, cell_json, extra, downloaded)


def write_shards(model, run, outdir, cell_json, extra, downloaded):
    """The 64 shards and manifest.json. `extra`: more shard fields; `snow` is per resort, so each shard gets its own part."""
    m = MODELS[model]
    run_iso = datetime.strptime(run, '%Y%m%d%H').replace(tzinfo=timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
    snow = extra.get('snow')
    shards = [{'v': 1, 'model': model, 'family': m['family'], 'label': m['label'], 'km': m['km'], 'run': run_iso,
               'steps': m['steps'], 'cells': {}, 'resorts': {}, **extra, **({'snow': {}} if snow else {})} for _ in range(SHARDS)]
    for rid, pair in keys_by_resort.items():
        sh = shards[fnv1a(rid) % SHARDS]
        sh['resorts'][rid] = pair
        if snow:
            sh['snow'][rid] = snow[rid]
        for k in pair:
            sh['cells'][k] = cell_json[k]
    os.makedirs(outdir, exist_ok=True)
    total = 0
    for n, sh in enumerate(shards):
        data = gzip.compress(json.dumps(sh, separators=(',', ':')).encode(), 9)
        total += len(data)
        open(os.path.join(outdir, f'{n:02d}.json.gz'), 'wb').write(data)
    manifest = {'v': 1, 'model': model, 'family': m['family'], 'label': m['label'], 'km': m['km'], 'run': run_iso,
                'shards': SHARDS, 'resorts': len(keys_by_resort), 'cells': len(cell_json), 'bytes': total,
                'downloadedBytes': downloaded, 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
    json.dump(manifest, open(os.path.join(outdir, 'manifest.json'), 'w'), indent=1)
    print(json.dumps(manifest), file=sys.stderr)
    return manifest


# ---- days 8 to 15 (issue #1014): the "-long" models

def long_ranges(model, index_text, step):
    """The messages of one step file for the long run, by field. A field the file lacks is an error, except
    GFS's 0 degC level and the total cloud."""
    out = {}
    if model == 'gfs-long':
        lines = [l.split(':') for l in index_text.strip().split('\n')]
        block = f'{step - 6}-{step} hour'
        want = {('HGT', '0C isotherm', f'{step} hour fcst'): 'z0'}
        extra = {'z0', 'c'}
        if step in MODELS[model]['steps']:
            want.update({('TMP', '2 m above ground', f'{step} hour fcst'): 't', ('UGRD', '10 m above ground', f'{step} hour fcst'): 'u',
                         ('VGRD', '10 m above ground', f'{step} hour fcst'): 'v10', ('TCDC', 'entire atmosphere', f'{step} hour fcst'): 'c'})
            if step == MODELS[model]['steps'][0]:
                want[('HGT', 'surface', f'{step} hour fcst')] = 'z'
            else:
                want.update({('TMAX', '2 m above ground', f'{block} max fcst'): 'x', ('TMIN', '2 m above ground', f'{block} min fcst'): 'n',
                             ('APCP', 'surface', f'{block} acc fcst'): 'p', ('CSNOW', 'surface', f'{block} ave fcst'): 'f'})
        for n, p in enumerate(lines):
            key = want.get((p[3], p[4], p[5]))
            if key and key not in out:
                out[key] = (int(p[1]), int(lines[n + 1][1]) - 1 if n + 1 < len(lines) else int(p[1]) + 4_000_000)
        missing = set(want.values()) - set(out) - extra
    else:
        want = {'2t': 't', '10u': 'u', '10v': 'v10', 'tp': 'tp', 'sf': 'sf', 'tcc': 'c'}
        if step != MODELS[model]['steps'][0]:
            want.update({'mx2t6': 'x', 'mn2t6': 'n'})
        for line in index_text.strip().split('\n'):
            d = json.loads(line)
            key = want.get(d.get('param')) if d.get('levtype') == 'sfc' else None
            if key and key not in out:
                out[key] = (d['_offset'], d['_offset'] + d['_length'] - 1)
        missing = set(want.values()) - set(out) - {'c'}
    if missing:
        raise RuntimeError(f'{model} step {step}: no {", ".join(sorted(missing))} in the file')
    return out


def long_cell(rows, steps, zero_steps, z, model):
    """One cell's shard entry from its decoded values, rows[step][field] (temperatures in K, water in mm)."""
    def num(s, key):
        v = rows.get(s, {}).get(key)
        return None if v is None or math.isnan(v) else float(v)

    def ints(values, scale):
        return [None if v is None else int(round(v * scale)) for v in values]

    out = {k: [] for k in 'tpfwxn'}
    out_c = [num(s, 'c') for s in steps]
    for i, s in enumerate(steps):
        for key, src in (('t', 't'), ('x', 'x'), ('n', 'n')):
            v = num(s, src)
            out[key].append(None if v is None else v - 273.15)
        u, v = num(s, 'u'), num(s, 'v10')
        out['w'].append(None if u is None or v is None else math.hypot(u, v))
        if model == 'gfs-long':
            p, f = num(s, 'p'), num(s, 'f')   # GFS writes the 6 hours of the step itself
        else:
            p = f = None                      # ECMWF writes totals since the run's start
            if i:
                a, b, sa, sb = num(steps[i - 1], 'tp'), num(s, 'tp'), num(steps[i - 1], 'sf'), num(s, 'sf')
                if a is not None and b is not None:
                    p = max(0.0, b - a)
                    if sa is not None and sb is not None:
                        f = min(1.0, max(0.0, sb - sa) / p) if p > 0.05 else 0.0
        out['p'].append(p)
        out['f'].append(f)
    cell = {'z': None if z is None or math.isnan(z) else int(round(z)), **{k: ints(v, 10) for k, v in out.items()}, 'c': ints(out_c, 1)}
    if zero_steps:
        cell['z0'] = ints([num(s, 'z0') for s in zero_steps], 1)
    return cell


def run_long(model, run, resorts, outdir, workers=8):
    m = MODELS[model]
    gfs = model == 'gfs-long'
    steps = m['steps']
    url = lambda s: m['base'].format(d=run[:8], h=run[8:], s=s)
    data = lambda s: url(s) + ('' if gfs else '.grib2')

    def fetch(s):
        ranges = long_ranges(model, get(url(s) + ('.idx' if gfs else '.index')).decode(), s)
        got = {key: get(data(s), rng) for key, rng in ranges.items()}
        if not gfs and s == steps[0]:   # ECMWF's ground height is in the step 0 file only
            got['z'] = get(data(0), ecmwf_ranges(get(url(0) + '.index').decode(), True)['z'])
        return s, got

    grid = None
    where = {}      # cell key -> (j, i)
    rows = {}       # cell key -> step -> field -> value
    downloaded = 0
    wanted = sorted(set(steps) | set(ZERO_STEPS if gfs else []))
    with cf.ThreadPoolExecutor(workers) as pool:
        for part in range(0, len(wanted), workers):   # a few steps at a time, so the downloads never pile up in memory
            for s, got in pool.map(fetch, wanted[part:part + workers]):
                for key, buf in got.items():
                    downloaded += len(buf)
                    gid, vals = decode(buf)
                    if grid is None:
                        grid = Grid(gid)
                        for rid, lat, lon, blat, blon in resorts:
                            pair = [grid.cell(lat, lon), grid.cell(blat, blon)]
                            keys_by_resort[rid] = [f'{j}_{i}' for j, i in pair]
                            where.update({f'{j}_{i}': (j, i) for j, i in pair})
                        flat = np.array([j * grid.ni + i for j, i in where.values()])
                    if eccodes.codes_get(gid, 'bitmapPresent'):
                        vals = np.where(vals == eccodes.codes_get(gid, 'missingValue', float), np.nan, vals)
                    eccodes.codes_release(gid)
                    scale = 1000 if key in ('tp', 'sf') else 1 / G if key == 'z' and not gfs else 100 if key == 'c' and not gfs else 1
                    for k, v in zip(where, vals[flat] * scale):
                        rows.setdefault(k, {}).setdefault(s, {})[key] = float(v)
            print(f'{model} {run}: {min(part + workers, len(wanted))}/{len(wanted)} steps, {downloaded / 1e6:.0f} MB read', file=sys.stderr)

    cell_json = {}
    for k, (j, i) in where.items():
        lat, lon = grid.latlon(j, i)
        cell_json[k] = {'lat': lat, 'lon': lon, **long_cell(rows[k], steps, ZERO_STEPS if gfs else None, rows[k][steps[0]].get('z'), model)}
    return write_shards(model, run, outdir, cell_json, {'zeroSteps': ZERO_STEPS} if gfs else {}, downloaded)


keys_by_resort = {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', required=True, choices=MODELS)
    ap.add_argument('--out')
    ap.add_argument('--run', help='YYYYMMDDHH (longer stamps are cut to that)')
    ap.add_argument('--runonly', action='store_true', help='only print the newest complete run, as the manifest writes it')
    ap.add_argument('--catalog', default='public/forecast/catalog-index.json')
    ap.add_argument('--limit', type=int, default=0, help='only the first N resorts (for a quick try)')
    a = ap.parse_args()
    run = a.run[:10] if a.run else newest_run(a.model, datetime.now(timezone.utc))
    if a.runonly:
        print(datetime.strptime(run, '%Y%m%d%H').strftime('%Y-%m-%dT%H:%MZ'))
        return
    if os.path.exists(a.out) and os.listdir(a.out):
        sys.exit(f'{a.out} is not empty')
    resorts = load_resorts(a.catalog)
    if a.limit:
        resorts = resorts[:a.limit]
    (run_long if a.model.endswith('-long') else run_model)(a.model, run, resorts, a.out)


if __name__ == '__main__':
    main()
