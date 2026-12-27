"""The USGS elevation tiles over a box, from the listing of the USGS's own public file store.

The store (prd-tnm.s3.amazonaws.com) has no robots.txt; the National Map search service (tnmaccess.nationalmap.gov)
refuses automated clients and is not used. One request at a time, never two together. The listing names each survey
and each 10 km tile; the tile's place is in its name:

  StagedProducts/Elevation/1m/Projects/<survey>/TIFF/USGS_1M_19_x28y489_<survey>.tif
      UTM zone 19, west edge 280 km, NORTH edge 4890 km. Older names (USGS_one_meter_x28y489, USGS_1m_x28y489) leave
      the zone out: such a tile is opened (a few kB) and asked for its own zone and place.
  StagedProducts/Elevation/13/TIFF/current/n45w072/USGS_13_n45w072.tif
      the 10 m model, one tile a degree, named by its north-west corner

Only surveys of states near the box are listed, by the state letters their name starts with, and those with no state
in their name: 12 to 171 surveys for a mountain of ours (half have 73 or fewer) instead of all 983. The dates in the store say when files were moved,
not when the ground was flown, so surveys are ordered by the year in their name (2018, or B21 for 2021).
"""
import json
import math
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request

STORE = "https://prd-tnm.s3.amazonaws.com/"
ONE_M = "StagedProducts/Elevation/1m/Projects/"
TEN_M = "StagedProducts/Elevation/13/TIFF/current/"

# west, south, east, north of each state in degrees, rounded outwards
STATES = {
    "AL": (-89, 30, -84, 36), "AK": (-180, 51, -129, 72), "AZ": (-115, 31, -109, 38), "AR": (-95, 33, -89, 37),
    "CA": (-125, 32, -114, 43), "CO": (-110, 36, -102, 42), "CT": (-74, 40, -71, 43), "DE": (-76, 38, -75, 40),
    "DC": (-78, 38, -76, 40), "FL": (-88, 24, -79, 32), "GA": (-86, 30, -80, 36), "HI": (-161, 18, -154, 23),
    "ID": (-118, 41, -111, 50), "IL": (-92, 36, -87, 43), "IN": (-89, 37, -84, 42), "IA": (-97, 40, -90, 44),
    "KS": (-103, 36, -94, 41), "KY": (-90, 36, -81, 40), "LA": (-95, 28, -88, 34), "ME": (-72, 42, -66, 48),
    "MD": (-80, 37, -75, 40), "MA": (-74, 41, -69, 43), "MI": (-91, 41, -82, 49), "MN": (-98, 43, -89, 50),
    "MS": (-92, 30, -88, 36), "MO": (-96, 35, -89, 41), "MT": (-117, 44, -104, 50), "NE": (-105, 39, -95, 44),
    "NV": (-121, 35, -114, 43), "NH": (-73, 42, -70, 46), "NJ": (-76, 38, -73, 42), "NM": (-110, 31, -103, 38),
    "NY": (-80, 40, -71, 46), "NC": (-85, 33, -75, 37), "ND": (-105, 45, -96, 50), "OH": (-85, 38, -80, 43),
    "OK": (-104, 33, -94, 38), "OR": (-125, 41, -116, 47), "PA": (-81, 39, -74, 43), "RI": (-72, 41, -71, 43),
    "SC": (-84, 32, -78, 36), "SD": (-105, 42, -96, 46), "TN": (-91, 34, -81, 37), "TX": (-107, 25, -93, 37),
    "UT": (-115, 36, -109, 43), "VT": (-74, 42, -71, 46), "VA": (-84, 36, -75, 40), "WA": (-125, 45, -116, 50),
    "WV": (-83, 37, -77, 41), "WI": (-93, 42, -86, 48), "WY": (-112, 40, -104, 46), "PR": (-68, 17, -65, 19),
}


def meets(p, q):
    return p[0] < q[2] and p[2] > q[0] and p[1] < q[3] and p[3] > q[1]


def fetch(url):
    """One page of the listing. A refusal (403 and the like) stops at once; only a dropped connection is tried again."""
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "weski-build"}), timeout=120) as r:
                return r.read().decode()
        except urllib.error.HTTPError as e:
            if e.code < 500 or k == 3:
                raise
        except OSError:
            if k == 3:
                raise
        time.sleep(5 * (k + 1))


def listing(prefix, get, folders=False):
    """Every file (or folder) name under a prefix, page after page."""
    out, token = [], None
    while True:
        q = {"list-type": 2, "prefix": prefix, **({"delimiter": "/"} if folders else {}),
             **({"continuation-token": token} if token else {})}
        x = get(STORE + "?" + urllib.parse.urlencode(q))
        out += re.findall(r"<CommonPrefixes><Prefix>([^<]+)</Prefix>" if folders else r"<Key>([^<]+)</Key>", x)
        more = re.search(r"<NextContinuationToken>([^<]+)<", x)
        if not more:
            return out
        token = more[1]


def utm_lonlat(zone, x, y):
    """UTM north (GRS80) to degrees, good to well under a metre."""
    a, f = 6378137.0, 1 / 298.257222101
    e2 = f * (2 - f)
    ep, e1 = e2 / (1 - e2), (1 - math.sqrt(1 - e2)) / (1 + math.sqrt(1 - e2))
    mu = y / 0.9996 / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256))
    p = (mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * math.sin(4 * mu)
         + 151 * e1 ** 3 / 96 * math.sin(6 * mu))
    s, c, t = math.sin(p), math.cos(p), math.tan(p) ** 2
    n, r, k = a / math.sqrt(1 - e2 * s * s), a * (1 - e2) / (1 - e2 * s * s) ** 1.5, ep * c * c
    d = (x - 500000) / (n * 0.9996)
    lat = p - n * math.tan(p) / r * (d ** 2 / 2 - (5 + 3 * t + 10 * k - 4 * k * k - 9 * ep) * d ** 4 / 24)
    lon = (d - (1 + 2 * t + k) * d ** 3 / 6 + (5 - 2 * k + 28 * t - 3 * k * k + 8 * ep + 24 * t * t) * d ** 5 / 120) / c
    return zone * 6 - 183 + math.degrees(lon), math.degrees(lat)


def tile_box(zone, tx, ty):
    pts = [utm_lonlat(zone, (tx + i) * 1e4, (ty - j) * 1e4) for i in (0, 1) for j in (0, 1)]
    return [min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)]


def file_place(url):
    """(zone, box) as the file itself says, or None when it cannot be read or is not in a UTM zone."""
    os.environ.setdefault("CURL_CA_BUNDLE", os.environ.get("SSL_CERT_FILE", "/etc/ssl/certs/ca-certificates.crt"))
    os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
    os.environ.setdefault("GDAL_HTTP_USERAGENT", "weski-build")
    import rasterio
    from rasterio.warp import transform_bounds
    try:
        with rasterio.open("/vsicurl/" + url) as f:
            m = re.search(r"UTM zone (\d+)N", f.crs.to_wkt())
            return (int(m[1]), list(transform_bounds(f.crs, "EPSG:4326", *f.bounds))) if m else None
    except rasterio.errors.RasterioError as e:
        print(f"  {url.rsplit('/', 1)[-1]}: not readable ({str(e)[:80]})", flush=True)
        return None


def year(survey):
    y = [int(v) for v in re.findall(r"(?<!\d)(20[0-3]\d)(?!\d)", survey)]
    c = [2000 + int(v) for v in re.findall(r"_[A-D](\d\d)(?![0-9])", survey)]
    return max(y or c or [0])


def near(survey, b):
    """False only when the survey's name starts with states and none of them is within half a degree of the box."""
    codes = []
    for word in survey.split("_"):
        if word not in STATES:
            break
        codes.append(word)
    wide = (b[0] - 0.5, b[1] - 0.5, b[2] + 0.5, b[3] + 0.5)
    return not codes or any(meets(STATES[c], wide) for c in codes)


def surveys(b, get=fetch, header=file_place, work=None):
    """The 1 m surveys with tiles over the box, newest first: [{project, date, tiles: [{url, zone, bb}]}].
    `work`: a folder that keeps the listings, so a second mountain nearby asks for nothing again."""
    keep = work and os.path.join(work, "usgs-listing.json")
    have = {}
    if keep and os.path.exists(keep):
        with open(keep) as f:
            have = json.load(f)
    if "" not in have:
        have[""] = [p[len(ONE_M):].strip("/") for p in listing(ONE_M, get, folders=True)]
    out = []
    for survey in have[""]:
        if not near(survey, b):
            continue
        if survey not in have:
            have[survey] = [k for k in listing(f"{ONE_M}{survey}/TIFF/", get) if k.endswith(".tif")]
        tiles = []
        for key in have[survey]:
            m = re.match(r"USGS_(?:1M|one_meter)_(?:(\d\d)_)?x(\d+)y(\d+)", key.rsplit("/", 1)[-1], re.I)
            if not m:
                continue
            tx, ty = int(m[2]), int(m[3])
            zones = [int(m[1])] if m[1] else range(1, 61)
            at = [(z, tile_box(z, tx, ty)) for z in zones if abs((b[0] + b[2]) / 2 - (z * 6 - 183)) < 7]
            at = [(z, bb) for z, bb in at if meets(bb, b)]
            url = STORE + urllib.parse.quote(key)
            if at and not m[1]:
                own = header(url)
                at = [own] if own and meets(own[1], b) else []
            tiles += [{"url": url, "zone": z, "bb": list(bb)} for z, bb in at[:1]]
        if tiles:
            out.append({"project": survey, "date": str(year(survey)), "tiles": tiles})
    if keep:
        with open(keep, "w") as f:
            json.dump(have, f)
    return sorted(out, key=lambda g: g["date"], reverse=True)


def coarse(b, get=fetch):
    """The 10 m national model's tiles over the box."""
    out = []
    for north in range(math.floor(b[1]) + 1, math.ceil(b[3]) + 1):
        for west in range(math.floor(b[0]), math.ceil(b[2])):
            name = f"n{north:02d}w{-west:03d}"
            out += [{"url": STORE + k, "zone": None, "bb": [west, north - 1, west + 1, north]}
                    for k in listing(f"{TEN_M}{name}/", get) if k.endswith(f"USGS_13_{name}.tif")]
    return out
