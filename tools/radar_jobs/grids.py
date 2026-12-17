#!/usr/bin/env python3
"""Radar grids for the radar card (issue #559): weather pictures cut into one small file per run, for the Worker.

    python3 -I tools/radar_jobs/grids.py --source hrrr --out <empty folder> [--run YYYYMMDDHH] [--runonly]

Sources (only HRRR so far; another source adds a function to SOURCES that yields (time, dBZ grid) frames):
  hrrr  NOAA's HRRR model (public domain), its 15-minute "simulated radar" (REFD, 1000 m above ground) from the
        sub-hourly files on NOAA's open data bucket on AWS (noaa-hrrr-bdp-pds, wrfsubhfNN). Only the bytes of that
        one field are downloaded (ranges from each file's .idx): about 200 KB a picture, 12 MB a run.

The output (docs/RADAR.md, "Fresher US forecast pictures"):
  run.bin        every frame on one Web Mercator grid (`grid`: x0 = west edge and y0 = north edge in metres, px =
                 metres a cell, w x h cells), one byte a cell: 0 = nothing (under 5 dBZ), else the index in the
                 Iowa Mesonet's N0Q colour table (dBZ = -32 + (code - 1) / 2), so the Worker draws it in the colours
                 the app already reads (dbzOfForecast in src/radar.js). Each frame is cut into bands of `band` rows,
                 each band gzipped on its own: a picture needs one or two bands, read with one ranged R2 read.
  manifest.json  { v, source, label, run, made, grid, frames: [{ time, m, o: [byte offset of each band, then the end] }], bytes }
tools/radar_jobs/upload.mjs sends the folder to R2. Run by .github/workflows/radar-grids.yml (from main only), or by
hand for the test site. Downloads are untrusted: run with python3 -I.
"""
import argparse
import concurrent.futures as cf
import gzip
import json
import math
import os
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

import numpy as np

UA = {'User-Agent': 'weski-build'}
R_EARTH = 6378137.0
MIN_DBZ = 5
BAND = 64


def get(url, rng=None, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={**UA, **({'Range': f'bytes={rng[0]}-{rng[1]}'} if rng else {})})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # network hiccups: retry with backoff
            if k == tries - 1:
                raise RuntimeError(f'{url}: {e}') from e
            time.sleep(3 * (k + 1))


def exists(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA, method='HEAD'), timeout=30) as r:
            return r.status == 200
    except Exception:
        return False


# ---- the Web Mercator grid every source is drawn on (the same projection as the card's picture, src/radar.js box())

def merc_x(lon):
    return R_EARTH * np.radians(lon)


def merc_y(lat):
    return R_EARTH * np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))


def make_grid(west, south, east, north, px):
    x0, y0 = float(merc_x(west)), float(merc_y(north))
    w = int(math.ceil((float(merc_x(east)) - x0) / px))
    h = int(math.ceil((y0 - float(merc_y(south))) / px))
    return {'x0': round(x0), 'y0': round(y0), 'px': px, 'w': w, 'h': h, 'band': BAND}


def cell_lonlat(grid):
    """Longitude and latitude of every cell's middle, as two h x w arrays."""
    xs = grid['x0'] + (np.arange(grid['w']) + 0.5) * grid['px']
    ys = grid['y0'] - (np.arange(grid['h']) + 0.5) * grid['px']
    lon = np.degrees(xs / R_EARTH)
    lat = np.degrees(2 * np.arctan(np.exp(ys / R_EARTH)) - np.pi / 2)
    return np.meshgrid(lon, lat)


def codes(dbz):
    """dBZ (float array, NaN = no data) -> one byte a cell: 0 = nothing, else the N0Q colour index."""
    out = np.zeros(dbz.shape, np.uint8)
    ok = np.isfinite(dbz) & (dbz >= MIN_DBZ)
    out[ok] = np.clip(np.rint((dbz[ok] + 32) * 2) + 1, 1, 255).astype(np.uint8)
    return out


def write(out, source, label, run, made, grid, frames):
    """frames: [(time ISO, minutes into the run, uint8 h x w)] -> run.bin and manifest.json in `out`."""
    os.makedirs(out, exist_ok=True)
    pos, meta = 0, []
    with open(os.path.join(out, 'run.bin'), 'wb') as f:
        for t, m, cells in frames:
            assert cells.shape == (grid['h'], grid['w']) and cells.dtype == np.uint8
            offs = []
            for r in range(0, grid['h'], grid['band']):
                blob = gzip.compress(cells[r:r + grid['band']].tobytes(), compresslevel=9, mtime=0)
                offs.append(pos)
                f.write(blob)
                pos += len(blob)
            offs.append(pos)
            meta.append({'time': t, 'm': m, 'o': offs})
    manifest = {'v': 1, 'source': source, 'label': label, 'run': run, 'made': made, 'grid': grid, 'frames': meta, 'bytes': pos}
    with open(os.path.join(out, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, separators=(',', ':'))
    return manifest


# ---- NOAA HRRR, 15-minute simulated radar

HRRR = 'https://noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.{d}/conus/hrrr.t{h}z.wrfsubhf{f:02d}.grib2'
HRRR_HOURS = 15   # the card shows 12 hours from now: 15 hours of the run keep it whole until the run is 3 hours old
# the lower 48 states (inMosaic in src/radar.js) and the 130 km of picture around a mountain on their edge
HRRR_GRID = make_grid(-127.0, 23.0, -64.5, 51.5, 4000)


def hrrr_newest(now):
    """The newest run (YYYYMMDDHH) whose files 1 to 15 are all published."""
    t = now.replace(minute=0, second=0, microsecond=0)
    for _ in range(6):
        url = lambda f: HRRR.format(d=t.strftime('%Y%m%d'), h=t.strftime('%H'), f=f) + '.idx'
        # NOAA does not publish the files in order (2026-12-17: the 04Z run's file 15 came before its file 13)
        if exists(url(HRRR_HOURS)) and all(exists(url(f)) for f in range(1, HRRR_HOURS)):
            return t.strftime('%Y%m%d%H')
        t -= timedelta(hours=1)
    raise RuntimeError('hrrr: no run with 15 hours of sub-hourly files in the last 6 hours')


def hrrr_ranges(idx_text):
    """[(minutes into the run, (first byte, last byte))] of REFD at 1000 m above ground, from one .idx file."""
    lines = [l.split(':') for l in idx_text.strip().split('\n')]
    out = []
    for n, p in enumerate(lines):
        if p[3] == 'REFD' and p[4] == '1000 m above ground' and p[5].endswith(' min fcst'):
            end = int(lines[n + 1][1]) - 1 if n + 1 < len(lines) else None
            out.append((int(p[5].split()[0]), (int(p[1]), end)))
    return out


def lcc_index(msg, lon, lat):
    """Nearest HRRR cell (row, column) for each lon/lat, from the message's own Lambert conformal grid keys."""
    import eccodes
    g = lambda k: eccodes.codes_get(msg, k)
    if g('shapeOfTheEarth') != 6 or g('iScansNegatively') != 0 or g('jScansPositively') != 1:
        raise RuntimeError('hrrr: unexpected grid layout')
    a = 6371229.0
    phi1, lam0, phi0 = math.radians(g('Latin1InDegrees')), math.radians(g('LoVInDegrees') - 360), math.radians(g('LaDInDegrees'))
    n = math.sin(phi1)   # tangent cone (Latin1 = Latin2)
    F = math.cos(phi1) * math.tan(math.pi / 4 + phi1 / 2) ** n / n

    def fwd(lo, la):
        rho = a * F / np.tan(np.pi / 4 + np.radians(la) / 2) ** n
        th = n * (np.radians(lo) - lam0)
        return rho * np.sin(th), a * F / math.tan(math.pi / 4 + phi0 / 2) ** n - rho * np.cos(th)

    lo1 = g('longitudeOfFirstGridPointInDegrees')
    x1, y1 = fwd(np.array(lo1 - 360 if lo1 > 180 else lo1), np.array(g('latitudeOfFirstGridPointInDegrees')))
    x, y = fwd(lon, lat)
    i = np.rint((x - x1) / g('DxInMetres')).astype(np.int64)
    j = np.rint((y - y1) / g('DyInMetres')).astype(np.int64)
    nx, ny = g('Nx'), g('Ny')
    inside = (i >= 0) & (i < nx) & (j >= 0) & (j < ny)
    return np.where(inside, j * nx + i, -1), nx * ny


def hrrr_frames(run):
    import eccodes
    d, h = run[:8], run[8:10]
    run_dt = datetime.strptime(run, '%Y%m%d%H').replace(tzinfo=timezone.utc)
    jobs = []
    for f in range(1, HRRR_HOURS + 1):
        url = HRRR.format(d=d, h=h, f=f)
        for m, rng in hrrr_ranges(get(url + '.idx').decode()):
            if m % 15 == 0 and 0 < m <= HRRR_HOURS * 60:
                jobs.append((m, url, rng))
    jobs.sort()
    if len(jobs) != HRRR_HOURS * 4:
        raise RuntimeError(f'hrrr {run}: {len(jobs)} pictures, expected {HRRR_HOURS * 4}')
    lon, lat = cell_lonlat(HRRR_GRID)
    index = None
    frames = []
    with cf.ThreadPoolExecutor(8) as pool:
        blobs = pool.map(lambda j: get(j[1], j[2]), jobs)
        for (m, _, _), blob in zip(jobs, blobs):
            msg = eccodes.codes_new_from_message(blob)
            try:
                if index is None:
                    index, size = lcc_index(msg, lon, lat)
                vals = eccodes.codes_get_values(msg)
                miss = eccodes.codes_get(msg, 'missingValue')
            finally:
                eccodes.codes_release(msg)
            if vals.size != size:
                raise RuntimeError('hrrr: grid size changed within a run')
            vals = np.where(vals == miss, np.nan, vals)
            dbz = np.where(index >= 0, vals[np.maximum(index, 0)], np.nan)
            t = (run_dt + timedelta(minutes=m)).strftime('%Y-%m-%dT%H:%M:%SZ')
            frames.append((t, m, codes(dbz)))
    return run_dt.strftime('%Y-%m-%dT%H:%M:%SZ'), frames


SOURCES = {
    'hrrr': {'label': 'NOAA HRRR', 'newest': hrrr_newest, 'frames': hrrr_frames, 'grid': HRRR_GRID},
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--source', required=True, choices=sorted(SOURCES))
    ap.add_argument('--out', required=True)
    ap.add_argument('--run', help='YYYYMMDDHH (or the ISO time --runonly printed)')
    ap.add_argument('--runonly', action='store_true', help='print the newest complete run as ISO time and stop')
    a = ap.parse_args()
    s = SOURCES[a.source]
    run = ''.join(c for c in a.run if c.isdigit())[:10] if a.run else s['newest'](datetime.now(timezone.utc))   # YYYYMMDDHH, or the ISO time --runonly prints
    if a.runonly:
        print(datetime.strptime(run, '%Y%m%d%H').strftime('%Y-%m-%dT%H:%M:%SZ'))
        return
    t0 = time.time()
    run_iso, frames = s['frames'](run)
    m = write(a.out, a.source, s['label'], run_iso, run_iso, s['grid'], frames)
    print(f"{a.source} {run_iso}: {len(frames)} frames, {m['bytes'] / 1e6:.2f} MB, grid {m['grid']['w']} x {m['grid']['h']}, {time.time() - t0:.0f} s", file=sys.stderr)


if __name__ == '__main__':
    main()
