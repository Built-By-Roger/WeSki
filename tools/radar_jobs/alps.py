"""Radar pictures for the Swiss and Austrian mountains (issue #561, docs/RADAR.md "Live radar and nowcast in the Alps").

Two open sources publish grids, not pictures, so this job turns them into small pictures for the radar card:
  ms  MeteoSwiss's radar precipitation composite (RZC, mm/h, 1 km, every 5 minutes; CC BY 4.0, "Source: MeteoSwiss"),
      HDF5 files listed in the STAC collection ch.meteoschweiz.ogd-radar-precip on data.geo.admin.ch
  gs  GeoSphere Austria's INCA nowcast (precipitation in each 15 minutes, 1 km, 3 hours ahead, a new run every 15
      minutes; CC BY 4.0, "GeoSphere Austria"), NetCDF from dataset.api.hub.geosphere.at (no key, 240 calls an hour:
      this job makes at most 2 a run)

Each picture covers its source's whole area in Web Mercator, about 1 km a pixel, so one picture serves every mountain;
the phone cuts out its mountain's square (src/radar_alps.js). A pixel is transparent where nothing falls; elsewhere its
red value is the radar strength in dBZ (rain Z = 200 R^1.6, as for Canada and Japan in src/radar.js) and green and blue
are 0. The colours on screen are the phone's own.

    python3 -I tools/radar_jobs/alps.py --out DIR [--have index.json]

writes DIR/ms/<YYYYMMDDHHMM>.png, DIR/gs/<run YYYYMMDDHHMM>/<YYYYMMDDHHMM>.png for pictures not yet in R2 (`--have`:
the index R2 holds now) and DIR/index.json, the new index (tools/radar_jobs/alps_upload.mjs uploads them and deletes what the
index no longer lists). Keeps 3 hours of MeteoSwiss pictures and the newest nowcast run. Downloads are untrusted: run with
python3 -I; only numbers are read from them.
"""
import argparse
import io
import json
import math
import os
import sys
import tempfile
import time
import urllib.request
from datetime import datetime, timedelta, timezone

import h5py
import numpy as np
from PIL import Image

UA = 'weski-build'
STAC = 'https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-radar-precip/items/'
GSPHERE = 'https://dataset.api.hub.geosphere.at/v1/grid/forecast/nowcast-v1-15min-1km'
KEEP_MS_H = 3          # hours of MeteoSwiss pictures kept
CATCH_UP_MIN = 60      # after a gap, fetch at most this far back (the card shows the last 40 minutes)
MIN_MMH = 0.1          # less is not drawn (as the other sources)
R = 6378137.0
PX = 1400.0            # Web Mercator metres a pixel: about 1 km on the ground at 46 to 47 degrees north

# the pictures' areas (south, west, north, east): each source's own area, a little inside its edges
AREAS = {'ms': [43.65, 3.2, 49.35, 11.95], 'gs': [45.51, 8.11, 49.47, 17.73]}


def get(url, timeout=60):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def merc_grid(area):
    """The picture's Web Mercator box [west, south, east, north] and the latitude and longitude of every pixel centre."""
    s, w, n, e = area
    x0, x1 = R * math.radians(w), R * math.radians(e)
    y0, y1 = (R * math.log(math.tan(math.pi / 4 + math.radians(v) / 2)) for v in (s, n))
    nx, ny = int(math.ceil((x1 - x0) / PX)), int(math.ceil((y1 - y0) / PX))
    xs = x0 + (np.arange(nx) + 0.5) * PX
    ys = y0 + ny * PX - (np.arange(ny) + 0.5) * PX   # row 0 is the north edge
    lon = np.degrees(xs / R)
    lat = np.degrees(2 * np.arctan(np.exp(ys / R)) - math.pi / 2)
    lon2, lat2 = np.meshgrid(lon, lat)
    return [round(x0), round(y0), round(x0 + nx * PX), round(y0 + ny * PX)], lat2, lon2


def to_png(mmh):
    """mm/h on the picture's grid -> PNG bytes: red = dBZ where it falls, transparent elsewhere."""
    v = np.nan_to_num(mmh, nan=0.0)
    wet = v >= MIN_MMH
    dbz = np.zeros(v.shape)
    dbz[wet] = 10 * np.log10(200 * v[wet] ** 1.6)
    img = np.zeros(v.shape + (4,), np.uint8)
    img[..., 0] = np.clip(np.round(dbz), 5, 127).astype(np.uint8) * wet
    img[..., 3] = 255 * wet
    out = io.BytesIO()
    Image.fromarray(img, 'RGBA').save(out, 'PNG', optimize=True)
    return out.getvalue()


def lv95(lat, lon):
    """WGS84 -> Swiss LV95 (swisstopo's approximate formulas, about a metre in Switzerland, tens of metres at the
    composite's corners)."""
    p, l = (lat * 3600 - 169028.66) / 1e4, (lon * 3600 - 26782.5) / 1e4
    e = 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3
    n = 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3
    return e, n


def stamp(t):
    return t.strftime('%Y%m%d%H%M')


def iso(t):
    return t.strftime('%Y-%m-%dT%H:%M:00Z')


def meteoswiss(have, out, now, grid):
    """New MeteoSwiss pictures; returns the times (ISO) kept."""
    bb, lat, lon = grid
    e, n = lv95(lat, lon)
    kept = [t for t in have if datetime.strptime(t, '%Y-%m-%dT%H:%M:00Z').replace(tzinfo=timezone.utc) >= now - timedelta(hours=KEEP_MS_H)]
    newest = max([datetime.strptime(t, '%Y-%m-%dT%H:%M:00Z').replace(tzinfo=timezone.utc) for t in kept], default=None)
    since = max(newest or now - timedelta(minutes=CATCH_UP_MIN), now - timedelta(minutes=CATCH_UP_MIN))
    files = {}
    days = {now.date(), (now - timedelta(minutes=CATCH_UP_MIN)).date()}
    for d in sorted(days):
        try:
            item = json.loads(get(STAC + d.strftime('%Y%m%d') + '-ch'))
        except Exception as err:   # no item yet just after midnight, or the service is down: keep what R2 has
            print(f'ms: no list for {d}: {err}', file=sys.stderr)
            continue
        for name, a in (item.get('assets') or {}).items():
            # rzc<YY><day of year><HHMM>vl.001.h5, e.g. rzc263510445vl.001.h5
            if not (len(name) == 21 and name.startswith('rzc') and name.endswith('vl.001.h5') and name[3:12].isdigit()):
                continue
            t = datetime.strptime('20' + name[3:5], '%Y').replace(tzinfo=timezone.utc) + timedelta(days=int(name[5:8]) - 1, hours=int(name[8:10]), minutes=int(name[10:12]))
            href = a.get('href', '')
            if t > since and t <= now + timedelta(minutes=5) and href.startswith('https://data.geo.admin.ch/'):
                files[t] = href
    for t in sorted(files):
        try:
            with tempfile.NamedTemporaryFile(suffix='.h5') as tmp:
                tmp.write(get(files[t]))
                tmp.flush()
                with h5py.File(tmp.name, 'r') as f:
                    data = np.array(f['dataset1/data1/data'][()], dtype=np.float64)
                    where = {k: float(f['where'].attrs[k]) for k in ('xscale', 'yscale', 'LL_lat', 'LL_lon')}
                    xs, ys = where['xscale'], where['yscale']
            rows, cols = data.shape
            # the composite's corners (LV95): its lower-left corner is the south-west corner of the grid
            e0, n0 = lv95(where['LL_lat'], where['LL_lon'])
            e0, n0 = round(e0 / 1000) * 1000, round(n0 / 1000) * 1000
            c = np.floor((e - e0) / xs).astype(int)
            r = rows - 1 - np.floor((n - n0) / ys).astype(int)   # row 0 is the north edge
            inside = (c >= 0) & (c < cols) & (r >= 0) & (r < rows)
            mmh = np.zeros(lat.shape)
            mmh[inside] = data[r[inside], c[inside]]
        except Exception as err:
            print(f'ms {iso(t)}: {err}', file=sys.stderr)
            continue
        os.makedirs(os.path.join(out, 'ms'), exist_ok=True)
        with open(os.path.join(out, 'ms', stamp(t) + '.png'), 'wb') as f:
            f.write(to_png(mmh))
        kept.append(iso(t))
    return sorted(set(kept)), bb


def geosphere(have, out, grid):
    """The newest INCA nowcast run's pictures when it is not in R2 yet; returns (run ISO, times ISO)."""
    bb, lat, lon = grid
    meta = json.loads(get(GSPHERE + '/metadata'))
    run = datetime.strptime(meta['last_forecast_reftime'][:16], '%Y-%m-%dT%H:%M').replace(tzinfo=timezone.utc)
    if have and have.get('run') == iso(run):
        return have['run'], have['frames']
    s, w, n, e = 45.5, 8.1, 49.48, 17.74
    url = f'{GSPHERE}?parameters=rr&bbox={s},{w},{n},{e}&forecast_offset=0&output_format=netcdf'
    with tempfile.NamedTemporaryFile(suffix='.nc') as tmp:
        tmp.write(get(url, timeout=120))
        tmp.flush()
        with h5py.File(tmp.name, 'r') as f:
            rr = f['rr']
            scale = float(np.ravel(rr.attrs.get('scale_factor', [1.0]))[0])
            fill = float(np.ravel(rr.attrs.get('_FillValue', [-999]))[0])
            raw = np.array(rr[()], dtype=np.float64)
            glat, glon = np.array(f['lat'][()], np.float64), np.array(f['lon'][()], np.float64)
            minutes = np.array(f['time'][()], np.int64)
            unit = f['time'].attrs['units']
            unit = unit.decode() if isinstance(unit, bytes) else str(unit)
    start = datetime.strptime(unit.replace('minutes since ', '')[:16], '%Y-%m-%d %H:%M').replace(tzinfo=timezone.utc)
    raw[raw == fill] = 0
    mm15 = np.clip(raw * scale, 0, None)
    # where each picture pixel falls in the nowcast's grid (Lambert conformal, given as latitude and longitude per cell):
    # a cubic fit from latitude and longitude to row and column, well under a tenth of a cell over the whole area
    rows, cols = glat.shape
    ri, ci = np.mgrid[0:rows, 0:cols]
    terms = lambda la, lo: np.stack([np.ones_like(la), la, lo, la * la, la * lo, lo * lo, la ** 3, la * la * lo, la * lo * lo, lo ** 3], -1)
    a = terms((glat - 47.5).ravel(), (glon - 13).ravel())
    cr = np.linalg.lstsq(a, ri.ravel(), rcond=None)[0]
    cc = np.linalg.lstsq(a, ci.ravel(), rcond=None)[0]
    tt = terms(lat - 47.5, lon - 13)
    r, c = np.rint(tt @ cr).astype(int), np.rint(tt @ cc).astype(int)
    inside = (r >= 0) & (r < rows) & (c >= 0) & (c < cols)
    times = []
    folder = os.path.join(out, 'gs', stamp(run))
    os.makedirs(folder, exist_ok=True)
    for k, m in enumerate(minutes):
        t = start + timedelta(minutes=int(m))
        mmh = np.zeros(lat.shape)
        mmh[inside] = mm15[k][r[inside], c[inside]] * 4   # mm in 15 minutes -> mm/h
        with open(os.path.join(folder, stamp(t) + '.png'), 'wb') as f:
            f.write(to_png(mmh))
        times.append(iso(t))
    return iso(run), times


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--have', help='the index.json R2 holds now')
    ap.add_argument('--only', choices=['ms', 'gs'])
    args = ap.parse_args()
    have = {}
    if args.have and os.path.exists(args.have):
        try:
            have = json.load(open(args.have))
        except ValueError:
            have = {}
    os.makedirs(args.out, exist_ok=True)
    now = datetime.now(timezone.utc).replace(second=0, microsecond=0)
    index = {'made': iso(now)}
    for src in ('ms', 'gs'):
        old = have.get(src) or {}
        if args.only and args.only != src:
            if old:
                index[src] = old
            continue
        grid = merc_grid(AREAS[src])
        try:
            if src == 'ms':
                frames, bb = meteoswiss(old.get('frames') or [], args.out, now, grid)
                if frames:
                    index['ms'] = {'bb': bb, 'area': AREAS['ms'], 'frames': frames}
            else:
                run, frames = geosphere(old, args.out, grid)
                if frames:
                    index['gs'] = {'bb': grid[0], 'area': AREAS['gs'], 'run': run, 'frames': frames}
        except Exception as err:   # one source down: keep the other, and what R2 has of this one
            print(f'{src}: {err}', file=sys.stderr)
            if old:
                index[src] = old
    with open(os.path.join(args.out, 'index.json'), 'w') as f:
        json.dump(index, f, separators=(',', ':'))
    print(json.dumps({k: (len(v['frames']) if isinstance(v, dict) else v) for k, v in index.items()}))


if __name__ == '__main__':
    main()
