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
a piste colour. Each resort has a treeline, above which open ground is drawn as snow and rock instead of forest. How the ground
is painted (snow, rock, forest, lakes): "The landscape" in `docs/VISUALS_PLAN.md`.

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

A `Router` keeps what a move costs for each limit and uphill setting (`_costs`), because a loaded map does not change: a
change to a run's level, a height or the graph needs a new `Router`. A search stops once nothing still open can beat an
arrival it has, and with a climb limit it drops ways that can no longer keep it (`_left`). None of this changes an answer.

Walking links and hikes count too: a walk uphill takes 6 seconds more per metre climbed, its climb is part of the
route's total, and it counts toward the "Total climb per route" limit. The search takes the quickest route when that is
within the limit, and otherwise looks for the quickest one that is, even where a quicker way to a junction along it
climbs more. When no route keeps within the limit (hike-to terrain, a lodge up a footpath), it takes the quickest of
the routes that climb least, so one unavoidable walk never opens the way to more climbing elsewhere; the steps show
the climb.

**Riding down or skiing (#803).** A route that rides a gondola or cable car down (one the config or OpenStreetMap
marks as also carrying people down, #801) is swapped for a way on snow when that way is at most five minutes slower
(`RIDE_DOWN_SAVE`), has no more ground above the skier's limit, nothing of a harder kind and no more climbing
(`Router._onSnow`). A skier who can ski down at their level skis; a beginner with no way down at their level keeps the
ride. Someone already riding the lift down is not sent off it. Lift steps ridden down carry `down`.

In the steps list, pieces in a row with the same name are one step only while they have the same colour and count as
the same level; a harder piece is its own step, so its "above your limit" warning and colour are never folded into an
easier one, and a step above the limit is never dropped as too short. A route that ends on a place whose easiest way on
to a lift (with the same limit, closures and uphill setting, `Router.wayOn`) is above the limit says so before the start,
with the metres and the runs, and the voice says it once (#665). Before it warns, it asks once more for a way that stays
inside the limit, however long, but with at most 10 m of climbing and 100 m on foot. Less than 10 m above the limit is
no warning. Riding a two-way chair down is no easy way on (unless it is nearly level): where it is the only one within
the limit, the warning says so, asks to check with the lift staff first, and names the runs above the limit that are
left, if any. A step that rides a chairlift down says the same, on screen and once aloud. The warning stays on screen
at the destination; it is asked again only when the destination, the limit or the closures change. When no lift can be
reached at all (a run that ends in a valley, say) it says that instead, with the reason `Router.whyNoWayOn` finds:
closures alone, the skier's settings (perhaps with closures), or the map itself.

**Steep walks.** A walk inside a route is measured along its line (`Router._steepOn`, steepest 30 m, up or down, walks of
20 m and more). From 30 degrees on, or 25 with a green limit, the step says so in the list and aloud: "steep walk" when
the steep part lies on a straight link the build made up, "may be steep in places" when it lies on a mapped path only,
because the heights beside a building or a road cut can deceive. No way is refused or changed for it.

Every walk also says "steep ground close beside" when 20 m or more of it has ground of 30 degrees or more on it or within
about 35 m beside it (`Router._walkFacts`); on a mapped path that is not steep itself it says "may be steep ground beside it".

**Hikes.** A walking link the config marks as a hike (`"hike"`, `"hike gate"`) and that climbs 30 m or more in all on its way to
the run carries `hike` on its graph edge; one that climbs less stays a "Walk". `gate` is put on either and always told. `tools/build_data.py` puts the mark on,
and `python3 tools/hike_marks.py --write <map folder>` puts it on a built map without changing anything else. It is its
own step, "Hike 670 m, 77 m up" (the climb along its line), with a warning before the start, once aloud: how long, how
many metres up and (from 10 m) down, the resort's gate, and steep ground on the way or beside it. Hiking back is no easy way on from there: the runs above the limit are
told (`wayOn`). No way is changed for any of it, and a map without the mark says "Walk".

**On foot.** The card tells the distance on foot (walks, and what is climbed back on a run) and the climb beside it from
5 m on (`onFoot` in `src/routesteps.js`).

**Ski joins (#657).** Where a run stops short of the next run or lift, the build adds a straight "ski join" (graph
edge `k: 'x'`). Directions measure each join on the terrain along its whole line (`Router._joinProfile`: height every
5 m, climb each way, steepest 30 m as `tools/steepness.py` measures a run) and never treat it as a listed run:

- A join that climbs more than 5 m the way it is travelled is walked (a walk step, drawn as walking, 6 s per metre
  climbed); one that climbs more than 40 m is not used. How it falls the way it is travelled still counts like any
  other join's steepness below (`joinLevelOf`); a steep climb on foot does not make it harder.
- A join no steeper (steepest 30 m) than a run at either end, or one filling a gap in a single run's line (the same
  run at both ends), counts as that run's level, the easiest such run.
  One steeper than every run it links is rated by its own steepness: up to 25° the easiest level (green, or blue on
  a European map), 35° the next, 45° the third, steeper the hardest (`JOIN_DEG`; 20/30/38 cut off a green run at La
  Clusaz in the comparison). Such a join longer than 100 m above the skier's limit is left out for that skier. Any other
  join above the limit (a short one where a lift ends beside its run, or one rated like its runs) is used only when
  nothing else works, costed like a run above the limit, and the route's "above your limit" warning names it "a link
  off the marked runs". The comparison showed why: at Telluride a 72 m join as steep as the blue runs at both ends was
  the only way on for a green skier already sent down those blues; at Sölden a 53 m join of 21° on green run 50
  is no steeper than run 50 itself; and at SkiWelt the 79 m join from the top of Tellerlift Salvista to its practice
  slope reads 28° on the terrain but is the only way down from that practice lift (hence 100 m, not 50 m).
- The warning about a join comes sooner than its cost: it is told as the easiest level only up to 18°, the next up to 25°,
  the third up to 35° (`JOIN_TELL_DEG`). These limits change no way: used for choosing the way, they took it from 28 of
  about 199,000 trips. The warning keeps the name of the level by `JOIN_DEG`; when that is inside the limit it says
  "a steep link off the marked runs", without a level.
- The join a skier, a friend or a pin is on is never left out, whatever its length or climb: the route uses it with the
  "above your limit" warning (`here` in `leg`).
- A run above the limit that a route only touches (under 1 m) is no step and gives no warning.
- Comparison on the 120 busiest mountains (`tools/bulk/hand-check-priority.md`), every lift top to every lift bottom
  at all four limits, 658,471 routes: see the PR for #657.
- A join of 50 m or more, or one above the limit, is its own step: "Link 200 m off the marked runs", spoken the same
  way. Shorter ones are folded into the step before, as they were.
- Without terrain (some tests) joins behave as before.
- The map build measures its joins by the same rule (`tools/ski_joins.py`): it leaves out those directions never use, and the
  score card lists the long, steep and climbing ones. A wrong one is taken out with `drop_links` (`docs/MAP_CONFIG.md`).

## Saved days on a rebuilt map (#1175)

A saved day, a "where I've skied" track and saved directions are kept in metres of the map they were recorded on. A rebuilt
map with another extent counts its metres from another corner, so since #1175 each of them also keeps that map's projection
(`frame`), and `src/frames.js` moves the points when they are read: for the replay, tracks, picture, video, GPX file, Strava, Apple
Health and the optional map help. The saved points are never rewritten.

Days saved before that have no frame. `FRAMES` in `src/frames.js` lists the earlier frames of the mountains whose live map moved by 5 m or
more since the public launch (13 December 2026), each with the last time the live map was known to have it. A day from before that time gets
that frame. After it, the frame whose points lie clearly nearer to the runs and lifts is taken; when none does, the day stays as it is.

**When a rebuild changes the frame of a live mountain,** `node tools/maps_r2.mjs push` ends with a warning and prints the row to
add to `FRAMES`. Add it in the same pull request: phones with an older version of the app still save days without a frame.

## Building a resort by hand

`tools/pipeline.py <id>` runs all of this (see [`ADDING_MOUNTAINS.md`](ADDING_MOUNTAINS.md)). The steps underneath:

1. Write `tools/resorts/<id>.json`: `id`, `name`, `region`, `tz`, `area_name` (the name of the resort's
   `landuse=winter_sports` area in OpenStreetMap, used to keep neighbouring ski areas out), optional
   `slow_zone_trails`, `parks`, `parks_between`, `two_way_lifts`, `skip_pois`, `poi_names` ({OpenStreetMap name: the resort's spelling}
   for misspelled places, `poi_kinds` ({name on our map: "food", ...}) for a restaurant OpenStreetMap has only as a named
   building; since 2026-12-15 a named building that carries a lift's name is left out as a place: it is
   the lift's station), `zones_source`, `rename` (name
   corrections), `base_link` (how far apart two lift bases may be and still be one base area), `isolated_lifts` (a
   village tow that really is not connected), `building_range`, `poi_range` (keep only places this close to the skiing,
   for resort towns), `dem_only` (drop what the elevation model does not cover), `extra_lifts` (railways, and funiculars the resort's lift list does not bring in by itself,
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
