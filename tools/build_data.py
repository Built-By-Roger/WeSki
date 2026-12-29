#!/usr/bin/env python3
"""Build SkiWithMe resort data for Jay Peak from free sources.

Inputs (downloaded separately, see tools/README.md):
  - USGS 3DEP 1 m LiDAR DEM GeoTIFFs (VT_Statewide_A23, EPSG:26918)
  - OpenStreetMap extract (.osm XML) from api.openstreetmap.org
Outputs (public/data):
  - terrain.bin   Uint16 little-endian heights (decimetres above zmin), row 0 = south
  - resort.json   projection, trails, lifts, buildings, POIs, zones, routing graph

Everything specific to one resort lives in tools/resorts/<id>.json (see README).

usage: build_data.py <resort.json config> <osm.xml> <out_dir> <dem.tif> [<dem.tif> ...]
"""
import difflib
import json
import math
import os
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.merge import merge
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring

import barriers
import loose_start
import not_places
import official_ratings
import rail_lifts
import ski_joins
from lift_tags import in_config, lift_seats, ride_times, summer_ride, winter_oneway   # #662, #816
from run_names import dkey as _dkey

CELL = 14.0          # terrain grid spacing, metres
MARGIN = 450.0       # margin around the resort features, metres

LIFT_KINDS = {"cable_car": "tram", "gondola": "gondola", "chair_lift": "chair", "mixed_lift": "chair", "magic_carpet": "carpet",
              "t-bar": "surface", "j-bar": "surface", "platter": "surface", "drag_lift": "surface", "rope_tow": "surface",
              "train": "train", "funicular": "funicular"}   # the last two: extra_lifts in the config, or rail_lifts.py
# what a surface lift's carriers (and the rider) look like
SURFACE_STYLE = {"t-bar": "tbar", "j-bar": "tbar", "platter": "platter", "drag_lift": "platter", "rope_tow": "rope"}
DIFF = {"novice": 0, "easy": 0, "intermediate": 1, "advanced": 2, "expert": 3, "extreme": 3, "freeride": 3}
WALK_HIGHWAYS = {"footway", "steps", "pedestrian", "path", "service", "residential", "unclassified", "living_street"}


def main():
    cfg = json.load(open(sys.argv[1]))
    global CELL
    osm_path, out_dir, dems = sys.argv[2], sys.argv[3], sys.argv[4:]
    CELL = float(cfg.get("cell", 14.0))
    SLOW_ZONE_TRAILS = set(cfg.get("slow_zone_trails", []))
    root = ET.parse(osm_path).getroot()
    srcs = [rasterio.open(p) for p in dems]
    CRS = srcs[0].crs                       # the LiDAR tiles' own projection (a UTM zone)
    tf = Transformer.from_crs("EPSG:4326", CRS, always_xy=True)
    nodes = {}
    node_tags = {}
    for n in root.findall("node"):
        nodes[n.get("id")] = tf.transform(float(n.get("lon")), float(n.get("lat")))
        tags = {t.get("k"): t.get("v") for t in n.findall("tag")}
        if tags:
            node_tags[n.get("id")] = tags
    ways = []
    for w in root.findall("way"):
        nd = [x.get("ref") for x in w.findall("nd")]
        tags = {t.get("k"): t.get("v") for t in w.findall("tag")}
        tags.update(cfg.get("way_tags", {}).get(w.get("id"), {}))   # tag fixes for one way (see docs/MAP_CONFIG.md)
        if all(i in nodes for i in nd) and len(nd) >= 2:
            ways.append((w.get("id"), nd, tags))
    # "split_ways" cuts one OpenStreetMap way in two where a run changes name part way down (a traverse that
    # becomes a run, an upper and a lower part): {way id: [[lon, lat], "name of the first part", "name of the
    # rest"]}, parts in the way's own order; an empty name keeps the way's name. The second part gets the id
    # 20e9 + the way id.
    for wid, (at, n1, n2) in cfg.get("split_ways", {}).items():
        k = next(i for i, w in enumerate(ways) if w[0] == wid)
        _, nd, tags = ways[k]
        px, py = tf.transform(*at)
        j = min(range(1, len(nd) - 1), key=lambda i: math.hypot(nodes[nd[i]][0] - px, nodes[nd[i]][1] - py))
        ways[k] = (wid, nd[:j + 1], dict(tags, **({"name": n1, "piste:name": n1} if n1 else {})))
        ways.append((str(20_000_000_000 + int(wid)), nd[j:], dict(tags, **({"name": n2, "piste:name": n2} if n2 else {}))))

    # "way_pts" moves an OpenStreetMap run that is drawn off its real line (checked on aerial photos with
    # tools/align_trails.py): {way id: [[lon, lat], ...] in the way's own order}. The way keeps its first and
    # last node, so it stays joined where it was; only the points between are replaced.
    # "shift_m" [dx, dy] moves every OpenStreetMap point of the resort by that many metres east and north: for a
    # map traced from offset imagery, found by tools/align_trails.py --shift (the whole network sits beside the cut
    # runs on aerial photos). Everything given in the config as lon/lat (way_pts, extra runs and lifts) is already
    # in the photos' true position and is not moved; split_ways points above are matched before the shift.
    sdx, sdy = cfg.get("shift_m", [0, 0])
    if sdx or sdy:
        for i, (x, y) in nodes.items():
            nodes[i] = (x + sdx, y + sdy)
        print(f"whole map shifted {sdx} m east, {sdy} m north (shift_m)")
    for wid, pts in cfg.get("way_pts", {}).items():
        k = next((i for i, w in enumerate(ways) if w[0] == wid), None)
        if k is None:
            print(f"way_pts: way {wid} not in the extract"); continue
        _, nd, tags = ways[k]
        if isinstance(pts, dict):
            # {"pts": [...], "len": metres}: the line was measured on a run of this length; if the way is much
            # longer or shorter (split, joined or redrawn in OpenStreetMap since), the points do not fit it
            wl = sum(math.dist(nodes[p], nodes[q]) for p, q in zip(nd, nd[1:]))
            if abs(wl - pts["len"]) > 0.25 * pts["len"] + 30:
                print(f"way_pts: way {wid} is {wl:.0f} m long, the corrected line was for {pts['len']} m: left as it is"); continue
            pts = pts["pts"]
        a, b = nodes[nd[0]], nodes[nd[-1]]
        mid = []
        for j, (lon, lat) in enumerate(pts):
            p = tf.transform(lon, lat)
            if math.dist(p, a) < 15 or math.dist(p, b) < 15: continue
            nid = f"w{wid}_{j}"; nodes[nid] = p; mid.append(nid)
        if mid and math.dist(nodes[mid[0]], a) > math.dist(nodes[mid[0]], b):
            mid.reverse()
        ways[k] = (wid, [nd[0]] + mid + [nd[-1]], dict(tags, _moved="yes"))

    # Mountain railways and funiculars that work as ski lifts but are mapped as railways
    # (Zermatt's Gornergrat Bahn): the config gives each one as a line of [lon, lat] points.
    rail_adj = None
    for k, x in enumerate(cfg.get("extra_lifts", [])):
        ids, tunnels = [], set()
        ends = [tf.transform(lon, lat) for lon, lat in x["pts"]]
        if x.get("rail"):
            # follow the real track: shortest way along the mapped railway between the two stations
            if rail_adj is None:
                rail_adj = rail_lifts.graph(ways, nodes, lambda t: t.get("railway") in rail_lifts.RAILS)
            near = lambda p: min(rail_adj, key=lambda i: math.dist(nodes[i], p))
            src, dst = near(ends[0]), near(ends[-1])
            assert math.dist(nodes[src], ends[0]) < 150 and math.dist(nodes[dst], ends[-1]) < 150, f"extra_lifts {x['name']}: no railway near the station"
            way = rail_lifts.along(rail_adj, src, dst)
            assert way, f"extra_lifts {x['name']}: the railway is not joined up between the stations"
            ids, tunnels = way
        else:
            for j, pt in enumerate(ends):
                nid = f"x{k}_{j}"
                nodes[nid] = pt
                ids.append(nid)
        tags = {"aerialway": x.get("kind", "gondola"), "name": x["name"], "_tunnels": tunnels}
        if x.get("both"):
            tags["oneway"] = "no"
        if x.get("minutes"):
            tags["aerialway:duration"] = str(x["minutes"])
        ways.append((f"x{k}", ids, tags))

    # Funiculars on the resort's own lift list come from their mapped track without a config entry (#663): up only, like
    # any lift, unless the config names them in two_way_lifts because the resort says they carry people down as well.
    _off = official_ratings.load(cfg["id"])
    if _off and isinstance(_off.get("lifts"), list):
        xl = cfg.get("extra_lifts", [])
        got, lost = rail_lifts.find(ways, nodes, _off["lifts"], _off.get("lifts_explained", {}),
                                    [(x["name"], [tf.transform(lon, lat) for lon, lat in x["pts"]]) for x in xl])
        for k, x in enumerate(got):
            ways.append((f"x{len(xl) + k}", x["ids"], {"aerialway": "funicular", "name": x["name"], "_tunnels": x["tunnels"]}))
        if got:
            print("funiculars on the resort's lift list, built from their track:", ", ".join(x["name"] for x in got))
        if lost:
            print("LOOK: funiculars on the resort's lift list, not found in OpenStreetMap:", ", ".join(lost))

    # Runs on the resort's trail map that OpenStreetMap lacks, traced by hand from the trail map and the
    # terrain (smooth graded ground between tree islands). Each is {"name", "pts": [[lon, lat], ...]} from
    # top to bottom; the rating comes from the official list. Ids start at 9e9, above any real way id.
    for k, x in enumerate(cfg.get("extra_trails", [])):
        wid = str(9_000_000_000 + k)
        ids = []
        for j, (lon, lat) in enumerate(x["pts"]):
            nid = f"t{k}_{j}"
            nodes[nid] = tf.transform(lon, lat)
            ids.append(nid)
        tags = {"piste:type": "downhill", "name": x["name"], "_traced": "yes"}
        if x.get("glade") or re.search(r"glade|woods|trees", x["name"], re.I):   # a glade: drawn dashed like other glades
            tags["gladed"] = "yes"
        if x.get("piece"):         # the missing piece between two parts of one run (tools/add_piece.py): no copy of its neighbours
            tags["_piece"] = "yes"
        ways.append((wid, ids, tags))

    # English names where the map has them (Japan), plus per-resort corrections from the config
    # "way_names" names one OpenStreetMap way: a run mapped as an upper and a lower way under one name, where
    # the resort rates "Upper X" and "Lower X" separately.
    RENAME, WAY_NAMES = cfg.get("rename", {}), cfg.get("way_names", {})
    on_list = official_ratings.lookup(_off) if _off else (lambda n: None)
    # names that some downhill way carries as its own name
    named = {RENAME.get(t["name"], t["name"]) for _, _, t in ways if t.get("piste:type") == "downhill" and t.get("name")}
    for wid, _, t in ways:
        n = t.get("name:en") or t.get("name") or t.get("piste:name")
        if (t.get("piste:type") == "downhill" and t.get("piste:name") and t.get("name") and not t.get("name:en")
                and (t.get("highway") or t.get("aerialway")) and not re.fullmatch(r"[\d\s,a-z/+-]{1,8}", t["piste:name"])
                and difflib.SequenceMatcher(None, t["name"].lower(), t["piste:name"].lower()).ratio() < 0.75
                and (not on_list(RENAME.get(t["name"], t["name"]))     # the resort's own list uses the road's name,
                     or (on_list(RENAME.get(t["piste:name"], t["piste:name"]))   # unless it lists the run too and
                         and RENAME.get(t["piste:name"], t["piste:name"]) not in named))):   # no other way carries it
            n = t["piste:name"]   # a road or lift line that is also a run: name holds the road, piste:name the run
        if n:
            t["name"] = RENAME.get(n, n)
        if str(wid) in WAY_NAMES:
            t["name"] = WAY_NAMES[str(wid)]
    for t in node_tags.values():
        n = t.get("name:en") or t.get("name")
        if n:
            t["name"] = RENAME.get(n, n)

    # "as_runs" lists OpenStreetMap ways (a track or path) that the resort uses as a run but that carry no piste
    # tags; they are drawn as runs under their own name (rating from the official list).
    for wid, _, t in ways:
        if str(wid) in cfg.get("as_runs", []):
            t["piste:type"] = "downhill"
    pistes = [w for w in ways if w[2].get("piste:type") == "downhill"]
    # "drop_ways" {way id: reason}: OpenStreetMap pieces checked by hand and left out (a stray stub running off into
    # nowhere, a crossing drawn as an X with loose ends). Each is printed with its reason.
    if cfg.get("drop_ways"):
        dw = {str(k): v for k, v in cfg["drop_ways"].items()}
        print("left out by the config (drop_ways):", "; ".join(f"{w[2].get('name') or 'way ' + str(w[0])}: {dw[str(w[0])]}"
                                                              for w in pistes if str(w[0]) in dw))
        pistes = [w for w in pistes if str(w[0]) not in dw]
    # trains and funiculars only come from the config (extra_lifts) or the resort's lift list, which give them their track
    lifts = [w for w in ways if w[2].get("aerialway") in LIFT_KINDS and (w[2]["aerialway"] not in ("train", "funicular") or str(w[0]).startswith("x"))]
    if cfg.get("drop_ways"):   # a lift redrawn by hand (Map Studio, docs/MAP_STUDIO.md) leaves OpenStreetMap's line out too
        lifts = [w for w in lifts if str(w[0]) not in dw]
    # Leave out what is not there to ski or ride this winter: abandoned, removed or unbuilt lifts and
    # runs, runs closed to the public, and lifts that only run in summer.
    def gone(t):
        if any(t.get(k) == "yes" for k in ("abandoned", "disused", "removed", "razed", "demolished", "planned", "proposed",
                                           "construction", "piste:abandoned", "aerialway:abandoned")):
            return True
        if t.get("access") == "no" or ("aerialway" in t and t.get("seasonal:winter") == "no"):
            return True
        if summer_ride(t):
            return True
        return bool(re.search(r"stillgelegt|außer betrieb|ausser betrieb|dismess[oa]|d[ée]mont[ée]|abandoned|disused", t.get("name") or "", re.I))
    dropped = [w[2].get("name") or f"way {w[0]}" for w in pistes + lifts if gone(w[2]) and w[0] not in cfg.get("keep_ways", [])]
    if dropped:
        print(f"left out {len(dropped)} abandoned, closed or summer-only lifts and runs:", ", ".join(dropped[:40]))
    pistes = [w for w in pistes if not gone(w[2]) or w[0] in cfg.get("keep_ways", [])]
    lifts = [w for w in lifts if not gone(w[2]) or w[0] in cfg.get("keep_ways", [])]

    # Keep only this resort: neighbouring ski areas often share a ridge (Stowe / Smugglers' Notch).
    # The resort's own boundary in OpenStreetMap (landuse=winter_sports) decides what belongs.
    area = None
    for wid, nd, t in ways:
        if t.get("landuse") == "winter_sports" and t.get("name") == cfg.get("area_name") and nd[0] == nd[-1]:
            area = Polygon([nodes[i] for i in nd]).buffer(cfg.get("area_buffer", 150))
    if area is None and cfg.get("area_bbox"):
        # the boundary is a multi-part relation in OSM (Sugarloaf, Sunday River): use a box drawn around it instead
        w_, s_, e_, n_ = cfg["area_bbox"]
        area = Polygon([tf.transform(x, y) for x, y in ((w_, s_), (e_, s_), (e_, n_), (w_, n_))]).buffer(cfg.get("area_buffer", 150))
    if area is None and cfg.get("area_name"):
        # an outline mapped as a multipolygon relation (automatic configs take the outline OpenSkiMap names, which is
        # often one): its outer rings, joined as tools/extent.py joins them
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import extent
        from shapely.ops import unary_union
        polys = [Polygon([tf.transform(x, y) for x, y in ring]) for n, rings in extent.load(osm_path)[1]
                 if n == cfg["area_name"] for ring in rings if len(ring) > 3]
        polys = [p if p.is_valid else p.buffer(0) for p in polys]
        if polys:
            area = unary_union(polys).buffer(cfg.get("area_buffer", 150))
    if cfg.get("area_name"):
        assert area is not None, f"no winter_sports area named {cfg['area_name']!r} in the OSM extract"
    if cfg.get("area_name") or cfg.get("area_bbox") or cfg.get("include_ways"):
        # tools/extent.py: what lies inside the outline (or box), plus every run and lift joined to it on the
        # ground, except what is inside another resort's outline. An outline that leaves out part of the resort
        # no longer drops that part (Palisades' Sherwood bowl, 2026-11-21).
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import extent
        feats, areas = extent.load(osm_path)
        keep, added = extent.resort(feats, areas, cfg)
        # A way inside another resort's named outline is not "inside" ours just because it lies within the buffer
        # around our outline (automatic configs use 300 m): Blue Mountain took in Craigleith Ski Club's V-Hill chair
        # and its six runs next door (2026-11-23). What the search above kept (keep) is unaffected.
        _own = {cfg.get("area_name")} | set(cfg.get("area_names", []))
        _foreign = [Polygon([tf.transform(x, y) for x, y in r]) for n, rs in areas if n not in _own for r in rs if len(r) > 3]
        _foreign = [p if p.is_valid else p.buffer(0) for p in _foreign]

        def _in_foreign(w):
            return bool(_foreign) and sum(any(p.contains(Point(nodes[i])) for p in _foreign) for i in w[1]) >= 0.5 * len(w[1])
        inside_area = lambda w: area is not None and sum(area.contains(Point(nodes[i])) for i in w[1]) >= 0.5 * len(w[1]) \
            and not _in_foreign(w)
        # runs drawn by hand (extra_trails, ids from 9e9) are always the resort's own, even just outside its outline
        ours = lambda w: str(w[0]).startswith("x") or int(w[0]) >= 9_000_000_000 or int(w[0]) in keep or inside_area(w)
        joined = sorted({w[2].get("name") or f"way {w[0]}" for w in lifts if not str(w[0]).startswith("x") and int(w[0]) in added and not inside_area(w)})
        if joined:
            print(f"lifts outside the outline but joined to the resort, kept: {', '.join(joined)}")
        pistes = [w for w in pistes if ours(w)]
        lifts = [w for w in lifts if ours(w)]

    # Runs and lifts drawn by hand (extra_trails, extra_lifts) because OpenStreetMap lacked them: once OpenStreetMap
    # maps one itself, under the same name, the hand-drawn copy is left out (OpenStreetMap's line follows the
    # aerial photos; the hand-drawn one is approximate and drew the run twice: Keystone's Outback, 2026-11).
    # "keep_traced": [names] keeps a hand-drawn run anyway (when OpenStreetMap's run of that name is only a piece).
    # (an OpenStreetMap outline of the slope, area=yes, does not count: the hand-drawn line is its line)
    osm_runs = {_dkey(t["name"]) for wid, _, t in pistes if t.get("name") and not t.get("_traced") and t.get("area") != "yes"}
    osm_lifts = {_dkey(t.get("name")) for wid, _, t in lifts if t.get("name") and not str(wid).startswith("x")}
    keep_tr = set(cfg.get("keep_traced", []))
    gone_tr = [t["name"] for _, _, t in pistes if t.get("_traced") and _dkey(t["name"]) in osm_runs and t["name"] not in keep_tr]
    gone_xl = [t["name"] for wid, _, t in lifts if str(wid).startswith("x") and t.get("name") and _dkey(t["name"]) in osm_lifts
               and t["name"] not in keep_tr]
    if gone_tr or gone_xl:
        print(f"hand-drawn runs and lifts OpenStreetMap now maps, left out ({len(gone_tr) + len(gone_xl)}): "
              f"{', '.join(gone_tr + gone_xl)} (remove them from extra_trails / extra_lifts)")
        pistes = [w for w in pistes if not (w[2].get("_traced") and w[2]["name"] in gone_tr)]
        lifts = [w for w in lifts if not (str(w[0]).startswith("x") and w[2].get("name") in gone_xl)]

    if cfg.get("dem_only"):
        # a resort that runs over a border the elevation model stops at (Zermatt / Cervinia):
        # keep only what the model covers
        bands = [(src, src.read(1)) for src in srcs]

        def covered(p):
            for src, band in bands:
                r, c = src.index(p[0], p[1])
                if 0 <= r < band.shape[0] and 0 <= c < band.shape[1] and band[r, c] > -1000:
                    return True
            return False
        m = cfg.get("dem_only_margin", 400)
        ok = lambda w: all(covered(nodes[i]) and covered((nodes[i][0], nodes[i][1] - m)) and covered((nodes[i][0] - m, nodes[i][1])) and covered((nodes[i][0] + m, nodes[i][1])) and covered((nodes[i][0], nodes[i][1] + m)) for i in w[1])
        pistes = [w for w in pistes if ok(w)]
        lifts = [w for w in lifts if ok(w)]
        del bands

    # ---- bounds (UTM) from pistes + lifts
    core = [w for w in pistes if w[2].get("area") != "yes"] + lifts   # backcountry freeride areas don't set the extent
    xs = [nodes[i][0] for w in core for i in w[1]]
    ys = [nodes[i][1] for w in core for i in w[1]]
    x0 = math.floor((min(xs) - MARGIN) / CELL) * CELL
    y0 = math.floor((min(ys) - MARGIN) / CELL) * CELL
    nx = int(math.ceil((max(xs) + MARGIN - x0) / CELL)) + 1
    ny = int(math.ceil((max(ys) + MARGIN - y0) / CELL)) + 1
    if nx * ny > 320000 and not cfg.get("cell"):
        # A very large resort: widen the grid spacing so the drawn mountain stays about as heavy
        # for a phone as the biggest ordinary resort (roughly 300,000 grid points).
        CELL = float(math.ceil(14.0 * math.sqrt(nx * ny / 300000)))
        x0 = math.floor((min(xs) - MARGIN) / CELL) * CELL
        y0 = math.floor((min(ys) - MARGIN) / CELL) * CELL
        nx = int(math.ceil((max(xs) + MARGIN - x0) / CELL)) + 1
        ny = int(math.ceil((max(ys) + MARGIN - y0) / CELL)) + 1

    # ---- terrain: average 1 m LiDAR cells into CELL-sized samples centred on grid nodes
    b = (x0 - CELL / 2, y0 - CELL / 2, x0 + (nx - 0.5) * CELL, y0 + (ny - 0.5) * CELL)
    arr, _ = merge(srcs, bounds=b, res=CELL, resampling=Resampling.average, nodata=-999999.0)
    h = arr[0][::-1, :].astype(np.float64)[:ny, :nx]   # row 0 = south
    assert h.shape == (ny, nx), (h.shape, ny, nx)
    # a sliver along one edge of the grid (tile seams): copy the neighbouring cells outward
    for _ in range(3):
        bad = h <= -1000
        if not bad.any() or bad.mean() > 0.005:
            break
        for sh, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)):
            nb = np.roll(h, sh, axis=ax)
            fill = (h <= -1000) & (nb > -1000)
            h[fill] = nb[fill]
    if cfg.get("dem_only") and not (h > -1000).all():
        # beyond the border the national model stops: fill the rest of the rectangle from the
        # coarse worldwide tiles (nothing skiable is kept there)
        jj, ii = np.nonzero(h <= -1000)
        h[jj, ii] = coarse_elev(x0 + ii * CELL, y0 + jj * CELL, CRS)
        print(f"filled {len(jj)} cells ({len(jj) / h.size * 100:.1f}%) beyond the elevation model from coarse tiles")
    if not (h > -1000).all():
        jj, ii = np.nonzero(h <= -1000)
        raise SystemExit(f"DEM has holes inside the resort bounds: {len(jj)} cells ({len(jj) / h.size * 100:.2f}%), "
                         f"E {x0 + ii.min() * CELL:.0f}..{x0 + ii.max() * CELL:.0f}, N {y0 + jj.min() * CELL:.0f}..{y0 + jj.max() * CELL:.0f} "
                         f"(needed E {b[0]:.0f}..{b[2]:.0f}, N {b[1]:.0f}..{b[3]:.0f})")
    for side, lines in repair_edges(h).items():
        print(f"edge of the terrain grid mended ({side} side, {lines} line{'s' if lines > 1 else ''}): it jumped far more than the lines inside it")
    zmin = math.floor(h.min())
    q = np.round((h - zmin) * 10).astype("<u2")
    os.makedirs(out_dir, exist_ok=True)
    with open(f"{out_dir}/terrain.bin", "wb") as f:
        f.write(q.tobytes())
    hq = q.astype(np.float64) / 10 + zmin

    def elev(x, y):
        """Bilinear elevation at local coords (same as the client)."""
        fx = min(max(x / CELL, 0), nx - 1.001)
        fy = min(max(y / CELL, 0), ny - 1.001)
        i, j = int(fx), int(fy)
        u, v = fx - i, fy - j
        return float(hq[j, i] * (1 - u) * (1 - v) + hq[j, i + 1] * u * (1 - v) + hq[j + 1, i] * (1 - u) * v + hq[j + 1, i + 1] * u * v)

    def loc(i):
        e, n = nodes[i]
        return (e - x0, n - y0)

    W, H = (nx - 1) * CELL, (ny - 1) * CELL

    def inside(p, pad=0):
        return pad <= p[0] <= W - pad and pad <= p[1] <= H - pad

    # ---- projection polynomial (lat/lon <-> local metres), fitted to the real UTM transform
    inv = Transformer.from_crs(CRS, "EPSG:4326", always_xy=True)
    lon_c, lat_c = inv.transform(x0 + W / 2, y0 + H / 2)
    gx, gy = np.meshgrid(np.linspace(-800, W + 800, 25), np.linspace(-800, H + 800, 25))
    glon, glat = inv.transform(gx + x0, gy + y0)
    dlon, dlat = (glon - lon_c).ravel(), (glat - lat_c).ravel()

    def basis(a, b_):
        return np.stack([np.ones_like(a), a, b_, a * a, a * b_, b_ * b_, a ** 3, a * a * b_, a * b_ * b_, b_ ** 3], axis=1)

    A = basis(dlon, dlat)
    cx = np.linalg.lstsq(A, gx.ravel(), rcond=None)[0]
    cy = np.linalg.lstsq(A, gy.ravel(), rcond=None)[0]
    err_f = max(np.abs(A @ cx - gx.ravel()).max(), np.abs(A @ cy - gy.ravel()).max())
    B = basis(gx.ravel() - W / 2, gy.ravel() - H / 2)
    clon = np.linalg.lstsq(B, dlon, rcond=None)[0]
    clat = np.linalg.lstsq(B, dlat, rcond=None)[0]
    err_i = max(np.abs(B @ clon - dlon).max(), np.abs(B @ clat - dlat).max()) * 111000
    proj = {"lon0": lon_c, "lat0": lat_c, "cx": list(cx), "cy": list(cy),
            "xm": W / 2, "ym": H / 2, "clon": list(clon), "clat": list(clat)}
    print(f"grid {nx}x{ny} cell {CELL} m, {W:.0f}x{H:.0f} m, z {h.min():.0f}..{h.max():.0f}; proj fit err {err_f:.4f} m / {err_i:.4f} m")

    # ---- trails
    def densify(pts, step=10.0):
        out = [pts[0]]
        for a, b_ in zip(pts, pts[1:]):
            d = math.dist(a, b_)
            n = max(1, int(math.ceil(d / step)))
            for k in range(1, n + 1):
                out.append((a[0] + (b_[0] - a[0]) * k / n, a[1] + (b_[1] - a[1]) * k / n))
        return out

    trails = []
    trail_ways = []   # parallel: osm node id lists (oriented)
    loops, loop_ids = [], set()
    areas = []
    line_names = {_nkey(t.get("name") or t.get("piste:name")) for _, nd, t in pistes if t.get("area") != "yes"}
    for wid, nd, t in pistes:
        pts = [loc(i) for i in nd]
        name = t.get("name") or t.get("piste:name")
        diff = DIFF.get(t.get("piste:difficulty"), 1)
        if t.get("area") == "yes":
            if not (name and all(inside(p) for p in pts)):
                continue
            if _nkey(name) in line_names or nd[0] != nd[-1] or len(nd) < 5:
                areas.append({"name": name, "d": diff, "pts": flat(pts)})
                continue
            # A named bowl or glade mapped only as an outline: keep the outline (unlabelled) and also give it
            # a line down the middle, so it can be found, rated against the resort's list and routed over.
            areas.append({"name": None, "d": diff, "pts": flat(pts)})
            if re.search(r"glade|trees|woods", name, re.I):
                t = dict(t, gladed="yes")
        if not all(inside(p) for p in pts):
            continue
        if nd[0] == nd[-1] and len(nd) >= 4:
            # A closed way is the outline of an area (a glade, a bowl), not a line to ski along.
            # Drawn as a line it would go round the edge and back up to where it started.
            if not name:
                continue
            pts = centreline(pts[:-1], elev)
            nd = [f"c{wid}_{k}" for k in range(len(pts))]
            for i, p in zip(nd, pts):
                nodes[i] = (p[0] + x0, p[1] + y0)
            loops.append(name)
            loop_ids.add(wid)
        if elev(*pts[-1]) > elev(*pts[0]) + 3:
            pts.reverse()
            nd = nd[::-1]
        line = LineString(pts)
        trails.append({
            "id": len(trails), "osm": int(wid), "name": name, "d": diff,
            "glade": t.get("gladed") == "yes", "groom": t.get("piste:grooming"),
            "slow": name in SLOW_ZONE_TRAILS, "bridge": t.get("bridge") == "yes",
            "len": round(line.length), "top": round(elev(*pts[0])), "bot": round(elev(*pts[-1])),
            "pts": flat(densify(pts)),
            "_line": line, "_loop": wid in loop_ids,
        })
        if t.get("_traced"):
            trails[-1]["traced"] = True   # not in OpenStreetMap: drawn by hand from the trail map
        if t.get("_piece"):
            trails[-1]["_piece"] = True
        trail_ways.append(nd)
    trails, trail_ways = drop_duplicates(trails, trail_ways, elev, on_list, cfg.get("separate_runs", []),
                                         cfg.get("shared_runs", []))

    # "lift_meeting" moves the place where two lifts of one line meet, when a resort has moved the middle station and
    # OpenStreetMap still draws the old one (Kronplatz, #728): {lower lift: {"upper": way id, "at": [lon, lat]}}.
    # Both keep their line; only the point where one ends and the other begins moves along it.
    for wid, m in cfg.get("lift_meeting", {}).items():
        up = str(m["upper"])
        at_ = {w[0]: i for i, w in enumerate(lifts) if w[0] in (wid, up)}
        gone = [i for i in (wid, up) if i not in at_]
        if gone:
            raise SystemExit(f"lift_meeting names lifts not on the map: {', '.join(gone)}")
        (_, a, ta), (_, b, tb) = lifts[at_[wid]], lifts[at_[up]]
        xy = lambda i: nodes[i][:2]
        a, b, gap = min(((p, q, math.dist(xy(p[-1]), xy(q[0]))) for p in (a, a[::-1]) for q in (b, b[::-1])), key=lambda o: o[2])
        name = " and ".join(t_.get("name") or i for t_, i in ((ta, wid), (tb, up)))
        if wid == up or gap > 30:
            raise SystemExit(f"lift_meeting {name}: the two lifts do not meet end to end")
        if elev(*loc(a[0])) >= elev(*loc(b[-1])):
            raise SystemExit(f"lift_meeting {name}: the lift named first is above the other")
        both = a + b[b[0] == a[-1]:]
        line, old = LineString([xy(i) for i in both]), LineString([xy(i) for i in a]).length
        q = Point(tf.transform(*m["at"]))
        d = line.project(q)
        if line.distance(q) > 60 or d < 100 or line.length - d < 100:
            raise SystemExit(f"lift_meeting {name}: the point is {line.distance(q):.0f} m from the line, {d:.0f} m along it: "
                             "put it on the line, away from the outer stations")
        mid, s, cut_at = f"m{wid}", 0.0, len(both)
        nodes[mid] = line.interpolate(d).coords[0]
        for i in range(1, len(both)):
            s += math.dist(xy(both[i - 1]), xy(both[i]))
            if s >= d:
                cut_at = i
                break
        lifts[at_[wid]] = (wid, both[:cut_at] + [mid], ta)
        lifts[at_[up]] = (up, [mid] + both[cut_at:], tb)
        print(f"lift meeting: {name} now meet {d:.0f} m along, not {old:.0f} m")

    # ---- lifts
    lift_out = []
    lift_ways = []
    timed = []
    for wid, nd, t in lifts:
        pts = [loc(i) for i in nd]
        if elev(*pts[-1]) < elev(*pts[0]):
            pts.reverse()
            nd = nd[::-1]
        line = LineString(pts)
        kind = LIFT_KINDS[t["aerialway"]]
        name = t.get("name") or {"carpet": "Magic carpet", "surface": "Surface lift"}.get(kind, "Lift")
        # stretches of a railway that run underground, as [from, to] distances along the line
        tunnel, acc = [], 0.0
        for a_, b_ in zip(nd, nd[1:]):
            d = math.dist(loc(a_), loc(b_))
            if frozenset((a_, b_)) in t.get("_tunnels", ()):
                if tunnel and abs(tunnel[-1][1] - acc) < 0.3:
                    tunnel[-1][1] = round(acc + d, 1)
                else:
                    tunnel.append([round(acc, 1), round(acc + d, 1)])
            acc += d
        seats = lift_seats(kind, t.get("aerialway:occupancy"))
        towers = [flat([loc(i)])  for i in nd[1:-1] if node_tags.get(i, {}).get("aerialway") == "pylon"]
        lift_out.append({
            "id": len(lift_out), "osm": int(wid) if str(wid).isdigit() else 0, "name": name, "kind": kind,
            "seats": seats, "len": round(line.length),
            "dur": 0, "bot": round(elev(*pts[0])), "top": round(elev(*pts[-1])),
            # can be ridden in either direction (a lift linking two base areas): tagged in OSM, or listed in the resort config
            # "oneway=no" with "oneway:conditional=yes @ winter" is one-way in winter (Kappl's Alblittbahn), #662
            # and never when the resort says it carries nobody down (one_way_lifts)
            "both": ((t.get("oneway") == "no" and not winter_oneway(t)) or in_config(cfg, "two_way_lifts", wid, name))
                    and not in_config(cfg, "one_way_lifts", wid, name),
            "pts": flat(pts), "towers": [p for tw in towers for p in tw],
            **({"style": SURFACE_STYLE[t["aerialway"]]} if t["aerialway"] in SURFACE_STYLE else {}),
            **({"tunnel": tunnel} if tunnel else {}),
            "_line": line,
        })
        lift_ways.append(nd)
        timed.append({"name": name, "kind": kind, "len": line.length, "ends": (pts[0], pts[-1]), "seats": seats,
                      "style": SURFACE_STYLE.get(t["aerialway"]), "tag": t.get("aerialway:duration"),
                      "ours": "aerialway:duration" in cfg.get("way_tags", {}).get(str(wid), {}),
                      "detach": {"yes": True, "no": False}.get(t.get("aerialway:detachable"))})
    for w in ride_times(timed):
        print("  WARNING", w)
    for L, x in zip(lift_out, timed):
        L["dur"] = round(x["dur"])

    # ---- buildings
    from shapely.ops import unary_union
    ski_zone = unary_union([T["_line"] for T in trails] + [L["_line"] for L in lift_out]).buffer(cfg.get("building_range", 350)) if cfg.get("building_range", 350) else None
    buildings, building_tags = [], []
    for wid, nd, t in ways:
        if "building" not in t or nd[0] != nd[-1] or len(nd) < 4:
            continue
        pts = [loc(i) for i in nd[:-1]]
        if not all(inside(p, 30) for p in pts):
            continue
        poly = Polygon(pts)
        if ski_zone is not None and not ski_zone.intersects(poly):
            continue
        if not poly.is_valid or poly.area < 12:
            continue
        if poly.exterior.is_ccw is False:
            pts.reverse()
        levels = t.get("building:levels")
        bt = t.get("building")
        nums = re.findall(r"\d+(?:\.\d+)?", levels or "")
        if nums:
            ht = max(float(n) for n in nums) * 3.3
        elif bt == "hotel" or t.get("tourism") == "hotel":
            ht = 15
        elif bt == "apartments":
            ht = 9
        elif poly.area > 1500:
            ht = 11
        elif poly.area < 60:
            ht = 3.5
        else:
            ht = 6.5
        buildings.append({"name": t.get("name"), "h": ht, "pts": flat(pts), "roof": bt == "roof",
                          "kind": "hotel" if t.get("tourism") == "hotel" or bt in ("hotel", "apartments") else "bldg"})
        building_tags.append(t)

    # ---- POIs
    pois = []
    poi_zone = unary_union([T["_line"] for T in trails] + [L["_line"] for L in lift_out]).buffer(cfg["poi_range"]) if cfg.get("poi_range") else None

    lift_names = {L["name"] for L in lift_out if L.get("name")}

    def add_poi(name, kind, p):
        # "poi_names" {OpenStreetMap name: the resort's spelling} for places OpenStreetMap misspells
        name = cfg.get("poi_names", {}).get(name, name)
        # "poi_kinds" {name on our map: kind} where OpenStreetMap has only a named building ("food" for a restaurant)
        kind = cfg.get("poi_kinds", {}).get(name, kind)
        if name in cfg.get("skip_pois", []) and kind != "peak":
            return   # generic resort markers that duplicate the lodge/summit labels
        if poi_zone is not None and kind not in ("lift", "lifttop", "peak") and not poi_zone.contains(Point(p[0], p[1])):
            return   # big resort towns: keep only the places beside the skiing
        if name and inside(p, 20):
            pois.append({"id": len(pois), "name": name, "kind": kind, "x": round(p[0], 1), "y": round(p[1], 1)})

    def poi_kind(t):
        if t.get("amenity") in ("restaurant", "fast_food", "cafe", "bar", "pub"):
            return "food"
        if t.get("tourism") == "hotel" or t.get("building") == "hotel":
            return "lodge"
        if t.get("natural") == "peak":
            return "peak"
        if t.get("amenity") == "parking":
            return "parking"
        if t.get("tourism") == "information" and cfg.get("info_places") == "offices" \
                and t.get("information") not in ("office", "visitor_centre"):
            return None   # walking guideposts, boards and maps: not places on a ski map
        if t.get("shop") or t.get("leisure") or t.get("amenity") in ("cinema", "childcare") or t.get("tourism") == "information":
            return "service"
        if t.get("amenity") == "shelter":
            return "shelter"
        return None

    no_place = defaultdict(list)

    def left_out(t, kind):
        """A house number, a transformer station or a vet (tools/not_places.py), unless the config names it or gives its kind."""
        why = None if t["name"] in {**cfg.get("poi_names", {}), **cfg.get("poi_kinds", {})} else not_places.not_a_place(t["name"], kind, t)
        if why:
            no_place[why].append(t["name"])
        return why

    seen = set()
    for wid, nd, t in ways:
        if "building" in t and t.get("name"):
            if t["name"] in lift_names and not poi_kind(t):
                continue   # a lift's station building: its "(base)" and "(top)" places already name it
            if cfg.get("building_places") == "tagged" and not poi_kind(t) and "Lodge" not in t["name"]:
                continue   # car-free villages where every chalet carries a name: only buildings tagged as a place
            k = "lodge" if "Lodge" in t["name"] else (poi_kind(t) or "service")
            if left_out(t, k):
                continue
            c = Polygon([loc(i) for i in nd]).centroid
            add_poi(t["name"], k, (c.x, c.y))
            seen.add(t["name"])
    for i, t in node_tags.items():
        k = poi_kind(t)
        if k and t.get("name") and t["name"] not in seen and t.get("aerialway") != "station" and not left_out(t, k):
            add_poi(t["name"], k, loc(i))
    if no_place:
        print("not places for a skier:", "; ".join(f"{len(n)} {why} ({', '.join(n[:5])})" for why, n in no_place.items()))
    # A drag lift whose skiers let go before the end wheel (config "lift_unloading" with "end": true): its ride and its
    # "(top)" place end there, where the runs start. The drawn line, its length and its height stay the whole lift's.
    let_go = {}
    for L in lift_out:
        b = {str(k): v for k, v in cfg.get("lift_unloading", {}).items()}.get(str(L["osm"]), {})
        if b.get("end"):
            e_, n_ = tf.transform(*b["at"])
            let_go[L["id"]] = ride_end(L, L["_line"], Point(e_ - x0, n_ - y0), b, trails, elev,
                                       str(L["osm"]) in map(str, cfg.get("lift_boarding", {})))
    for L in lift_out:
        p = L["pts"]
        add_poi(f"{L['name']} (base)", "lift", (p[0], p[1]))
        add_poi(f"{L['name']} (top)", "lifttop", let_go[L["id"]].coords[-1][:2] if L["id"] in let_go else (p[-2], p[-1]))

    # ---- building looks (tools/building_style.py): from tags, name, size and place
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import building_style
    poi_points = [(*loc(i), t) for i, t in node_tags.items() if any(k in t for k in building_style.POI_KEYS) or "name" in t]
    print("building styles", building_style.add_styles(buildings, building_tags, lift_out, pois, poi_points))

    # ---- routing graph
    G = GraphBuilder(elev)
    gw = []   # graph ways: dict(kind, ref, line, osm_nodes, bridge)
    for T, nd in zip(trails, trail_ways):
        # the middle of an outlined area stops short of the runs its edge touched: let it join from further away
        gw.append({"k": "p", "ref": T["id"], "line": T["_line"], "nd": nd, "bridge": T["bridge"], "reach": 220 if T["_loop"] else 38, "loop": T["_loop"]})
    for L, nd in zip(lift_out, lift_ways):
        gw.append({"k": "l", "ref": L["id"], "line": L["_line"], "nd": nd, "bridge": True, "bi": L["both"]})
        if L["id"] in let_go:
            part = let_go[L["id"]]
            gw[-1].update(line=part, nd=[nd[0]], f=round(min(1, part.length / L["_line"].length), 4), let_go=True)
    bases = [Point(L["pts"][0], L["pts"][1]) for L in lift_out]
    walk_ways = []
    for wid, nd, t in ways:
        if "piste:type" in t and t["piste:type"] != "connection":
            continue
        if str(wid) in {str(k) for k in cfg.get("drop_ways", {})}:   # a road or path checked by hand and left out
            continue
        hw = t.get("highway")
        if not (hw in WALK_HIGHWAYS or t.get("piste:type") == "connection"):
            continue
        if hw == "path" and ("mtb:scale:imba" in t or "mtb:scale" in t):
            continue
        pts = [loc(i) for i in nd]
        line = LineString(pts)
        if not all(inside(p, 20) for p in pts) or min(line.distance(b_) for b_ in bases) > 420:
            continue
        walk_ways.append({"k": "w", "ref": -1, "line": line, "nd": nd, "bridge": False})
    gw += walk_ways
    for w in gw:
        w["cuts"] = []

    def cut(w, pt):
        """Register a graph node on way w at the point of the way nearest to pt."""
        d = w["line"].project(Point(pt))
        p = w["line"].interpolate(d)
        nid = G.node((p.x, p.y))
        w["cuts"].append((d, nid))
        return nid

    for w in gw:
        c = list(w["line"].coords)
        cut(w, c[0])
        cut(w, c[-1])
    # shared OSM nodes
    use = defaultdict(set)
    for wi, w in enumerate(gw):
        for i in (w["nd"] if w["k"] != "l" else (w["nd"][0], w["nd"][-1])):
            use[i].add(wi)
    for i, ws in use.items():
        if len(ws) > 1:
            for wi in ws:
                cut(gw[wi], loc(i))
    # geometric crossings between trails
    ps = [w for w in gw if w["k"] == "p" and not w["bridge"]]
    for a in range(len(ps)):
        for b_ in range(a + 1, len(ps)):
            if ps[a]["line"].distance(ps[b_]["line"]) > 0:
                continue
            x = ps[a]["line"].intersection(ps[b_]["line"])
            for g in getattr(x, "geoms", [x]):
                if g.geom_type == "Point":
                    cut(ps[a], (g.x, g.y))
                    cut(ps[b_], (g.x, g.y))
    links = []   # (a, b, kind, bidirectional)
    # trail endpoints that end beside another trail without touching it
    for w in ps:
        c = list(w["line"].coords)
        for end, pt in ((0, c[0]), (1, c[-1])):
            nid = G.node(pt)
            cand = [(o["line"].distance(Point(pt)), i, o) for i, o in enumerate(ps) if o is not w]
            cand = [(d, i, o) for d, i, o in cand if d <= w["reach"]]
            if w["reach"] > 38 and cand:
                # a glade or bowl drawn down the middle of its outline: its ends reach further (220 m), but only
                # to the nearest run it can be skied from (top) or skied out onto (bottom), plus anything within
                # 38 m. Joining every run within 220 m made joins straight through the woods (Ragged, 2026-11).
                if any(d < 0.5 for d, _, _ in cand):
                    cand = [c for c in cand if c[0] <= 38]
                else:
                    zp = elev(*pt)

                    def fits(o):
                        # skied onto without climbing, and (at the bottom) onto a run that goes on from there,
                        # not the last few metres of a run that itself ends beside the glade
                        s = o["line"].project(Point(pt))
                        q = o["line"].interpolate(s)
                        if end == 0:
                            return elev(q.x, q.y) >= zp - 3
                        return elev(q.x, q.y) <= zp + 3 and s < o["line"].length - 25
                    close = [c for c in cand if c[0] <= 38]
                    ok = [c for c in cand if fits(c[2])]
                    if ok and not any(fits(c[2]) for c in close):
                        cand = close + [min(ok, key=lambda c: c[0])]
                    else:
                        cand = close
            for d, _, o in cand:
                # an end lying on another run without sharing an OpenStreetMap node is cut into it here (it used
                # to be skipped as if already joined: Sugarbush's F.I.S. and Lower Exterminator led nowhere)
                oid = cut(o, pt)
                if oid != nid:
                    links.append((oid, nid, "x", False) if end == 0 else (nid, oid, "x", False))
    # A run end that touches nothing: a bowl or glade drawn down the middle of its outline often starts
    # inside the area, away from the ridge it is entered from, and mapped runs often stop short. Join each
    # such end to the nearest run or lift end within 450 m (a bowl) or 250 m (a mapped line): skied across
    # if that point is level or above, walked if not. Every join is printed for review.
    auto = []
    lifts_l = [w for w in gw if w["k"] == "l"]
    for w in ps:
        c = list(w["line"].coords)
        for end, pt in ((0, c[0]), (1, c[-1])):
            near = [o for o in ps if o is not w and o["line"].distance(Point(pt)) <= w["reach"]]
            near += [L for L in lifts_l if math.dist(L["line"].coords[-1 if end == 0 else 0][:2], pt) <= 110]
            if near:
                continue
            opts = [(o["line"].distance(Point(pt)), "t", o) for o in ps if o is not w]
            opts += [(math.dist(L["line"].coords[-1 if end == 0 else 0][:2], pt), "l", L) for L in lifts_l]
            d, kind, o = min(opts, key=lambda v: v[0])
            if d > (450 if w.get("loop") else 250):
                continue
            nid = G.node(pt)
            if kind == "l":
                q = o["line"].coords[-1 if end == 0 else 0][:2]
                oid = G.node(q)
            else:
                oid = cut(o, pt)
                q = G.pts[oid]
            za, zb = elev(*q), elev(*pt)
            if end == 0:
                ski = za >= zb - 15
                links.append((oid, nid, "x", False) if ski else (oid, nid, "w", True))
            else:
                ski = za <= zb + 15
                links.append((nid, oid, "x", False) if ski else (nid, oid, "w", True))
            auto.append(f"{trails[w['ref']]['name']} {'top' if end == 0 else 'bottom'} "
                        f"{'ski' if ski else 'walk'} {d:.0f} m")
    if auto:
        print("loose run ends joined automatically:", "; ".join(auto))
    # lifts: unload at top onto nearby trails, reach the bottom from nearby trails
    ls = [w for w in gw if w["k"] == "l"]
    ww = [w for w in gw if w["k"] == "w"]
    for w in ls:
        c = list(w["line"].coords)
        bot, top = G.node(c[0]), G.node(c[-1])
        for o in ps:
            if o["line"].distance(Point(c[-1])) < (LET_GO if w.get("let_go") else 110):
                links.append((top, cut(o, c[-1]), "x", bool(w.get("bi"))))
            if o["line"].distance(Point(c[0])) < 110:
                links.append((cut(o, c[0]), bot, "x", bool(w.get("bi"))))
        for o in ls:
            oc = list(o["line"].coords)
            if o is not w and math.dist(oc[0], c[0]) < cfg.get("base_link", 220):
                links.append((bot, G.node(oc[0]), "w", True))
            if o is not w and math.dist(oc[0], c[-1]) < 120:     # top of one lift beside base of another
                links.append((top, G.node(oc[0]), "w", True))

    # Boarding partway along a lift (config "lift_boarding", #628): some lifts load skiers at a point along their line,
    # not only at the bottom station (Alpauris at Alpe d'Huez, at its low point in the Sarenne gorge). The lift keeps
    # its one edge from bottom to top; a second, one-way edge of the same lift runs from the boarding point to the top,
    # with "f" its share of the ride (directions scale the ride time by it), and runs ending within "reach" metres of
    # the point (default 110, like a bottom station) join it there.
    boarding = {str(k): v for k, v in cfg.get("lift_boarding", {}).items()}
    for w in list(ls):
        b = boarding.pop(str(lift_out[w["ref"]]["osm"]), None)
        if b is None:
            continue
        line = w["line"]
        e_, n_ = tf.transform(*b["at"])
        q = Point(e_ - x0, n_ - y0)
        d = line.project(q)
        if line.distance(q) > 60 or d < 20 or line.length - d < 20:
            raise SystemExit(f"lift_boarding {lift_out[w['ref']]['name']}: the point is {line.distance(q):.0f} m from the "
                             f"lift line, {d:.0f} m along it: put it on the line, away from the stations")
        part = substring(line, d, line.length)
        mid = G.node(part.coords[0][:2])
        if elev(*part.coords[0][:2]) >= elev(*part.coords[-1][:2]):
            raise SystemExit(f"lift_boarding {lift_out[w['ref']]['name']}: the boarding point is not below the top")
        sub = {"k": "l", "ref": w["ref"], "line": part, "nd": [], "bridge": True, "bi": False,
               "f": round(1 - d / line.length, 4), "cuts": [(0.0, mid), (part.length, G.node(line.coords[-1][:2]))]}
        gw.append(sub)
        joined = []
        for o in ps:
            if o["line"].distance(Point(part.coords[0][:2])) < b.get("reach", 110):
                links.append((cut(o, part.coords[0][:2]), mid, "x", False))
                joined.append(trails[o["ref"]]["name"] or f"run {o['ref']}")
        print(f"lift boarding: {lift_out[w['ref']]['name']} {d:.0f} m along, joined from {', '.join(joined) or 'nothing'}")
    if boarding:
        raise SystemExit(f"lift_boarding names lifts not on the map: {', '.join(boarding)}")

    # Getting off partway along a lift (config "lift_unloading", #658): a middle station, or a ridge where a chair lets
    # skiers off. The counterpart of lift_boarding: a second, one-way edge of the same lift runs from the bottom station
    # to that point ("f" its share of the ride, "off" for the step text), and runs within "reach" metres of the point
    # (default 110, like a lift top) can be skied from it. "both": true also lets skiers coming from the top station off
    # there (a gondola over a ridge, higher in the middle than at either end).
    unloading = {str(k): v for k, v in cfg.get("lift_unloading", {}).items()}
    for w in ls:
        b = unloading.pop(str(lift_out[w["ref"]]["osm"]), None)
        if b is None or w.get("let_go"):
            continue
        line, name = w["line"], lift_out[w["ref"]]["name"]
        e_, n_ = tf.transform(*b["at"])
        q = Point(e_ - x0, n_ - y0)
        d = line.project(q)
        if line.distance(q) > 60 or d < 20 or line.length - d < 20:
            raise SystemExit(f"lift_unloading {name}: the point is {line.distance(q):.0f} m from the lift line, {d:.0f} m "
                             "along it: put it on the line, away from the stations")
        if b.get("both") and not w.get("bi"):
            raise SystemExit(f"lift_unloading {name}: \"both\" on a lift that carries skiers one way only")
        spot = line.interpolate(d)
        at = (spot.x, spot.y)
        mid = G.node(at)
        rides = [(substring(line, 0, d), "bottom")]
        if b.get("both"):
            rides.append((substring(line, line.length, d), "top"))
        for part, start in rides:
            if elev(*part.coords[0][:2]) >= elev(*at):
                raise SystemExit(f"lift_unloading {name}: the point is not above the {start} station")
            gw.append({"k": "l", "ref": w["ref"], "line": part, "nd": [], "bridge": True, "bi": False, "off": True,
                       "f": round(part.length / line.length, 4),
                       "cuts": [(0.0, G.node(part.coords[0][:2])), (part.length, mid)]})
        joined = []
        for o in ps:
            if o["line"].distance(Point(at)) < b.get("reach", 110):
                links.append((mid, cut(o, at), "x", False))
                joined.append(trails[o["ref"]]["name"] or f"run {o['ref']}")
        print(f"lift unloading: {name} {d:.0f} m along, joined to {', '.join(joined) or 'nothing'}")
    if unloading:
        raise SystemExit(f"lift_unloading names lifts not on the map: {', '.join(unloading)}")

    # Rule-based joins for lift ends nothing reached above (issue #45, phase 4; replaces a hand-written `links`
    # line): a lift top with no run within 110 m skis onto the nearest run below it within 150 m, else walks to
    # the nearest run within 100 m; a lift bottom no run reaches is skied into from the nearest run above it
    # within 150 m, else walked to within 100 m. Anything still unjoined is left for the card (isolated_lifts).
    # Only for automatic configs ("auto": true) for now: the 60 hand-checked maps had these ends reviewed by hand.
    rule_joins = []
    for w in (ls if cfg.get("auto") else []):
        c = list(w["line"].coords)
        nm = lift_out[w["ref"]]["name"] or f"lift {w['ref']}"
        for end, pt in (("top", c[-1]), ("bottom", c[0])):
            if any(o["line"].distance(Point(pt)) < 110 for o in ps):
                continue
            zp = elev(*pt)
            best = None
            for o in ps:
                d = o["line"].distance(Point(pt))
                if d > 150:
                    continue
                q = o["line"].interpolate(o["line"].project(Point(pt)))
                dz = elev(q.x, q.y) - zp
                if (end == "top" and dz <= 3) or (end == "bottom" and dz >= -3):
                    if best is None or d < best[0]:
                        best = (d, o, "ski")
            if best is None:
                o = min(ps, key=lambda o: o["line"].distance(Point(pt)), default=None)
                if o is not None and o["line"].distance(Point(pt)) <= 100:
                    best = (o["line"].distance(Point(pt)), o, "walk")
            if best is None:
                continue
            d, o, how = best
            n_end = G.node(pt)
            if how == "ski":
                links.append((n_end, cut(o, pt), "x", False) if end == "top" else (cut(o, pt), n_end, "x", False))
            else:
                links.append((n_end, cut(o, pt), "w", True))
            rule_joins.append(f"{nm} ({end}) {how} {d:.0f} m")
    if rule_joins:
        print("lift ends joined by rule:", "; ".join(rule_joins))

    def snap_walk(pt, nid, maxd=90):
        best = min(ww, key=lambda o: o["line"].distance(Point(pt)), default=None)
        if best is not None and best["line"].distance(Point(pt)) < maxd:
            links.append((nid, cut(best, pt), "w", True))
            return True
        return False

    for w in ls:
        c = list(w["line"].coords)
        snap_walk(c[0], G.node(c[0]))
    for w in ps:   # trail run-outs near the villages join the walking network
        c = list(w["line"].coords)
        snap_walk(c[-1], G.node(c[-1]), 60)

    # edges from ways
    edges = []
    for w in gw:
        cuts = sorted(set((round(d, 2), n) for d, n in w["cuts"]))
        for (d1, n1), (d2, n2) in zip(cuts, cuts[1:]):
            if n1 == n2 or d2 - d1 < 0.05:
                continue
            seg = substring(w["line"], d1, d2)
            pts = list(seg.coords)
            if w["k"] != "l":
                pts = densify(pts, 12.0)
            edges.append({"a": n1, "b": n2, "k": w["k"], "r": w["ref"], "len": round(d2 - d1, 1),
                          "bi": w["k"] == "w" or bool(w.get("bi")), "pts": flat(pts)})
            if w.get("f"):
                edges[-1]["f"] = w["f"]   # boarding or getting off partway: its share of the ride
            if w.get("off"):
                edges[-1]["off"] = True   # it ends where skiers get off partway
    # POIs join the network through a short walk
    all_lines = [(w, w["line"]) for w in gw if w["k"] != "l"]
    bar = barriers.Barriers(ways, {i: (e - x0, n - y0) for i, (e, n) in nodes.items()},
                            [({t.get("k"): t.get("v") for t in rel.findall("tag")},
                              [m.get("ref") for m in rel.findall("member") if m.get("type") == "way"]) for rel in root.findall("relation")],
                            lambda: land_cover_water(proj, W, H))
    moved, alone, joined = [], [], None

    def lead_on():
        """The lines joined to a lift one way or another, without the joins that lie over water."""
        near = defaultdict(set)
        for w in gw:
            ns = [n for _, n in w["cuts"]]
            for a, b_ in zip(ns, ns[1:]):
                near[a].add(b_)
                near[b_].add(a)
        for a, b_, *_ in links:
            if not bar.between(G.pts[a], G.pts[b_]):
                near[a].add(b_)
                near[b_].add(a)
        seen = {n for w in ls for _, n in w["cuts"]}
        todo = list(seen)
        while todo:
            new = near[todo.pop()] - seen
            seen |= new
            todo += new
        return [any(n in seen for _, n in w["cuts"]) for w, _ in all_lines]

    # lift ends first: they are the lift's own graph nodes, and a marker mapped on the same
    # spot must not take that node from them
    for P in pois:
        if P["kind"] in ("lift", "lifttop"):
            P["n"] = G.node((P["x"], P["y"]))
    for P in pois:
        pt = (P["x"], P["y"])
        if P["kind"] in ("lift", "lifttop"):
            continue
        near = sorted(((line.distance(Point(pt)), i) for i, (_, line) in enumerate(all_lines)))
        near = [i for d, i in near if d <= 160]
        if not near:
            P["n"] = -1
            continue
        pn = G.node(pt, merge=False)
        P["n"] = pn
        # The nearest line, unless it is on the other bank: then the nearest one on this bank that leads to a lift. With none
        # the place keeps a point nothing leads to, and directions say there is no way: without a point the app starts from
        # its position and walks straight through the river.
        for i in near:
            line = all_lines[i][1]
            if i != near[0]:
                joined = joined or lead_on()
                if not joined[i]:
                    continue
            if not bar.between(pt, line.interpolate(line.project(Point(pt))).coords[0]):
                links.append((pn, cut(all_lines[i][0], pt), "w", True))
                if i != near[0]:
                    moved.append(P["name"])
                break
        else:
            alone.append(P["name"])
    if moved or alone:
        print(f"places tied to a way on their own bank instead of the nearest: {', '.join(moved) or 'none'}; "
              f"left out, no way without a river, lake, railway or cliff between: {', '.join(alone) or 'none'}")
    # Hand-made joins the map lacks: a walk through a summit tunnel between two stations, or a
    # short traverse from a lift top to a trail. Each is [lift end, lift end | "trail:Name"].
    # Automatic one-way ski joins must not climb: directions treat a ski join as free whatever its height, so a
    # join from a run up to a lift base 30 m above it, or from a lift top up to a run starting 60 m higher, let
    # routes "ski" uphill (476 such joins at the northeast mountains in 2026-11). A join that climbs a little
    # becomes a short walk (both ways); one that climbs more is left out (the cut-off pass below, a config link
    # or a "hike" link handles what really is reached on foot). Config links further down are kept as written.
    # Then the whole line is measured (tools/ski_joins.py, #657): one that climbs more than directions ever use on the way,
    # over a rise or through a gully between two ends that look fine, is left out too unless it is the only way between two lifts.
    kept, walked, dropped, climbers = [], 0, 0, []
    for a, b_, k, bi in links:
        if k == "x" and not bi:
            pa, pb = G.pts[a], G.pts[b_]
            d = max(math.dist(pa, pb), 1.0)
            rise = elev(*pb) - elev(*pa)
            if rise > max(3.0, 0.05 * d):
                if rise <= 20 and rise / d <= 0.35:
                    kept.append((a, b_, "w", True))
                    walked += 1
                else:
                    dropped += 1
                continue
        if k == "x" and ski_joins.never_used([*G.pts[a], *G.pts[b_]], bi, elev):
            climbers.append((a, b_, bi))
            continue
        kept.append((a, b_, k, bi))
    links, over = [], []
    for l in kept:
        what = bar.between(G.pts[l[0]], G.pts[l[1]])
        (over if what else links).append((*l, what) if what else l)
    if walked or dropped:
        print(f"uphill ski joins: {walked} made walks, {dropped} left out (they climbed)")
    def run_is(w, ref):
        """A config link names a run by its name, or an unnamed OpenStreetMap piece by its way id ("trail:#123")."""
        T = trails[w["ref"]]
        return T["name"] == ref or (ref.startswith("#") and T.get("osm") is not None and str(T["osm"]) == ref[1:])

    ends = {P["name"]: P for P in pois if P["kind"] in ("lift", "lifttop")}
    via, made_up = {}, len(links)
    for a_name, b_name, *how in cfg.get("links", []):
        if how[:1] == ["hike"]:
            # hike-to terrain: walk from a lift end (or a run's top) to where a run starts, e.g. a bowl
            # reached on foot along a ridge. Directions show it as a walk, in both directions.
            cb = [w for w in gw if w["k"] == "p" and run_is(w, b_name[6:])]
            assert b_name.startswith("trail:") and cb, f"links: no trail named {b_name[6:]!r}"
            if a_name.startswith("trail:"):       # from the point of run A nearest to where B starts
                ca = [w for w in gw if w["k"] == "p" and run_is(w, a_name[6:])]
                assert ca, f"links: no trail named {a_name[6:]!r}"
                fa = lambda w, p: w["line"].distance(p)
            else:
                A = ends[a_name]
                ca, fa = [None], lambda w, p: Point(A["x"], A["y"]).distance(p)
            wb, wa = min(((b, a) for b in cb for a in ca), key=lambda ba: fa(ba[1], Point(ba[0]["line"].coords[0][:2])))
            top = wb["line"].coords[0][:2]
            start = cut(wa, top) if wa else A["n"]
            links.append((start, cut(wb, top), "w", True))
            if len(how) > 1:      # points in between: round a lake
                e_n = [tf.transform(lon, lat) for lon, lat in how[1]]
                via[links[-1][:2]] = [(e - x0, n - y0) for e, n in e_n]
            continue
        if a_name.startswith("trail:") and a_name.endswith(" (bottom)"):
            # a run whose bottom stops short of the run or lift base it flows into: from A's lowest end
            # to the nearest point of B ("trail:B") or to a lift base; skied if B is not above it, else walked
            an = a_name[6:-9]
            low = lambda w: min(w["line"].coords[0][:2], w["line"].coords[-1][:2], key=lambda q: elev(*q))  # ways run either way
            ca = [w for w in gw if w["k"] == "p" and run_is(w, an)]
            assert ca, f"links: no trail named {an!r}"
            if b_name.startswith("trail:"):
                cb = [w for w in gw if w["k"] == "p" and run_is(w, b_name[6:])]
                assert cb, f"links: no trail named {b_name[6:]!r}"
                # every piece of A that ends near B, unless that end runs on into another piece of A
                dist_b = lambda w: min(b["line"].distance(Point(low(w))) for b in cb)
                near = [w for w in ca if dist_b(w) < 300
                        and not any(o is not w and o["line"].distance(Point(low(w))) < 5 for o in ca)]
                for wa in near or [min(ca, key=dist_b)]:
                    end = low(wa)
                    wb = min(cb, key=lambda b: b["line"].distance(Point(end)))
                    na, nb = cut(wa, end), cut(wb, end)
                    ski = elev(*G.pts[nb]) <= elev(*end) + 3  # skied only if it does not climb (check_connections h)
                    links.append((na, nb, "x", False) if ski else (na, nb, "w", True))
                continue
            else:
                B = ends[b_name]
                wa = min(ca, key=lambda w: math.dist(low(w), (B["x"], B["y"])))
                end = low(wa)
                na, nb, q = cut(wa, end), B["n"], (B["x"], B["y"])
            ski = elev(*q) <= elev(*end) + 3
            links.append((na, nb, "x", False) if ski else (na, nb, "w", True))
            continue
        if a_name.startswith("trail:") and b_name.startswith("trail:"):
            # a run whose top stops short of the run it leaves from: ski from the nearest point of A onto B's top
            cb = [w for w in gw if w["k"] == "p" and run_is(w, b_name[6:])]
            ca = [w for w in gw if w["k"] == "p" and run_is(w, a_name[6:])]
            assert ca and cb, f"links: no trail named {a_name[6:]!r} or {b_name[6:]!r}"
            wb, wa = min(((b, a) for b in cb for a in ca), key=lambda ba: ba[1]["line"].distance(Point(ba[0]["line"].coords[0][:2])))
            top = wb["line"].coords[0][:2]
            links.append((cut(wa, top), cut(wb, top), "x", False))
            continue
        if a_name.startswith("trail:"):      # the end of a run that stops short of a lift base
            B = ends[b_name]
            cands = [w for w in gw if w["k"] == "p" and run_is(w, a_name[6:])]
            assert cands, f"links: no trail named {a_name[6:]!r}"
            w = min(cands, key=lambda o: o["line"].distance(Point(B["x"], B["y"])))
            links.append((cut(w, (B["x"], B["y"])), B["n"], "x", False))
            continue
        A = ends[a_name]
        if b_name.startswith("trail:"):
            cands = [w for w in gw if w["k"] == "p" and run_is(w, b_name[6:])]
            assert cands, f"links: no trail named {b_name[6:]!r}"
            w = min(cands, key=lambda o: o["line"].distance(Point(A["x"], A["y"])))
            links.append((A["n"], cut(w, (A["x"], A["y"])), "x", False))
        else:
            links.append((A["n"], ends[b_name]["n"], "w", True))
    by_hand = {frozenset(l[:2]) for l in links[made_up:]}
    # Walks drawn by hand ("walks": [[[lon, lat], ...]]), such as a road bridge the source does not join: each end goes to the
    # lift end within 25 m of it (two lifts can carry one name, so by place), else to the nearest run or path
    for line in cfg.get("walks", []):
        way, tied = [(e - x0, n - y0) for e, n in (tf.transform(lon, lat) for lon, lat in line)], []
        for p in (way[0], way[-1]):
            P = min((P for P in pois if P["kind"] in ("lift", "lifttop")), key=lambda P: math.dist((P["x"], P["y"]), p), default=None)
            w = min((w for w in gw if w["k"] in "pw"), key=lambda w: w["line"].distance(Point(p)), default=None)
            if P and math.dist((P["x"], P["y"]), p) <= 25:
                tied.append(P["n"])
            else:
                assert w and w["line"].distance(Point(p)) <= 25, f"walks: nothing within 25 m of {line[0]} or {line[-1]}"
                tied.append(cut(w, p))
        links = [l for l in links if {*l[:2]} != {*tied}] + [(*tied, "w", True)]
        by_hand.add(frozenset(tied))
        via[tuple(tied)] = way[1:-1]
    # (re)build edges once more now POI cuts exist
    edges = []
    for w in gw:
        cuts = sorted(set((round(d, 2), n) for d, n in w["cuts"]))
        for (d1, n1), (d2, n2) in zip(cuts, cuts[1:]):
            if n1 == n2 or d2 - d1 < 0.05:
                continue
            pts = list(substring(w["line"], d1, d2).coords)
            if w["k"] != "l":
                pts = densify(pts, 12.0)
            edges.append({"a": n1, "b": n2, "k": w["k"], "r": w["ref"], "len": round(d2 - d1, 1),
                          "bi": w["k"] == "w" or bool(w.get("bi")), "pts": flat(pts)})
            if w.get("f"):
                edges[-1]["f"] = w["f"]   # boarding or getting off partway: its share of the ride
            if w.get("off"):
                edges[-1]["off"] = True   # it ends where skiers get off partway
    seen_l = set()

    def link_text(a, b_):
        return f"{math.dist(G.pts[a], G.pts[b_]):.0f} m at {', '.join(f'{v:.0f}' for v in G.pts[a])}"

    def link_edge(a, b_, k, bi):
        pa, pb = G.pts[a], G.pts[b_]
        return {"a": a, "b": b_, "k": k, "r": -1, "len": round(max(math.dist(pa, pb), 1), 1), "bi": bi, "pts": flat([pa, pb])}

    mapped, made = [e for e in edges if e["k"] == "w"], []   # made: the joins the build makes up itself
    for a, b_, k, bi in links:
        if a == b_ or (a, b_) in seen_l or (bi and (b_, a) in seen_l):
            continue
        seen_l.add((a, b_))
        way = [G.pts[a], *via.get((a, b_), []), G.pts[b_]]
        edges.append(dict(link_edge(a, b_, k, bi), len=round(max(LineString(way).length, 1), 1), pts=flat(way)))
        if frozenset((a, b_)) not in by_hand:
            made.append(edges[-1])
        if what := next(filter(None, (bar.between(p, q) for p, q in zip(way, way[1:]))), None):
            print(f"LOOK: a link of the config leads through a {what}: {link_text(a, b_)}")

    # A join through water, over a railway or a cliff goes along a mapped path when one leads there: over its bridge, round the lake
    cand, by_path = {}, 0
    for a, b_, k, bi, what in over:
        if a != b_ and (a, b_) not in cand and not (bi and (b_, a) in cand):
            e = link_edge(a, b_, k, bi)
            if barriers.by_a_path(e, edges, mapped, G.pts, lambda p: G.node(p, merge=False), bar.between):
                by_path += 1
            else:
                cand[a, b_] = (e, what)
    if by_path:
        print(f"joins led along a mapped path instead of through water, over a railway or a cliff: {by_path}")
    for a, b_, bi in climbers:
        if a != b_ and frozenset((a, b_)) not in by_hand:
            cand.setdefault((a, b_), (link_edge(a, b_, "x", bi), ski_joins.CLIMB))
    before = len(edges)
    join_cut_off(G, edges, trails, elev, bar.between)
    if cfg.get("auto"):
        join_dead_ends(G, edges, trails, elev, bar.between)
    made += [e for e in edges[before:] if e["k"] in "xw" and e["r"] < 0]
    # "drop_links": joins taken out by hand. Last, so that no other join is made up in the place of one taken out
    edges, dropped = ski_joins.settle(edges, made, cand, ski_joins.places(edges, trails, pois), cfg.get("drop_links", []), elev)
    # Joins through water, over a railway or a cliff are left out, and those that climb too much on the way, but not the only way
    # from one lift to another: that one needs a person's look (a bridge the source does not have, or a tunnel), so it stays and is printed.
    back = barriers.only_way(edges, [e for e, _ in cand.values()])
    edges += back
    out_, climb = [(e, w) for e, w in cand.values() if e not in back], ski_joins.CLIMB
    if wet := [w for _, w in out_ if w != climb]:
        print("joins left out: they lead through " + ", ".join(f"{wet.count(w)} x {w}" for w in sorted(set(wet))))
    if steep := [link_text(e["a"], e["b"]) for e, w in out_ if w == climb]:
        print("ski joins left out, they climb too much on the way: " + "; ".join(steep))
    for e in back:
        what = cand[e["a"], e["b"]][1]
        print(f"LOOK: the only way between two lifts {'climbs too much' if what == climb else 'leads through a ' + what}: {link_text(e['a'], e['b'])}")
    for e in barriers.only_way(edges, dropped):
        print(f"LOOK: drop_links: a join taken out was the only way between two lifts: {link_text(e['a'], e['b'])}")
    report(G, edges, trails, lift_out, pois)

    # ---- parks (geometry derived from the trail they sit on)
    # config: [name, trail, lateral offset in m (+ = skier's left), level, note]
    parks = []
    for name, tname, off, level, note in cfg.get("parks", []):
        segs = [T for T in trails if T["name"] == tname]
        assert segs, f"park {name!r}: no trail named {tname!r}"
        for T in segs:
            line = T["_line"]
            if off:
                line = line.parallel_offset(off, "left")
                if line.geom_type != "LineString":
                    line = max(line.geoms, key=lambda g: g.length)
            parks.append({"name": name, "level": level, "note": note, "trail": T["id"],
                          "pts": flat(densify(list(line.coords)))})
    # config: [name, trail A, trail B, note] - a park the trail map shows between two trails (position approximate)
    for name, ta, tb, note in cfg.get("parks_between", []):
        la = [T["_line"] for T in trails if T["name"] == ta]
        lb = [T["_line"] for T in trails if T["name"] == tb]
        assert la and lb, f"park {name!r}: trails {ta!r} / {tb!r} not found"
        a, b_ = max(la, key=lambda l: l.length), max(lb, key=lambda l: l.length)
        mid = [((pa.x + pb.x) / 2, (pa.y + pb.y) / 2) for pa, pb in
               ((a.interpolate(f, normalized=True), b_.interpolate(f, normalized=True)) for f in np.linspace(0.15, 0.75, 8))]
        parks.append({"name": name, "level": "Terrain park", "trail": -1, "approx": True, "note": note,
                      "pts": flat(densify(mid))})
    missing = SLOW_ZONE_TRAILS - {T["name"] for T in trails}
    assert not missing, f"slow-zone trails not found in OSM: {missing}"

    for T in trails + lift_out:
        del T["_line"]
        T.pop("_loop", None)
        T.pop("_piece", None)
    pois = [P for P in pois if P["n"] >= 0]
    for i, P in enumerate(pois):
        P["id"] = i
    # summary: the highest line in the file, shown or not. The app shows the summit of tools/summit.py (build_index.py, #812)
    main = [L for L in lift_out if L["kind"] not in ("carpet", "surface")] or lift_out
    hi = max(main, key=lambda L: L["top"])
    lo = min(main, key=lambda L: L["bot"])
    ll = lambda x, y: [round(v, 5) for v in reversed(inv.transform(x + x0, y + y0))]
    top_el = max(max(T["top"] for T in trails), hi["top"])
    tt = max(trails, key=lambda T: T["top"])     # hike-to terrain can start above the highest lift
    summit_xy = (tt["pts"][0], tt["pts"][1]) if tt["top"] > hi["top"] else (hi["pts"][-2], hi["pts"][-1])
    out = {
        "id": cfg["id"], "name": cfg["name"], "region": cfg["region"], "tz": cfg["tz"],
        "summary": {
            "top": top_el, "base": lo["bot"], "trails": len({T["name"] for T in trails if T["name"]}), "lifts": len(lift_out),
            "summit": ll(*summit_xy), "baseAt": ll(lo["pts"][0], lo["pts"][1]),
        },
        "sources": {
            "terrain": cfg.get("terrain_source", "USGS 3DEP 1 m LiDAR DEM (public domain)"),
            **({"terrainRes": cfg["terrain_res"]} if cfg.get("terrain_res") else {}),
            "map": "© OpenStreetMap contributors (ODbL)",
            **({"zones": cfg["zones_source"]} if cfg.get("zones_source") else {}),
        },
        "grid": {"nx": nx, "ny": ny, "cell": CELL, "zmin": zmin, "zmax": round(float(h.max()), 1)},
        "proj": proj,
        "trails": trails, "areas": areas, "lifts": lift_out, "buildings": buildings, "pois": pois,
        "parks": parks,
        # lifts that stand on their own (a village beginner tow reached by road, not on skis)
        "isolated": [L["id"] for L in lift_out if in_config(cfg, "isolated_lifts", L["osm"], L["name"])],
        "graph": {"nodes": [[round(p[0], 1), round(p[1], 1), round(elev(*p), 1)] for p in G.pts], "edges": edges},
    }
    with open(f"{out_dir}/resort.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    if loops:
        print("outlined areas drawn down the middle:", ", ".join(loops))
    print(f"trails {len(trails)} areas {len(areas)} lifts {len(lift_out)} buildings {len(buildings)} pois {len(pois)} "
          f"parks {len(parks)} nodes {len(G.pts)} edges {len(edges)} slow {sum(T['slow'] for T in trails)}")


def drop_duplicates(trails, ways, elev, on_list=lambda n: None, separate=(), shared=(), tol=15.0, tight=8.0):
    """One run drawn twice, or two runs drawn on the same ground, look like a double line on the map, and the
    copy's loose ends lead nowhere. Going from the longest run down, each run is compared with the runs kept so far:

    1. the same run twice (the same name, or a piece with no name of its own), within `tol` metres: OpenStreetMap
       often maps one run as two ways (one drawn each way, a piste on top of the road it follows, an old and a new
       version). Left out when most of it lies on the kept run (which takes the harder rating and, if it had none,
       the name), cut back to the part that is not when only part of it does.
    2. a run with a different name on the same line (within `tight` metres; `tol` for a hand-drawn run, which is
       approximate): OpenStreetMap drawing one stretch under two names, a short run mapped on top of the one it
       follows, a hand-drawn run that OpenStreetMap now maps under another name. When most of it lies on the kept
       run it is drawn once: if the resort lists it, the kept run is split where the shared stretch starts and ends
       and that stretch carries both names ("also": the label reads "A / B", search finds both, build_zones gives it
       the harder of the two official ratings); a name the resort does not list is dropped. When only part of it
       lies on the kept run it is cut back to its own part, one point into the shared stretch, so it still touches
       the kept run there and the graph joins it where it turns off.
    Pairs in `separate` (config "separate_runs": [[A, B], ...]) are two real runs side by side and never merged.
    Pairs in `shared` (config "shared_runs": [[A, B], ...]) share a stretch that A keeps (the name the trail map
    shows there): B is cut back to where it leaves A (within 20 m), in as many pieces as it has stretches of its own;
    if the resort lists B and 100 m or more of it was on A, that stretch of A carries both names.
    A hand-drawn piece that fills a hole in a run (config "extra_trails" with "piece": true) stays as it was drawn.
    A piece with no name is cut the same way. Every change is printed for review."""
    from shapely.geometry import Point
    sep = {frozenset((_dkey(a), _dkey(b))) for a, b in separate}
    order = sorted(range(len(trails)), key=lambda i: (not trails[i]["name"], -trails[i]["len"]))
    kept, out_ways, dropped, trimmed, merged = [], {}, [], [], []
    # which runs use each OpenStreetMap node: a piece with no name is never left out or cut while a run that starts or
    # ends on one of its end nodes would lose its way on: one that does not reach the covering run, or another piece
    # with no name or a name the resort does not list (a chain of connecting pieces: Pizol's speed track hung on two
    # unnamed pieces beside Chli Täli)
    users = defaultdict(set)
    for j, w in enumerate(ways):
        for n_ in (w or []):
            users[n_].add(j)

    def holds_others(i, nd, near, tl):
        for n_ in ((nd[0], nd[-1]) if nd else ()):
            for j in users[n_] - {i}:
                if (not trails[j]["name"] or on_list(trails[j]["name"]) is None
                        or min(k["_line"].distance(trails[j]["_line"]) for k in near) >= tl):
                    return True
        return False

    def cover(a, near, tl):
        n = max(2, int(a.length // 5))
        return [min(k["_line"].distance(a.interpolate(j / (n - 1), normalized=True)) for k in near) < tl
                for j in range(n)]

    def piece(t, pts, s, e):
        sub = LineString(pts[s:e + 1])
        return dict(t, _line=sub, len=round(sub.length), pts=flat(_densify(pts[s:e + 1])),
                    top=round(elev(*pts[s])), bot=round(elev(*pts[e])))

    def cut_to_own(t, nd, near, tl, multi=False):
        """t cut back to its one stretch that does not lie on `near`: (t, nd), starting and ending at an OpenStreetMap
        node inside the shared part, so it still touches the run there and the graph joins it; None when what is left
        is under 40 m; False when it cannot be cut cleanly (more than one stretch of its own, or no nodes to cut at).
        With multi: [(piece, nd)], t without its shared ends, whatever lies between them (a shared stretch in the
        middle stays, so a piece never falls apart into pieces joined only through another run, which may run the
        other way or be hidden later: Jackson Hole's bowls lost their way out that way, 2026-11-23). A stretch counts
        as shared segment by segment, sampled every 5 m (two shared nodes 200 m apart do not make the 200 m between
        them shared)."""
        pts = list(t["_line"].coords)
        if len(pts) < 2:
            return False

        def seg_on(p, q):
            n = max(1, int(math.dist(p, q) // 5))
            return all(min(k["_line"].distance(Point(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n))
                           for k in near) < tl for i in range(n + 1))
        sc = [seg_on(p, q) for p, q in zip(pts, pts[1:])]
        runs, s = [], None
        for j, c in enumerate(sc + [True]):
            if not c and s is None:
                s = j
            elif c and s is not None:
                runs.append((s, j))      # vertices s .. j: segments s .. j-1 are its own
                s = None
        if not runs:
            return None
        if multi == "all":
            # every stretch of its own of 40 m or more, as separate pieces (config shared_runs only: the kept run A
            # carries skiers across the gaps, both ways being downhill runs side by side)
            if not (nd and len(nd) == len(pts)):
                return False
            if runs == [(0, len(pts) - 1)]:
                return False
            out = [(piece(t, pts, s, e), nd[s:e + 1]) for s, e in runs if LineString(pts[s:e + 1]).length >= 40]
            return out or None
        if not multi and len(runs) != 1:
            return False
        s, e = (runs[0][0], runs[-1][1]) if multi else runs[0]
        if e <= s or LineString(pts[s:e + 1]).length < 40:
            return None
        if not (nd and len(nd) == len(pts)):
            return False
        if s == 0 and e == len(pts) - 1:
            return False
        return [(piece(t, pts, s, e), nd[s:e + 1])] if multi else (piece(t, pts, s, e), nd[s:e + 1])

    def split_shared(k, a, tl):
        """Kept run k split into the stretch lying along line a and the rest (pieces under 40 m stay with the shared
        stretch): [(piece, nd, shared)], or None when k has no nodes to split at."""
        nd = out_ways[id(k)]
        pts = list(k["_line"].coords)
        if not nd or len(nd) != len(pts):
            return None
        on = [j for j, p in enumerate(pts) if a.distance(Point(p)) < tl]
        if not on:
            return None
        i0, i1 = on[0], on[-1]
        if i0 > 0 and LineString(pts[:i0 + 1]).length < 40:
            i0 = 0
        if i1 < len(pts) - 1 and LineString(pts[i1:]).length < 40:
            i1 = len(pts) - 1
        if i1 <= i0:
            return None
        return [(piece(k, pts, s, e), nd[s:e + 1], sh) for s, e, sh in ((0, i0, False), (i0, i1, True), (i1, len(pts) - 1, False))
                if e > s]

    for i in order:
        t, nd = trails[i], ways[i]
        a = t["_line"]
        key = _dkey(t["name"]) if t["name"] else None
        if a.length > 0 and not t.get("_piece"):
            # 1. the same run drawn twice
            # (two spellings the resort lists as two runs, "Le Tunnel" and "Tunnel" at La Plagne, are not the same run)
            near = [k for k in kept if (key is None or (k["name"] and _dkey(k["name"]) == key
                                                         and not (_nkey(k["name"]) != _nkey(t["name"]) and on_list(k["name"]) is not None
                                                                  and on_list(t["name"]) is not None)))
                    and k["_line"].distance(a) < tol]
            if near and key is None and holds_others(i, nd, near, tol):
                near = []
            # a short piece whose two ends are both shared with other runs is the link between them, not a copy:
            # it lies within `tol` of its neighbours only because it touches them (Tremblant's 10-25 m joins
            # between two pieces of Chalumeau, Nansen Bas and Panache were left out, so the run stopped short)
            if (near and nd and len(nd) >= 2 and a.length < 2 * tol + 10
                    and all(users[n_] - {i} for n_ in (nd[0], nd[-1]))
                    and not any(k["_line"].distance(a.interpolate(0.5, normalized=True)) < 3 for k in near)):
                near = []
            if near:
                cov = cover(a, near, tol)
                f = sum(cov) / len(cov)
                if f >= 0.75:
                    for k in near:
                        if k["_line"].distance(a) < tol:
                            k["d"] = max(k["d"], t["d"])
                            # keep the spelling the resort lists ("Les Ours" over OpenStreetMap's "Ours")
                            if not k["name"] or (t["name"] and on_list(t["name"]) is not None and on_list(k["name"]) is None):
                                k["name"] = t["name"]
                            break
                    dropped.append(t["name"] or "unnamed")
                    continue
                if f >= 0.3 and key is None:
                    # a piece with no name partly along runs: cut off its shared ends (each cut end touches the run)
                    r = cut_to_own(t, nd, near, tol, multi=True)
                    if r is None:
                        dropped.append("unnamed")
                        continue
                    if r:
                        for p, pnd in r:
                            kept.append(p)
                            out_ways[id(p)] = pnd
                        trimmed.append("unnamed" + (f" (in {len(r)} pieces)" if len(r) > 1 else ""))
                        continue
                elif f >= 0.3:
                    r = cut_to_own(t, nd, near, tol)
                    if r is None:
                        dropped.append(t["name"] or "unnamed")
                        continue
                    if r:
                        t, nd = r
                        a = t["_line"]
                        trimmed.append(t["name"] or "unnamed")
            # 2. a run with another name on the same line
            # (a hand-drawn run is approximate. Named runs from OpenStreetMap stay at `tight`, even names the resort
            # does not list: side-by-side chutes 10 m apart, like Deer Valley's Daly Chutes, are separate runs)
            tl = tol if t.get("traced") else tight
            other = [k for k in kept if key and k["name"] and _dkey(k["name"]) != key
                     and frozenset((key, _dkey(k["name"]))) not in sep and k["_line"].distance(a) < tl]
            if other:
                cov = cover(a, other, tl)
                f = sum(cov) / len(cov)
                if f >= 0.75:
                    k = max(other, key=lambda o: sum(cover(a, [o], tl)))
                    listed = on_list(t["name"]) is not None
                    if listed and t["name"] not in (k.get("also") or []):
                        parts = split_shared(k, a, tl)
                        if parts:
                            at = kept.index(k)
                            kept[at:at + 1] = [p for p, _, _ in parts]
                            del out_ways[id(k)]
                            for p, pnd, sh in parts:
                                out_ways[id(p)] = pnd
                                if sh:
                                    p["also"] = (k.get("also") or []) + [t["name"]]
                        else:
                            k["also"] = (k.get("also") or []) + [t["name"]]
                    merged.append(f"{t['name']} on {k['name']}" + (" (shared stretch carries both names)" if listed else
                                                                   " (not on the resort's list: left out)"))
                    continue
                if f >= 0.3 and not t.get("traced"):
                    r = cut_to_own(t, nd, other, tl)
                    if r:
                        t, nd = r
                        trimmed.append(f"{t['name']} (on {other[0]['name']})")
        kept.append(t)
        out_ways[id(t)] = nd
    # the resort's own spelling: a kept run whose name the resort does not list, while a copy left out above had the
    # same name in the spelling the resort lists ("Le Tunnel" and "Tunnel", "Ours" and "Les Ours"), takes that spelling
    listed = {}
    for t in trails:
        if t["name"] and on_list(t["name"]) is not None:
            listed.setdefault(_dkey(t["name"]), t["name"])
    for k in kept:
        if k["name"] and on_list(k["name"]) is None and _dkey(k["name"]) and _dkey(k["name"]) in listed:
            k["name"] = listed[_dkey(k["name"])]
    # 3. stretches the config says two runs share: B is cut back to where it leaves A
    for an, bn in shared:
        A_ = [k for k in kept if k["name"] == an]
        B_ = [k for k in kept if k["name"] == bn]
        assert A_ and B_, f"shared_runs: no run named {an!r} or {bn!r}"
        for b_ in B_:
            A_ = [k for k in kept if k["name"] == an]
            if not any(k["_line"].distance(b_["_line"]) < 20 for k in A_):
                continue
            r = cut_to_own(b_, out_ways[id(b_)], A_, 20.0, multi="all")
            if r is False:
                print(f"shared_runs: {bn} not cut (no shared end, or no OpenStreetMap nodes to cut at)")
                continue
            at = kept.index(b_)
            del out_ways[id(b_)]
            kept[at:at + 1] = [p for p, _ in r or []]
            for p, pnd in r or []:
                out_ways[id(p)] = pnd
            own = sum(p["len"] for p, _ in r or [])
            if on_list(bn) is not None and (not r or b_["len"] - own >= 100):   # its name goes on A's stretch too
                k = min(A_, key=lambda k: k["_line"].distance(b_["_line"]))
                parts = split_shared(k, b_["_line"], 20.0)
                if parts:
                    at = kept.index(k)
                    kept[at:at + 1] = [p for p, _, _ in parts]
                    del out_ways[id(k)]
                    for p, pnd, sh in parts:
                        out_ways[id(p)] = pnd
                        if sh:
                            p["also"] = (k.get("also") or []) + [bn]
                else:
                    k["also"] = (k.get("also") or []) + [bn]
            merged.append(f"{bn} cut back to where it leaves {an} (shared_runs)" + ("" if r else ": nothing of its own")
                          + (f", the shared stretch carries both names" if on_list(bn) is not None and (not r or b_["len"] - own >= 100) else ""))
    # pieces split off one run keep its id for ordering; then number them afresh
    kept.sort(key=lambda t: t["id"])
    new_ways = [out_ways[id(t)] for t in kept]
    for j, t in enumerate(kept):
        t["id"] = j
    if dropped or trimmed or merged:
        print(f"duplicate runs left out ({len(dropped)}): {', '.join(sorted(dropped))}")
        print(f"duplicate parts cut off ({len(trimmed)}): {', '.join(sorted(trimmed))}")
        print(f"runs drawn on another run, drawn once ({len(merged)}): {'; '.join(sorted(merged))}")
    return kept, new_ways


def _densify(pts, step=10.0):
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.ceil(math.dist(a, b) / step)))
        for k in range(1, n + 1):
            out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
    return out


def _nkey(name):
    # letters of other scripts stay ("Плато 1" and "Чалин валог 1" at Bansko are not both "1"; see run_names.py)
    return "".join(c for c in (name or "").lower() if c in "abcdefghijklmnopqrstuvwxyz0123456789" or (ord(c) > 0x24F and c.isalnum()))


def flat(pts):
    return [round(v, 1) for p in pts for v in p]


def centreline(ring, elev):
    """The line down the middle of an outlined area, from its highest point to its lowest."""
    z = [elev(*p) for p in ring]
    hi, lo = z.index(max(z)), z.index(min(z))
    n = len(ring)
    one = [ring[(hi + k) % n] for k in range((lo - hi) % n + 1)]
    two = [ring[(hi - k) % n] for k in range((hi - lo) % n + 1)]
    a, b = LineString(one), LineString(two)
    m = max(6, int(max(a.length, b.length) // 25))
    mid = []
    for k in range(m + 1):
        pa, pb = a.interpolate(k / m, normalized=True), b.interpolate(k / m, normalized=True)
        mid.append(((pa.x + pb.x) / 2, (pa.y + pb.y) / 2))
    return mid


LET_GO = 6   # metres from the point where skiers let go of a drag lift to the runs that start there (tools/lift_let_go.mjs)


def ride_end(L, line, q, b, trails, elev, boarded=False):
    """The ridden part of a drag lift: from the bottom to the start of the shown run nearest to q, where skiers let go."""
    d, name = line.project(q), L["name"]
    if L["kind"] != "surface" or L["both"]:
        raise SystemExit(f"lift_unloading {name}: \"end\" is only for a drag lift that carries skiers one way")
    if b.get("both") or "reach" in b:
        raise SystemExit(f"lift_unloading {name}: \"end\" goes without \"both\" and \"reach\"")
    if boarded:
        raise SystemExit(f"lift_unloading {name}: \"end\" on a lift that is also in lift_boarding")
    if line.distance(q) > 10 or not 15 <= line.length - d <= 120 or d < 20:
        raise SystemExit(f"lift_unloading {name}: the point is {line.distance(q):.0f} m from the lift line, {line.length - d:.0f} m "
                         "before its end: it must lie on the line, 15 to 120 m before the end wheel")
    near = min((t["_line"].coords[0][:2] for t in trails if not t.get("hide")), key=lambda p: q.distance(Point(p)), default=None)
    if near is None or q.distance(Point(near)) > LET_GO:
        raise SystemExit(f"lift_unloading {name}: no run starts within {LET_GO} m of the point")
    if elev(*near) <= elev(*line.coords[0][:2]):
        raise SystemExit(f"lift_unloading {name}: the point is not above the bottom station")
    print(f"lift ride ends at the runs: {name}, {line.length - d:.0f} m before its end wheel")
    return LineString([*(p[:2] for p in substring(line, 0, d).coords[:-1]), near])


class GraphBuilder:
    def __init__(self, elev):
        self.pts = []
        self.grid = {}
        self.elev = elev

    def node(self, p, merge=True):
        key = (int(p[0] // 3), int(p[1] // 3))
        if merge:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    for i in self.grid.get((key[0] + dx, key[1] + dy), []):
                        if math.dist(self.pts[i], p) < 2.0:
                            return i
        self.pts.append((float(p[0]), float(p[1])))
        self.grid.setdefault(key, []).append(len(self.pts) - 1)
        return len(self.pts) - 1


def repair_edges(h, depth=3):
    """Mend a broken outermost row or column of the height grid (metres, row 0 = south), in place. The edge line can
    come out averaged partly over empty ground beyond the elevation model, hundreds of metres too low all along one
    side (Vail, Keystone, Loon, Okemo, Sugarloaf, Mammoth and Tignes were built so). Same rule as the app's
    repairEdges (src/seam.js): of the outer `depth` lines, the deepest whose median jump to the next line in is more
    than three times the next jump plus 2 m, and every line outside it, take the slope of the two good lines inside
    them carried outward."""
    fixed = {}
    ny, nx = h.shape
    if nx < depth + 3 or ny < depth + 3:
        return fixed
    views = {"S": h, "N": h[::-1, :], "W": h.T, "E": h.T[::-1, :]}   # each with the side's outer line as row 0
    for name, v in views.items():
        jump = lambda d: float(np.median(np.abs(v[d] - v[d + 1])))
        bad = max([d + 1 for d in range(depth) if jump(d) > 3 * jump(d + 1) + 2], default=0)
        for d in range(bad - 1, -1, -1):
            v[d] = 2 * v[d + 1] - v[d + 2]
        if bad:
            fixed[name] = bad
    return fixed


def coarse_elev(xs, ys, crs, Z=12):
    """Elevation at projected points from the Mapzen/AWS Terrarium tiles (about 30 m)."""
    if os.environ.get("WESKI_OFFLINE"):   # tools/pipeline.py --offline
        raise SystemExit("build_data.py: the terrain has holes and filling them downloads Terrarium tiles: refused with --offline")
    import io
    import urllib.request
    from PIL import Image
    lon, lat = Transformer.from_crs(crs, "EPSG:4326", always_xy=True).transform(xs, ys)
    lon, lat = np.asarray(lon), np.asarray(lat)
    n = 2 ** Z
    px = (lon + 180) / 360 * n * 256
    py = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n * 256
    tx0, tx1, ty0, ty1 = int(px.min() // 256), int((px.max() + 1) // 256), int(py.min() // 256), int((py.max() + 1) // 256)
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            req = urllib.request.Request(f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png", headers={"User-Agent": "weski-build"})
            im = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB"), dtype=np.float64)
            mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = im[:, :, 0] * 256 + im[:, :, 1] + im[:, :, 2] / 256 - 32768
    fx, fy = px - tx0 * 256 - 0.5, py - ty0 * 256 - 0.5
    i, j = np.clip(fx.astype(int), 0, mosaic.shape[1] - 2), np.clip(fy.astype(int), 0, mosaic.shape[0] - 2)
    u, v = fx - i, fy - j
    return mosaic[j, i] * (1 - u) * (1 - v) + mosaic[j, i + 1] * u * (1 - v) + mosaic[j + 1, i] * (1 - u) * v + mosaic[j + 1, i + 1] * u * v


def land_cover_water(proj, W, H):
    """For an extract without any water: whether a straight line lies over open water in the 10 m land cover (tools/water.py)."""
    if os.environ.get("WESKI_OFFLINE"):
        print("LOOK: the extract has no water, and the land cover is not read offline: joins are not checked for water")
        return None
    import water
    w = water.read(proj, 0, 0, W, H)
    return lambda a, b: water.crossed([*a[:2], *b[:2]], proj, w)


def report(G, edges, trails, lifts, pois):
    adj = defaultdict(list)
    for e in edges:
        adj[e["a"]].append(e["b"])
        if e["bi"]:
            adj[e["b"]].append(e["a"])

    def reach(src):
        seen, st = {src}, [src]
        while st:
            for v in adj[st.pop()]:
                if v not in seen:
                    seen.add(v)
                    st.append(v)
        return seen

    lift_edges = [e for e in edges if e["k"] == "l"]
    # start from the lift base that reaches the most of the mountain: the main base area
    # (the lowest lift is often a village beginner tow that stands on its own)
    reaches = {e["a"]: reach(e["a"]) for e in lift_edges}
    tram = max(lift_edges, key=lambda e: (len(reaches[e["a"]]), -G.elev(*G.pts[e["a"]])))
    r = reaches[tram["a"]]
    starts = {}       # each run's highest node: a run counts as reachable only if its top is
    for e in edges:
        if e["k"] == "p" and (e["r"] not in starts or G.elev(*G.pts[e["a"]]) > G.elev(*G.pts[starts[e["r"]]])):
            starts[e["r"]] = e["a"]
    cover = {k for k, n in starts.items() if n in r}
    miss = sorted({T["name"] or f"unnamed#{T['id']}" for T in trails if T["id"] not in cover})
    print(f"from the base of {lifts[tram['r']]['name']}: {len(cover)}/{len(trails)} trail segments reachable; not reachable: {miss}")
    for e in lift_edges:
        if not (e["a"] in r and tram["a"] in reach(e["b"])):
            print(f"  lift {lifts[e['r']]['name']}: base reachable {e['a'] in r}, top leads back to that base {tram['a'] in reach(e['b'])}")
    print("  POIs off-network:", [P["name"] for P in pois if P["n"] < 0],
          "| unreachable:", [P["name"] for P in pois if P["n"] >= 0 and P["n"] not in r])


def join_dead_ends(G, edges, trails, elev, between=lambda a, b: None, ski_max=300.0, walk_max=150.0):
    """Automatic configs only (issue #45, phase 4): a run whose bottom leads to no lift (a dead end) is joined from its
    bottom to the nearest point from which a lift can be reached: skied when that point is no more than 3 m above the
    bottom and within 300 m, else walked (both ways) within 150 m. As for cut-off tops, every join is printed; ends
    further away stay dead ends for the card and the quality gate. The 60 hand-checked maps had these joins chosen
    one by one along the terrain (docs/ADDING_MOUNTAINS.md, "Joins from a run's bottom")."""
    def pairs(e):
        return [(e["pts"][i], e["pts"][i + 1]) for i in range(0, len(e["pts"]), 2)]

    def leads():
        back = {}
        for e in edges:
            back.setdefault(e["b"], []).append(e["a"])
            if e["bi"]:
                back.setdefault(e["a"], []).append(e["b"])
        st = [e["a"] for e in edges if e["k"] == "l"] + [e["b"] for e in edges if e["k"] == "l" and e["bi"]]
        seen = set(st)
        while st:
            for v in back.get(st.pop(), ()):
                if v not in seen:
                    seen.add(v)
                    st.append(v)
        return seen

    def split(i, k):
        e = edges[i]
        P = pairs(e)
        if k == 0:
            return e["a"]
        if k == len(P) - 1:
            return e["b"]
        nid = G.node(P[k], merge=False)
        edges[i] = dict(e, b=nid, pts=flat(P[:k + 1]), len=round(LineString(P[:k + 1]).length, 1))
        edges.append(dict(e, a=nid, pts=flat(P[k:]), len=round(LineString(P[k:]).length, 1)))
        return nid

    tried, done = set(), []
    while True:
        ok = leads()
        ends = {}
        for e in edges:
            if e["k"] == "p" and (e["r"] not in ends or elev(*G.pts[e["b"]]) < elev(*G.pts[ends[e["r"]]])):
                ends[e["r"]] = e["b"]
        dead = [T for T in trails if T["id"] in ends and ends[T["id"]] not in ok and T["id"] not in tried]
        if not dead:
            break
        T = min(dead, key=lambda T: T["bot"])
        tried.add(T["id"])
        bot = ends[T["id"]]
        pt, zb = G.pts[bot], elev(*G.pts[bot])
        best = {"ski": (ski_max + 1, None), "walk": (walk_max + 1, None)}
        for i, e in enumerate(edges):
            if e["k"] == "p" and e["r"] != T["id"] and e["b"] in ok:
                for k, q in enumerate(pairs(e)):
                    d = math.dist(q, pt)
                    if d < best["walk"][0] and not between(q, pt):
                        best["walk"] = (d, (i, k))
                    if d < best["ski"][0] and elev(*q) <= zb + 3 and not between(q, pt):
                        best["ski"] = (d, (i, k))
            elif e["k"] == "l" and e["a"] in ok:
                q = G.pts[e["a"]]
                d = math.dist(q, pt)
                if d < best["walk"][0] and not between(q, pt):
                    best["walk"] = (d, ("n", e["a"]))
                if d < best["ski"][0] and elev(*q) <= zb + 3 and not between(q, pt):
                    best["ski"] = (d, ("n", e["a"]))
        (ds, s), (dw, w) = best["ski"], best["walk"]
        how, d, at = ("ski", ds, s) if s else ("walk", dw, w) if w else (None, 0, None)
        if not how:
            continue
        nid = at[1] if at[0] == "n" else split(*at)
        if nid == bot:
            continue
        q = G.pts[nid]
        edges.append({"a": bot, "b": nid, "k": "x" if how == "ski" else "w", "r": -1, "len": round(max(d, 1), 1),
                      "bi": how == "walk", "pts": flat([pt, q])})
        done.append(f"{T['name'] or 'unnamed#%d' % T['id']} {how} {d:.0f} m")
    if done:
        print("dead-end runs joined to the nearest way to a lift:", "; ".join(done))


def join_cut_off(G, edges, trails, elev, between=lambda a, b: None):
    """Runs no lift reaches (a top that stops short of the ridge or lift it is entered from): join the highest
    such run's top to a point the lifts do reach, skied across from no lower than 3 m below (up to 400 m) or walked
    (up to 250 m), and repeat. Which point: the shortest way directions can use (tools/loose_start.py), else the nearest.
    Every join is printed for review; ends further away are left for the config."""
    def pairs(e):
        return [(e["pts"][i], e["pts"][i + 1]) for i in range(0, len(e["pts"]), 2)]

    def reachable():
        adj = {}
        for e in edges:
            adj.setdefault(e["a"], []).append(e["b"])
            if e["bi"]:
                adj.setdefault(e["b"], []).append(e["a"])
        st = [e["b"] for e in edges if e["k"] == "l"] + [e["a"] for e in edges if e["k"] == "l" and e["bi"]]
        seen = set(st)
        while st:
            for v in adj.get(st.pop(), ()):
                if v not in seen:
                    seen.add(v)
                    st.append(v)
        return seen

    def split(i, k):
        e = edges[i]
        P = pairs(e)
        if k == 0:
            return e["a"]
        if k == len(P) - 1:
            return e["b"]
        nid = G.node(P[k], merge=False)
        la = LineString(P[:k + 1]).length
        lb = LineString(P[k:]).length
        edges[i] = dict(e, b=nid, pts=flat(P[:k + 1]), len=round(la, 1))
        edges.append(dict(e, a=nid, pts=flat(P[k:]), len=round(lb, 1)))
        return nid

    level = {T["id"]: T["d"] for T in trails}
    stations = [G.pts[n] for e in edges if e["k"] == "l" for n in (e["a"], e["b"])]
    tried, done = set(), []
    while True:
        r = reachable()
        # a run counts as reached when its top is: a run whose upper part hangs off a cut-off peak is not
        starts = {}
        for e in edges:
            if e["k"] == "p" and (e["r"] not in starts or elev(*G.pts[e["a"]]) > elev(*G.pts[starts[e["r"]]])):
                starts[e["r"]] = e["a"]
        cut = [T for T in trails if T["id"] in starts and starts[T["id"]] not in r and T["id"] not in tried]
        if not cut:
            break
        T = max(cut, key=lambda T: T["top"])
        tried.add(T["id"])
        top = starts[T["id"]]
        pt = G.pts[top]
        cands = []
        for i, e in enumerate(edges):
            if e["k"] == "p" and (e["a"] in r or (e["bi"] and e["b"] in r)):
                cands += [(q, (i, k), level.get(e["r"], 0) > T["d"]) for k, q in enumerate(pairs(e))]
            elif e["k"] == "l" and e["b"] in r:
                cands.append((G.pts[e["b"]], ("n", e["b"]), False))
        cands = [c for c in cands if math.dist(c[0], pt) > 400 or not between(c[0], pt)]
        how, d, at = loose_start.pick(cands, pt, elev, stations)
        if not how:
            continue
        nid = at[1] if at[0] == "n" else split(*at)
        q = G.pts[nid]
        edges.append({"a": nid, "b": top, "k": "x" if how == "ski" else "w", "r": -1, "len": round(max(d, 1), 1),
                      "bi": how == "walk", "pts": flat([q, pt])})
        done.append(f"{T['name'] or 'unnamed#%d' % T['id']} {how} {d:.0f} m")
    if done:
        print("cut-off runs joined to the nearest reachable point:", "; ".join(done))


if __name__ == "__main__":
    main()
