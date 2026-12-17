#!/usr/bin/env python3
"""Estimated snow depth at every US catalog resort's base and summit from NOAA NOHRSC's SNODAS analysis (issue #562).

    python3 -I tools/snow/snodas.py --out <empty folder> [--previous <snodas.json.gz>] [--catalog <path>] [--days 14]

SNODAS is a 1 km daily snow analysis of the contiguous USA (model plus satellite, airborne and station data), public
domain, archived by NSIDC as data set G02158 at https://noaadata.apps.nsidc.org/NOAA/G02158/masked/ with no login. One
day is a tar of about 17 MB holding eight gzipped grids; only the snow depth grid (product 1036, "Modeled snow layer
thickness, total of snow layers", millimetres, snapshot at 06:00 UTC) is read, in memory, and nothing is kept.

The output keeps a rolling window of the last --days days (14) per resort: the days the --previous file already holds
are kept, the missing ones are downloaded (the first run fills all 14 from the archive). It writes into --out:
  snodas.json.gz   { v, source, label, km, unit: "cm", days: ["YYYY-MM-DD", ... oldest first], newest, at,
                     resorts: { "<resort id>": [[base cm per day], [summit cm per day]] } }
                   a value is null when the analysis has none there (outside the grid, no data, or implausible)
  manifest.json    { newest, days, resorts, bytes }
Both points are the catalog's own (lat/lon is the summit, baseLat/baseLon the base: the top and bottom lifts for a
mapped resort). The value is the 1 km cell the point falls in, never adjusted for height. Downloads are untrusted: run
with python3 -I; tar members are read by name only, never extracted to disk.
"""
import argparse
import gzip
import io
import json
import math
import re
import sys
import tarfile
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone

import numpy as np

UA = {'User-Agent': 'weski-build'}
BASE = 'https://noaadata.apps.nsidc.org/NOAA/G02158/masked'
MONTHS = ['01_Jan', '02_Feb', '03_Mar', '04_Apr', '05_May', '06_Jun', '07_Jul', '08_Aug', '09_Sep', '10_Oct', '11_Nov', '12_Dec']
LABEL = 'NOAA NOHRSC SNODAS'
MAX_CM = 1000           # SNODAS grows without limit in a few high places it cannot melt (user guide 1.9.1): drop those
MAX_TAR = 64 << 20      # a day is about 17 MB
MAX_GRID = 64 << 20     # 6935 x 3351 x 2 bytes = 46 MB


def tar_url(d):
    return f'{BASE}/{d.year}/{MONTHS[d.month - 1]}/SNODAS_{d:%Y%m%d}.tar'


def get(url, limit, tries=4):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                body = r.read(limit + 1)
                if len(body) > limit:
                    raise RuntimeError(f'{url}: larger than {limit} bytes')
                return body
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if k == tries - 1:
                raise
        except Exception:
            if k == tries - 1:
                raise
        time.sleep(5 * (k + 1))


def exists(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA, method='HEAD'), timeout=60) as r:
            return r.status == 200
    except Exception:
        return False


def newest_day(today):
    for back in range(0, 5):
        d = today - timedelta(days=back)
        if exists(tar_url(d)):
            return d
    raise RuntimeError('SNODAS: no day in the last 5 days')


def header(text):
    h = {}
    for line in text.splitlines():
        if ':' in line:
            k, v = line.split(':', 1)
            h[k.strip()] = v.strip()
    return h


def read_depth(tar_bytes, d):
    """The snow depth grid of day d as (grid int16 array, header dict), or None when the tar does not have it."""
    want = re.compile(rf'^us_ssmv11036tS__T0001TTNATS{d:%Y%m%d}05HP001\.(dat|txt)\.gz$')
    found = {}
    with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode='r:') as tar:
        for m in tar.getmembers():
            g = want.match(m.name)
            if g and m.isfile() and m.size < MAX_GRID:
                found[g.group(1)] = tar.extractfile(m).read()
    if set(found) != {'dat', 'txt'}:
        return None
    h = header(gzip.decompress(found['txt']).decode('ascii', 'replace'))
    cols, rows = int(h['Number of columns']), int(h['Number of rows'])
    if h.get('Data bytes per pixel') != '2' or 'Meters / 1000' not in h.get('Data units', '') or not 'snow layer thickness' in h.get('Description', ''):
        raise RuntimeError(f'{d}: unexpected snow depth header {h.get("Description")!r} {h.get("Data units")!r}')
    raw = gzip.GzipFile(fileobj=io.BytesIO(found['dat'])).read(MAX_GRID + 1)
    if len(raw) != cols * rows * 2:
        raise RuntimeError(f'{d}: grid is {len(raw)} bytes, header says {cols} x {rows}')
    grid = np.frombuffer(raw, dtype='>i2').reshape(rows, cols)
    geo = {
        'x0': float(h['Benchmark x-axis coordinate']), 'y0': float(h['Benchmark y-axis coordinate']),
        'dx': float(h['X-axis resolution']), 'dy': float(h['Y-axis resolution']),
        'nodata': float(h['No data value']), 'cols': cols, 'rows': rows,
    }
    return grid, geo


def sample(grid, geo, lat, lon):
    """Snow depth in whole cm in the cell (lat, lon) falls in, or None."""
    i = round((lon - geo['x0']) / geo['dx'])  # x0, y0 are the centre of the top-left cell
    j = round((geo['y0'] - lat) / geo['dy'])
    if not (0 <= i < geo['cols'] and 0 <= j < geo['rows']):
        return None
    mm = int(grid[j, i])
    if mm < 0 or mm == geo['nodata'] or mm >= 32767 or mm / 10 > MAX_CM:
        return None
    return round(mm / 10)


def load_resorts(path):
    cat = json.load(open(path, encoding='utf-8'))
    at = {f: cat['fields'].index(f) for f in ['id', 'cc', 'lat', 'lon', 'baseLat', 'baseLon']}
    out = []
    for r in cat['rows']:
        if r[at['cc']] != 'US' or r[at['baseLat']] is None or r[at['lat']] is None:
            continue
        out.append((r[at['id']], r[at['baseLat']], r[at['baseLon']], r[at['lat']], r[at['lon']]))
    return out


def load_previous(path):
    """day -> {id: (base, summit)} from an earlier output, checked; {} when there is none or it does not parse."""
    if not path:
        return {}
    try:
        with open(path, 'rb') as f:
            body = f.read()
        if not body:
            return {}
        j = json.loads(gzip.decompress(body))
        days = [d for d in j['days'] if re.fullmatch(r'\d{4}-\d\d-\d\d', d)]
        if j.get('v') != 1 or len(days) != len(j['days']):
            return {}
        ok = lambda x: x is None or (isinstance(x, int) and 0 <= x <= MAX_CM)
        out = {d: {} for d in days}
        for rid, (b, s) in j['resorts'].items():
            if not (re.fullmatch(r'[a-z0-9-]{1,60}', rid) and len(b) == len(days) == len(s) and all(map(ok, b + s))):
                continue
            for n, d in enumerate(days):
                out[d][rid] = (b[n], s[n])
        return out
    except Exception as e:
        print(f'previous file not used: {e}', file=sys.stderr)
        return {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--previous')
    ap.add_argument('--catalog', default='public/forecast/catalog-index.json')
    ap.add_argument('--days', type=int, default=14)
    ap.add_argument('--newest', help='YYYY-MM-DD; default: the newest day NSIDC has')
    a = ap.parse_args()

    resorts = load_resorts(a.catalog)
    newest = date.fromisoformat(a.newest) if a.newest else newest_day(datetime.now(timezone.utc).date())
    window = [newest - timedelta(days=k) for k in range(a.days - 1, -1, -1)]
    prev = load_previous(a.previous)
    by_day = {}
    for d in window:
        key = d.isoformat()
        if key in prev and d != newest:
            by_day[key] = prev[key]
            continue
        body = get(tar_url(d), MAX_TAR)
        got = read_depth(body, d) if body else None
        if not got:
            print(f'{key}: no snow depth grid', file=sys.stderr)
            by_day[key] = prev.get(key, {})
            continue
        grid, geo = got
        by_day[key] = {rid: (sample(grid, geo, bl, bo), sample(grid, geo, sl, so)) for rid, bl, bo, sl, so in resorts}
        del grid, body
        print(f'{key}: read', file=sys.stderr)

    days = [d.isoformat() for d in window]
    out = {}
    for rid, *_ in resorts:
        b = [by_day[d].get(rid, (None, None))[0] for d in days]
        s = [by_day[d].get(rid, (None, None))[1] for d in days]
        if any(x is not None for x in b + s):
            out[rid] = [b, s]
    at = int(datetime(newest.year, newest.month, newest.day, 6, tzinfo=timezone.utc).timestamp() * 1000)
    doc = {'v': 1, 'source': 'snodas', 'label': LABEL, 'km': 1, 'unit': 'cm', 'days': days, 'newest': newest.isoformat(), 'at': at, 'resorts': out}
    blob = gzip.compress(json.dumps(doc, separators=(',', ':'), sort_keys=True).encode(), mtime=0)
    import os
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(a.out, 'snodas.json.gz'), 'wb') as f:
        f.write(blob)
    with open(os.path.join(a.out, 'manifest.json'), 'w') as f:
        json.dump({'newest': newest.isoformat(), 'days': len(days), 'resorts': len(out), 'bytes': len(blob)}, f)
    print(newest.isoformat())


if __name__ == '__main__':
    main()
