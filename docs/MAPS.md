# How the maps work

The detail behind SkiWithMe's maps and directions, moved here from the README on 2026-11-22. To build a new mountain,
start with [`ADDING_MOUNTAINS.md`](ADDING_MOUNTAINS.md); every mountain must pass
[`MOUNTAIN_CHECKLIST.md`](MOUNTAIN_CHECKLIST.md).

## What's in the app

| Area | Details |
| --- | --- |
| Start | Spinning globe with a resort picker (search or scroll); picking a resort zooms the globe down to the ground and continues, without a cut or fade, into the 3D map; "Choose a different resort" (More) reverses it, with a save / don't-save choice. |
| Maps | 3D mountain from national LiDAR elevation models (14 m mesh), every mapped trail, every lift animated on a real cable loop held clear of the snow (chairs with bubbles, gondola cabins that slow down in the stations of detachable lifts, shuttling tram cabins, T-bars, platters, carpet belts; towers and stations by lift type), buildings with eaves, windows lit at night and chimneys (see `docs/VISUALS_PLAN.md`), places, plus ~10 km of coarse surrounding terrain. 2D view with the base at the bottom. |
| Overlays | Difficulty colours and symbols, glades dashed, slow zones (green ▽) and terrain parks (orange ⬣) painted onto the snow surface. |
| Groups | Up to 20 people join by 6-character code; a display name is optional. Location sharing is opt-in, can be paused, and shows when each person last updated. |
| Directions | To a friend, a place, a dropped pin or the group meeting point. Uses trails downhill, lifts uphill and walking links, plus short climbs back up a trail and cut-acrosses to a neighbouring trail when that beats a lap (see [Uphill tolerance](#uphill-tolerance)); avoids closures you mark; keeps to your max difficulty where possible and warns when a route must go above it. |
| Voice | Optional spoken turn-by-turn directions, called ahead of each turn according to your speed,. |
| Weather | Summit and base conditions, ski-specific alerts, 12-hour strip and 7-day forecast (US National Weather Service in the USA, MET Norway elsewhere). |
| My tracks | Optional dotted breadcrumb trail on the map along everything you have skied; works with or without stats tracking (location-only tracks are never added to History). |
| Appearance | Dark by default, light mode in More. |
| Stats | Current / average / top speed, runs, distance, vertical. Lift rides counted separately; GPS spikes filtered. |
| On a lift | Always-on lift detection (no stats or directions needed): about five seconds of steady movement up a lift line and you, your friends and replays are drawn seated in a chair (or cabin) on the cable. Directions asked for mid-ride start from the top of that lift. |
| History | Sessions, runs and routes are stored on the phone (IndexedDB) and can be replayed on the map, offline. |

Each resort is one folder under `public/data/<id>/` (map files are stored in Cloudflare R2, not git, all but Jay Peak),
downloaded and cached on the phone the first time it is opened. History, saved tracks, closures and offline status are
kept per resort. Very large resorts use a wider terrain grid (16-23 m instead of 14 m) so they stay as light to draw as
the others. Zermatt covers the whole Zermatt – Cervinia area (Swiss 2 m model plus the Italian 10 m TINITALY model);
its Gornergrat railway and Sunnegga funicular, and the Les Arcs funicular, follow their real track from the map data and
are drawn as railways (bed, rails, sleepers, tunnels, trains).

## Zones

Zones are tinted into the snow and listed in the legend, only where a resort has them: slow zone (yellow), family zone
(blue), beginner / kids' area (light green), terrain park (orange), race course (purple), sledding run (teal), extreme
terrain (red check pattern) and freeride / ungroomed routes (grey check pattern). Tapping the snow names the zone and
says if the run is lit at night.

Parks, kids' areas, sledding runs, race courses, extreme and freeride terrain come from OpenStreetMap piste tags. Slow
and family zones are not in OpenStreetMap: they are only shown where the run names were read off the resort's own trail
map and listed in the resort config (`zones`, `zones_source`). So far that is Jay Peak, Keystone, Park City and
Breckenridge (Peaks 7 and 8).

## Ratings

Ratings follow local convention (`src/rating.js`): green circle / blue square / black diamond in North America; green,
blue, red and black pistes plus yellow freeride routes in Europe and Japan, where lifts are drawn in slate because red is
a piste colour. Each resort has a treeline, above which open ground is drawn as snow and rock instead of forest.

Ratings are checked against each resort's own published list: `python3 tools/official_ratings.py check <id>` compares
the map with `tools/official/<id>.json`, and the zones step applies that file on every build, so the resort's rating
wins over the map data. Where no list has been read yet, the app says the ratings are not
checked; `docs/TRAIL_RATINGS.md` has the rules and the sources used.

## Checking accuracy

`python3 tools/audit.py tools/resorts/<id>.json <osm file> public/data/<id> --list` re-derives a built resort from its
sources and lists what looks wrong: how far the drawn runs and lifts sit from a fresh projection of the map data (0.1 m at
worst on every built resort), runs that climb or lifts that descend on the terrain model, runs with no rating in the map
data (the app says so when you tap them), ratings that disagree with the slope, named runs and lifts the build left out,
overlapping duplicates and dead ends.

What the build leaves out or redraws so the map matches the mountain:

- Lifts and runs the map data marks as abandoned, disused, removed, planned, under construction or closed to the public,
  and lifts that only run in summer. Add an OSM way id to `keep_ways` in the resort config to keep one anyway.
- A run mapped as an outline (many glades are) is drawn as one line down its middle, from its highest point to its
  lowest, instead of a line round its edge. An outline with no name is left out.
- A run with no rating in the map data takes the rating of the same run's other pieces, then of the runs a short
  connector joins, then one from its slope. The app still says the rating is a guess.

The LiDAR tiles are not kept. `python3 tools/dem_from_built.py public/data/<id> <out.tif>` writes a built resort's
terrain back out as a GeoTIFF, so any resort can be rebuilt after a change to the build or its config without
downloading them again (the result is identical as long as the resort's extent does not grow).

Closures are whatever the user (or their group) marks as confirmed closed; there is no live resort feed for the map.
This is not an official product of any resort.

## Uphill tolerance

Trails are one-way downhill for routing, but a route may also go a short way back up a trail, back up a link, or
straight across open ground to a neighbouring trail (`src/routing.js`). Each such move is scored in effort-time: real
seconds times a multiplier.

| | Low | Normal (default) | High |
| --- | --- | --- | --- |
| Flat to 3% uphill (2 m/s) | 1.5× | 1× | 1× |
| 3–8% (1 m/s) | 4× | 2× | 1.5× |
| 8–15% (0.4 m/s) | not offered | 3× | 2× |
| 15–20% (0.3 m/s) | not offered | not offered | 3× |
| Steepest side slope on a cut-across | 20° | 25° | 30° |
| Total climb per route | 10 m | 25 m | 50 m |

Climbing on a black counts 1.5×, on a double black 2× (never at Low); trails above your limit keep their usual heavy
penalty. A cut-across is at most 70 m, is scaled by the side slope, and is dropped if the ground between strays more than
5 m from an even grade or falls away steeper than 25%. A step or two (2 m of climb) steeper than the cut-off is always
allowed to reach a junction. The app knows terrain only, not trees, ropes or signs.

**Ski joins** (#657) are straight lines the map build adds where a run stops short of the next run or lift. Nobody marked
that ground, so directions measure it from the terrain along the whole line (`_join` in `src/routing.js`) and give it a
level: up to 14° counts as green, 22° blue, 35° black, 45° double black.

- Longer than 150 m and above both the skier's limit and the runs it connects: not used. Shorter, or between runs that
  are as hard: used when no way within the limit is there, with the "above your limit" warning.
- Runs and joins above the limit count alike, each at its own level: a black join is never taken to save a green skier
  metres of blue run. A walk or a detour over a join is taken instead of runs above the limit only when it saves at least
  30 m of them (`JOIN_SAVES`) and adds nothing at any harder level (`saves` in `src/routing.js`; `tests/join-trips.js`
  checks real trips on every downloaded map).
- A blue join (no 24 m of it steeper than 22°) stays open to a green skier, with the warning, up to 300 m, and at any
  length between two pieces of the same named run.
- A link of our own that a resort's map confirms (`links_confirmed` in `docs/MAP_CONFIG.md`) is not closed for its
  steepness or for a climb the terrain reads on it. The warning above the limit stays, and so does the 35° limit unless
  the entry lifts it.
- Averaging over 35°, more than a black run has: never used, at any length from 25 m.
- Climbing more than a few metres on the way: a walk, up to 60 m of climb and a 35% grade (the first 20 m may be
  steeper), and not used beyond. What goes down on a walk or on the way back over a join still counts at its level, with
  the warning. Its climb counts towards the climb limit below.
- A walk over 700 m (`JOIN_WALK_MAX`; the longest hike to a bowl is 683 m, at Telluride) is the last resort: used only
  when nothing else leads there, open or closed today, and only by a skier whose limit covers its level, or by one who is
  already standing where nothing else leads to a lift. Everyone else gets "no route". It is told with its length, climb
  and level and the words "way not confirmed".
- Over 50 m, or above the limit: a step of its own, "Short link off the marked runs". Under 25 m, the width of a run, a
  join is not judged.

- The hillside across a join is not judged: on the terrain grid a green road cut across a steep slope reads as steep as
  the slope (measured 2026-12-23, `docs/PROJECT_LOG.md`).

**Walks of the map** are never closed, but what goes down on them has a level too, by the same angles. Only the steep
metres count and are told as above the limit, not the whole path (`_path`).

- A climb on foot steeper than a blue run (22°) is told with its metres to every skier (`steepUp`).
- A straight walk the build made up is told where it crosses ground of 30° or more (`WALK_ACROSS`) that is steeper than
  the skier's level, though it keeps its height (`across`). A footpath of the map is cut into the slope and is not judged
  that way; neither is a part inside a building the map draws.
- Mapped paths count from 25 m, made-up walks from 20 m. A made-up walk of 20 to 25 m is told only where it is steeper
  than 22°, and to a blue skier or better only from 30°: shorter banks turned out to be false alarms.
- A walk through a tunnel (config `tunnels` in `docs/MAP_CONFIG.md`) gets none of these: the terrain only knows the hill
  above it.

**A place without a way out:** when our map shows no way for this skier from the destination to any lift (`noWayOut`,
whatever is closed today), directions lead there but say so, and such a place is not suggested to meet at.

Walking links and hikes count too: a walk uphill takes 6 seconds more per metre climbed, its climb is part of the
route's total, and it counts toward the "Total climb per route" limit. The search takes the quickest route when that is
within the limit, and otherwise looks for the quickest one that is, even where a quicker way to a junction along it
climbs more. When no route keeps within the limit (hike-to terrain, a lodge up a footpath), it takes the quickest of
the routes that climb least, so one unavoidable walk never opens the way to more climbing elsewhere; the steps show
the climb. One exception: a way that climbs up to 50 m (`EASIER_CLIMB`) is taken when it saves at least 30 m above the
skier's limit, on the terms of `saves`.

In the steps list, pieces in a row with the same name are one step only while they have the same colour and count as
the same level; a harder piece is its own step, so its "above your limit" warning and colour are never folded into an
easier one, and a step above the limit is never dropped as too short. A route that ends on a place whose easiest way on
to a lift (with the same limit, closures and uphill setting, `Router.wayOn`) is above the limit says so before the start,
with the metres and the runs, and the voice says it once (#665); it is asked again only when the destination, the limit
or the closures change.

## Building a resort by hand

`tools/pipeline.py <id>` runs all of this (see [`ADDING_MOUNTAINS.md`](ADDING_MOUNTAINS.md)). The steps underneath:

1. Write `tools/resorts/<id>.json`: `id`, `name`, `region`, `tz`, `area_name` (the name of the resort's
   `landuse=winter_sports` area in OpenStreetMap, used to keep neighbouring ski areas out), optional
   `slow_zone_trails`, `parks`, `parks_between`, `two_way_lifts`, `skip_pois`, `poi_names` ({OpenStreetMap name: the resort's spelling}
   for misspelled places; since 2026-12-15 a named building that carries a lift's name is left out as a place: it is
   the lift's station), `zones_source`, `rename` (name
   corrections), `base_link` (how far apart two lift bases may be and still be one base area), `isolated_lifts` (a
   village tow that really is not connected), `building_range`, `poi_range` (keep only places this close to the skiing,
   for resort towns), `dem_only` (drop what the elevation model does not cover), `extra_lifts` (railways and funiculars
   used as lifts: station `[lon, lat]` points, `kind` train/funicular and `rail: true` to follow the mapped track),
   `links` (hand-made joins: a summit tunnel between stations, a lift top to a trail, or `"trail:Name"` first for a run
   that stops short of a lift base), `cell` (terrain grid spacing; chosen automatically for very large resorts).
   `docs/MAP_CONFIG.md` lists the newer keys (`extra_trails`, `way_names`, `split_ways`, `shift_m` and others).
2. Download an OSM extract covering it (`tools/dev/osmget.py`) and an elevation model: USGS 1 m DEM tiles (The National
   Map) in the USA, `tools/fetch_dem.py` for Switzerland, France, Austria and Japan. Any GeoTIFF in a metric projection
   works.
3. Run:
   ```
   python3 tools/build_data.py tools/resorts/<id>.json <osm file> public/data/<id> <dem.tif> [...]
   python3 tools/build_extras.py public/data/<id>      # surrounding terrain
   python3 tools/build_zones.py tools/resorts/<id>.json <osm file> public/data/<id>   # zones (re-runnable, no elevation model needed)
   python3 tools/build_index.py public/data            # resort list for the picker
   python3 tools/build_globe.py public/data            # globe outlines (detail box follows the resorts)
   npm test                                            # every lift end must route to every other
   ```
   `build_data.py` prints a connectivity report; fix the config (or OSM) if trails are unreachable.

## Code layout

```
tools/            data pipeline: LiDAR + OSM -> public/data/<id>/ (terrain.bin, resort.json incl. routing graph)
tools/embed.mjs   copies the built app into the Worker bundle (only for `npm run deploy`)
src/              the app (three.js map, routing, tracker, group client, storage, forecast)
worker/           Cloudflare Worker: /api/* (groups, accounts, weather) and the Durable Objects
public/           static files: icons, legal pages, service worker, resort data
tests/            unit tests (routing, tracker, group rules, resort data, translations)
```

## Hosting and deploys

`.github/workflows/deploy.yml` runs the tests, then puts a merge to `main` on the test site and a published release on
the live site ("Publishing a release" in [`DEVELOPMENT_PROCESS.md`](DEVELOPMENT_PROCESS.md)). The live deploy uses
`wrangler.assets.jsonc`, which uploads the app and map data as Cloudflare static assets (so resort data is not bound by
the 3 MB Worker limit; the resorts are tens of MB) and leaves the Worker to serve `/api/*` only. It needs two
secrets: `CLOUDFLARE_API_TOKEN` (in the `production` environment, #324) and `CLOUDFLARE_ACCOUNT_ID`.

`npm run deploy` embeds the files in the Worker instead and only fits while the data stays under 3 MB compressed, which
it no longer does: go live by publishing a release.

Everything runs on Cloudflare's free tier. A group's shared locations are deleted when its creator closes it or after
12 hours without activity.
