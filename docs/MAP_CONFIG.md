# Map config keys and what the build does with them

For `tools/resorts/<id>.json` (the config), `tools/official/<id>.json` (the resort's own list) and the files the build
writes. `docs/MAPS.md` ("Building a resort by hand") lists the older keys, `docs/ADDING_MOUNTAINS.md` the ones the pipeline
adds, and `docs/LINE_ACCURACY.md` the ones that move a line (`shift_m`, `way_pts`) and the checks on them (`run_order` in the config; `hide` with sources, `changes` and `totals` in the official json).

## Trail fields in `resort.json`

- Trail fields in `resort.json`: `d` 0 green, 1 blue, 2 black, 3 double black; `u` rating is a guess; `ok` confirmed
  against the resort's list; `bb` blue-black; `c` the European or Japanese colour class; `z` zone; `lit` night skiing.
  `src/routing.js` `level()` turns these into the difficulty directions use.

## Every run on the resort's list, on the map

The goal (2026-11-18) is that every run on the resort's own list is on the map, rated, and reachable.
- `official_ratings.py check <id>` lists official runs not on the map. An entry that is not a separate run to draw is
  explained in the official json, never just dropped: `same_as` (the resort's other name for a map run), `not_runs`
  (gates, uphill routes, terrain parks, report lines that group several runs) and `elsewhere` (a separate lift area
  outside the map, e.g. SkiWelt's Kelchsau and Schwoich). Numbered resorts also print numbers not found on the map.
- `build_data.py` turns a named bowl or glade mapped only as an outline into a run down its middle; uses a
  road's or lift line's `piste:name` as the run name (unless the road's own name is on the resort's list); applies
  `way_names` ({osm way id: name}) for upper and lower parts OpenStreetMap lumps together; joins loose run ends to the
  nearest run or lift end (450 m for bowls, 250 m for lines; ski across if level or above, walk if not); and finally
  joins every run whose top no lift reaches to the nearest reachable point (ski 400 m, walk 250 m). Each join is
  printed ("joined automatically", "cut-off runs joined") for review. A run counts as reachable only if its top is.
  Where a cut-off start is joined: `tools/loose_start.py` (2026-12-24) takes the shortest way directions can really use
  (from no harder run, at most 25 m of climb and 18°, over no further lift station), else the nearest as before. The build
  does not know hidden and closed runs at that step, so look at a join near one. `tools/rejoin_starts.py <id> <way>` does
  it on the live map, without a rebuild.
- More config keys (2026-11-19): `split_ways` {way id: [[lon, lat], "first part name", "rest name"]} cuts one OSM way
  where its name changes (empty name keeps the way's own); `as_runs` [way ids] draws an untagged track or path as a run;
  `way_names` also fixes a run OSM names wrongly (Zermatt's no. 3 "Riedweg" is Howette). `way_tags` {way id: {tag:
  value}} corrects one way's OpenStreetMap tags before `build_data.py`, `build_zones.py` and `verify_exists.py` read
  them (Verbier, 2026-12-15: three pieces of La Meina, Les Chottes and Greppon Blanc 3 that OSM calls "(abandonné)"
  and backcountry are closed resort pistes, so they get their names back and `piste:grooming` classic; closed is not
  gone, see "Only what the resort itself shows"). In the official json,
  `not_runs` is a dict of name → explanation (lift numbers misread as runs, area names such as Heavenly's Killebrew
  Canyon, play areas, backcountry gates).

## Runs and lifts missing from OpenStreetMap

- Runs and lifts missing from OpenStreetMap (2026-11-18): a resort config can list `extra_trails`
  (`{"name", "pts": [[lon, lat], ...]}` top to bottom; rating from the official list; marked `traced` in resort.json)
  and `extra_lifts`. Trace them from the trail map plus a roughness picture of the 1 m terrain, where graded runs show as
  smooth strips between tree islands (the script lived in the scratch folder: hillshade, local roughness, the built
  trails drawn on top, a lon/lat grid every 0.001 degree). Used at the eight resorts added last on 2026-11-18. Check
  the line against the aerial photo afterwards (`docs/LINE_ACCURACY.md`).
- A hole in one run (2026-12-24): OpenStreetMap sometimes maps an easy run in two parts with only a harder run between
  them, where the resort's map draws one line. Draw the missing piece as `extra_trails` with `"piece": true` (a rebuild then
  never takes it for a copy of the runs beside it) and the name in `keep_traced`; `tools/add_piece.py` puts the same line on
  the live map without a rebuild, and refuses ground too steep for the run's colour, and more than 200 m unless the entry
  has `"long_ok"` (who looked at it on the photo, when, and why; agree on it before drawing). Never make the harder run easier instead.
  Where a run's LAST piece is missing, down to another run or to an open area at a lift, the same entry and the tool with `--last`.
- Hand-drawn `extra_trails` that are glades need `"glade": true` (names with glade/woods/trees get it automatically),
  or they draw as solid lines (fixed 2026-11-21 for Bretton Woods' Rosebrook glades and 14 others).
- Glades and short runs drawn between two mapped runs: the scratch helper `mid.py <id> <A> <B> f0 f1 [w]` (not kept in
  the repository) gave the line between runs A and B; a run beside a lift is the lift line offset 30-45 m. Both are approximate.
- Intermaps resorts (Saalbach, SkiWelt): `winter.intermaps.com/<map>/` serves `grid.json` (map pixel to GPS, at twice
  the size of the run overlay `image/<map>_srm/svg/R.svg`), so the resort's own drawn runs can be placed on the ground
  (median error about 65 m against our lifts). Tried for matching Saalbach's numbers: about 1 in 5 wrong where runs share
  a slope, so it is not used to set ratings, only as a review list.
- Trail-map PDFs with real text (Mammoth) can be tied to the ground from the labels of runs we have
  (about 200 m accuracy): enough to know where to look in the aerial photos.
- The Cervino map is `cervinia-api.devtherocks.it/wp-content/uploads/2026/11/Ski-Map-Cervino-Ski-Paradise-26-27.pdf`
  (its piste list with numbers is an image: render it with pdftoppm). OnTheSnow pages link small trail-map images
  (cdn.bfldr.com, a web-fetch agent can save them): enough for big labels, too small for small ones.

## Duplicate and doubled runs

- Duplicate lines (2026-11-19): `build_data.py` `drop_duplicates` leaves out a run that lies along a longer run with
  the same name (or has no name), and cuts a partly overlapping one back to its own part; the kept run takes the harder
  rating. It prints "duplicate runs left out" and "duplicate parts cut off". Before it, about 440 run pairs overlapped
  across the 50 mountains, mostly OSM mapping one run as two ways.
- Doubled runs (2026-11-23, after the owner saw Keystone's Outback drawn twice): `build_data.py` (1) leaves out a
  hand-drawn `extra_trails` run or `extra_lifts` lift once OpenStreetMap has a run line (not an area outline) or lift of
  the same name, printing "hand-drawn runs and lifts OpenStreetMap now maps" (remove them from the config; `keep_traced`
  [names] keeps one when OSM's run is only a piece); (2) `drop_duplicates` compares same-name and unnamed pieces within
  15 m, and differently named runs within 8 m (15 m for a hand-drawn one): a run lying on another is drawn once, and if
  the resort lists it the shared stretch is split off and carries both names (`also` in resort.json: label "A / B",
  search finds both, `build_zones.py` gives it the harder official rating, `official_ratings.py check` counts it); a run
  partly on another is cut back to its own part, touching the other where it turns off. Config `shared_runs`
  [[A, B]] says A keeps a stretch the two share and B is cut back to where it leaves A (B's name goes on the stretch
  when 100 m or more was shared); `separate_runs` [[A, B]] are two real runs side by side, never merged.
  `check_connections.py` kind "doubled" lists two shown runs on the same ground (a run of 120 m+ with over 70% of its
  points within 18 m of another) and any hand-drawn run sharing a name with an OSM run; `tests/connections*.test.js`
  fails on a new one. Genuine side-by-side runs (Deer Valley's Daly Chutes, Whiteface's Wildway beside Mountain Run)
  are in the allow-lists with the reason. `node tools/preview/maps.mjs <ids>` uploads rebuilt maps to the preview
  only, without redeploying the preview app.

## Joins (`links`)

- Config `links` take a third element `"hike"`: `["<lift> (top)", "trail:X", "hike"]` walks from the lift end to the
  top of X (both ways), for hike-to terrain (Keystone's bowls, Park City's Jupiter and Pinecone ridges, Whiteface's
  Slides). Directions call it a hike when it climbs 30 m or more in all (`hike` on the graph edge, maps built or marked from
  2027-01 on), else a walk. `python3 tools/hike_marks.py --names` looks up every name in `links` as the build does. Write `"hike gate"` instead when the
  way goes through a gate the resort opens and closes: directions then ask to check that it is open; only where a source of the resort itself shows the gate. A fourth element, `[[lon, lat], ...]`, gives points in between: round a lake.
- Config `walks`, a list of lines `[[[lon, lat], ...], ...]`, draws a walk by hand where OpenStreetMap has none, for example
  over a road bridge between two lift bottoms (Galibier-Thabor, Arêches). Each end is tied to the lift end within 25 m of
  it, else to the nearest run or path within 25 m. It replaces the straight join between the same two points. Say the
  source and the date in `walks_note`.
  **A new walk or hike to a run needs a resort source** (its map, its page or the name of a gate, with the date); our terrain
  alone is not enough, because it does not show whether the slope beside the way is safe or open (2026-12-28). Short joins
  where two drawn lines simply end beside each other stay allowed.
- Config `walk_up`, `{"<way>": [[lon, lat], [lon, lat]]}`, names the part of a run that is climbed on foot, from where the climb
  starts to where it ends, in the order the run is skied (Cannon's The Saddle). The directions count a drawn run as skiing and
  never its climb, so without this they lead people up a hill without a word. The run stays drawn whole; that part becomes a plain
  walk (`k: "w"`, both ways), which every released version of the app counts with its climb. Put the resort's own words, page and date in
  `walk_up_note`. On a built map: `python3 tools/walk_up.py --write <map folder>`. How it fits with `"hike"` above: a link
  adds a walk from a lift or a run to the top of a run, `walk_up` turns a piece of a run into one. Both end as the same kind
  of edge, and both take the mark `hike` from `tools/hike_marks.py` when they climb 30 m or more.
- `two_way_lifts` in a resort config marks a lift that carries skiers both ways (Zermatt's Rote Nase), by its
  name or its way number. Use the way number when the lift has no name of its own or shares it: "Lift" means every
  lift without a name (at Biwako Valley it opened two chairs for riding down). `isolated_lifts` takes numbers too. OpenStreetMap's
  `oneway=no` counts too, except with `oneway:conditional=yes @ winter` (Kappl's Alblittbahn: one-way in winter).
  `one_way_lifts` is the opposite, with `one_way_lifts_note` (page and date): a lift OpenStreetMap has as `oneway=no` that
  the resort's own page does not let people ride down (Vars: Escondus, Peyrol, Fontbonne).
- Lifts directions never use as drawn (#662, `src/routing.js`, on live maps without a rebuild): a carpet or surface lift
  named for tubing, sledding or tobogganing (`NOT_FOR_SKIERS`, the same words `tools/pipeline.py` marks isolated) is
  never ridden, unless its name also says skiing, beginners or a connection (a lift shared with sledders), and a drag lift or carpet climbing more than 10% of its length is never ridden down, whatever its tags
  say. Real ski lifts marked `isolated` for another reason, and flat connecting tows, work as before. The build leaves
  out summer toboggan runs and alpine coasters drawn as lifts, and lifts tagged `seasonal=summer`.
- `lift_boarding` in a resort config marks a lift that skiers also board partway along its line (#628):
  `{"<OpenStreetMap way id>": {"at": [lon, lat], "why": "..."}}`, optional `"reach"` (metres, default 110). The build
  adds a one-way piece of that lift from the point on the line nearest `at` to the top (`f` on the edge: its share of
  the ride, which directions use for the ride time), and joins runs passing within `reach` of the point to it, so a run
  ending there is no longer a dead end. The point must lie within 60 m of the lift line, below the top and away from
  the stations, or the build stops. First used for Alpauris at Alpe d'Huez, boarded at its low point in the Sarenne gorge.
- `lift_unloading` is the counterpart: a lift that skiers also get off partway, at a middle station or on a ridge (#658).
  Same form and the same optional `"reach"`; on a lift that carries skiers both ways, `"both": true` also lets those
  coming from the top station off there. The build adds a one-way piece of that lift from the bottom station to the point
  (`off` on the edge, `f` its share of the ride) and joins the point to runs within `reach`, by the same rules as a lift
  top. Directions then say "get off at the middle station". The build stops when the lift is not on the map, the point is
  more than 60 m from its line or within 20 m of a station, or the point is not above the station the ride starts from.
  Confirm on the resort's own map that skiers get off there. First written for Park City's Quicksilver Gondola.
- `lift_unloading` with `"end": true` is for a drag lift whose skiers let go before the end wheel, where the runs start:
  `{"<way id>": {"at": [lon, lat], "end": true, "why": "..."}}`, without `"both"` or `"reach"`. No one rides on to the wheel,
  so the ride itself ends at the start of the run nearest `at` (`f`: its share of the line), the "(top)" place moves
  there, and nothing is joined to the wheel. The drawn lift, its length and its height stay. The build stops unless it is
  a one-way drag lift, `at` is within 10 m of its line and 15 to 120 m before its end, and a run starts within 6 m of it.
  `node tools/lift_let_go.mjs <map folder> <new folder> <way id>...` makes the same change on a built map and prints the
  config entry. Only where the resort's own map shows the runs starting there; compare all trips before a copy goes up.
- `lift_meeting` moves the place where two lifts of one line meet, for a resort that has moved its middle station while
  OpenStreetMap still draws the old one (#728): `{"<lower lift's way id>": {"upper": "<upper lift's way id>", "at": [lon, lat],
  "why": "..."}}`. Both lifts keep their line; the point where one ends and the other begins moves along it. The build stops
  when the two lifts do not meet end to end, when the first one is not the lower, or when the point is more than 60 m from
  their line or within 100 m of an outer station. A ride time tagged on either lift stays as it was: give the new one with `way_tags`
  (`aerialway:duration`). Take the entry out once OpenStreetMap shows the new station. First written for Kronplatz.
- **Ride times of lifts** (`ride_times` in `tools/lift_tags.py`, 2026-12-24, #816): the build takes OpenStreetMap's
  `aerialway:duration` only when the lift could run that fast or slow (limits `FASTEST` and `SLOWEST` there; "00:03" on a
  cable car is 3 minutes, not 3 seconds). Any other time is left out with a warning and the lift gets the normal speed of its
  kind. Pieces of one lift that follow each other and all carry the time of the whole ride share it by length. A ride time from the
  resort goes into the config, `"way_tags": {"<way>": {"aerialway:duration": "5"}}` (minutes) with a note on its source: it is
  always taken as written, also for a fast three-rope gondola. Without a time a chair gets 2.4 m/s, or 5 m/s when its
  name says that it is fast ("Express" in any spelling, "Xpress", "Ekspress", "Expres", "High Speed", 高速) or when OpenStreetMap says
  `aerialway:detachable=yes` (#841). When only the resort's own page calls a chair high-speed or detachable, put
  `"aerialway:detachable": "yes"` in `way_tags` with a note on the page and date. `"aerialway:detachable": "no"` there keeps a chair
  slow against its name and OpenStreetMap, for a chair whose true speed would lead skiers over harder runs: say so in the note, and
  add a queue row. `python3 tools/slow_chairs.py` lists the chairs that are probably too slow; after changing a ride time compare the
  trips with `node tools/compare_trips.mjs` (`tools/bulk/hand-check-method.md`).
- Two runs, `["trail:A", "trail:B"]`: for a run whose top stops short of the run it leaves from (2026-11-18). A run's
  bottom: `["trail:A (bottom)", "trail:B" | "<lift> (base)"]`.
- Config `links` that name a lift which no longer exists crash the build: remove the link.
- **`drop_links` takes out a join the build made up by itself** (#657): `[["trail:A", "trail:B", "why, with the date"], ...]`, from
  where the join starts to where it leads, in the words of `links`: `"trail:Name"`, `"<lift> (top)"`, `"<lift> (base)"`. The name of
  a run means all its pieces; `"trail:#<way id>"` means one piece, and so one join. `python3 tools/ski_joins.py public/data/<id>`
  lists the long, steep and climbing joins of a built map with both. The setting holds at every rebuild, and nothing is made up in
  the place of the join: add a `links` line where there is a real way. The build prints what it took out, and a `LOOK` line, also
  on the score card, when an entry matches no join any more, the join was the only way between two lifts, or a run is cut off without it. It does not touch lines of `links` (take the line out there) or a join led along a mapped path. Then check that no trip or
  run is lost (`tools/compare_trips.mjs` and `tools/check_lost_runs.mjs`, below).
- An unnamed OpenStreetMap run is named in `links` by its way id: `"trail:#1479259464 (bottom)"`, `"trail:#1479259463"`
  (2026-12-15, Gulmarg, whose in-bounds runs have no names). Give a name with `way_names` instead only when the resort's
  own map gives one.
- Outlined glades are drawn as a line from their highest to lowest point; loop trails get a longer reach (220 m) when
  joining the network.
- `build_data.py` turns automatic ski joins that climb into short walks (≤20 m) or drops them, joins outline glades only to
  the nearest run they can be skied from or onto, and joins run ends lying on another run (2026-11-23).
- **Ski joins are measured along their whole line** (`tools/ski_joins.py`, #657), by the rule and the numbers of the directions
  ("Ski joins" in `docs/MAPS.md`). An automatic one that climbs more than 40 m on the way, which directions never use, is left out
  and printed, unless it is the only way between two lifts (`LOOK`); a run that is cut off without it gets a `LOOK` line too. One
  through water or over a railway or cliff is first led along a mapped path, as below. One that climbs 5 to 40 m stays: directions walk it. A steep one
  stays too, because it depends on the skier's level whether directions use it. Lines of `links` are measured but never left out.
  The score card lists every join that is long, steep or climbing, and says `LOOK` for those directions never use.
- **New run ends** (2026-12-23): `tests/run-ends.test.js` fails when a run goes on 15 to 150 m past the last run or lift it
  meets and stops in the open, and that end is not in `tests/fixtures/run-ends.json`. `node tools/run_ends.mjs <id>`
  lists them. It is right only about half the time, so look at the place first. The run goes too far: shorten it
  (`tools/cut_ends.py <id> <way>` does it on the live map, without a rebuild; it refuses an end that something else needs,
  and a rebuild from OpenStreetMap draws the end again, so keep its row in `tools/bulk/rebuild-queue.md`). Its
  last piece is missing: draw it, or add the end to the list. The end is real (a run-out, a way to a house): add it. An
  entry is `{"osm", "name", "m", "judged"}`, judged `too far`, `last piece missing`, `fine` or `unclear`; take it out
  again once a rebuild has settled the end. The made-up joins of the build do not count as junctions
  (`tools/bulk/run-ends-aerial.md` says why).
- `tools/check_connections.py <ids|--all>` moves the way `src/routing.js` does and lists
  runs no lift reaches, dead ends, loose ends, overshoots, lift ends with no run, lifts outside the network, long made-up
  joins and uphill "ski" joins; `tests/connections*.test.js` fails on anything new beyond each resort's allow-list in
  `tests/fixtures/connections/<id>.json`.
- **Straight joins over water, a railway or a cliff.** `tools/build_data.py` asks `tools/barriers.py` before it ties a place,
  a lift station or a loose run end to something with a straight line. A place gets the nearest path or run on
  its own side that leads to a lift (160 m), or none: then directions say there is no way. A join between lifts and runs goes
  along a mapped path where one leads there (over its bridge, round the lake) and is at most twice as long; without one it is
  left out. A join that is the only way from one lift to another stays, and the build prints `LOOK: the only way between two
  lifts leads through ...`; so does a `links` line of the config that crosses one. Look at the map there: draw the bridge or tunnel people use, or take the join out. What counts comes from the
  extract (streams, tunnels and railway bridges do not); an extract without any water is checked against ESA WorldCover, where water at the very end of a walk is a shore (up to 35 m).
- `python3 tools/check_water.py <id>` lays the made-up joins and the shown runs of a built map over WorldCover's open water
  (10 m, 2021) and lists what lies over it. It changes nothing. It misses ponds dug after 2021 and most rivers narrower
  than about 10 to 15 m (15 of 19 known crossings found at Sölden on the line itself, 19 with the look to the side, but only
  2 of 8 at St. Johann in Tirol): a map without finds is not a map without crossings. It also takes deep shadow on a steep slope for water now and then, so look at the place first.
- `tests/resort-maps.js` fails when a run on the resort's list cannot be reached from any lift without the hidden runs and
  lifts, which directions never use. After a look at the map, write the reason under `unreachable` in the same file,
  starting with `climb:` (only over an uphill stretch; the test makes sure that directions find it), `no way:` (none
  known) or `neighbour:` (it starts at another resort's lift).
- After taking a join out by hand, run `node tools/check_lost_runs.mjs <map folder before> <map folder after>` and the resort
  tests too. The script counts a run as reached even when the only way left is uphill, so it does not see that case;
  `tests/resort-maps.js` does (Snow Space Salzburg, 2026-12-24).
- `build_zones.py` trims run ends that overshoot their last junction by up to 45 m. If the owner still reports
  overshoots, get the run name and look at that junction before changing the limit.

## Boundary, terrain and what is left out

- `build_data.py` (2026-11-18): `area_bbox` [west, south, east, north] is used when the resort boundary in OSM is a
  multi-part relation the script cannot read (Sugarloaf, Sunday River).
- Terrain at tile and state edges (2026-11-18): USGS tiles of one survey can be mostly empty, and a resort can need
  tiles from two surveys or two UTM zones (Catamount: Massachusetts and New York; Pats Peak: NH Coastal 2019 and
  NH Connecticut River North 2015). Merge them first with rasterio (merge, then `fillnodata` for seams) into one file
  and pass that to `build_data.py`; it reports "DEM has holes" otherwise.
- Terrain must cover every lift station. Zermatt lost its Plateau Rosa lifts because the Swiss terrain stopped short;
  the fix was an extra terrain strip. When lifts vanish near an edge, suspect terrain coverage first.
- `audit.py` only counts a run as missing if it is inside the resort boundary (`area_name` in the config).
- The "left out" filter in `build_data.py` was once too strict and removed real lifts and runs (a gondola tagged
  `seasonal=summer;spring`, private pistes). It now drops only clear cases. After changing it, rebuild a French resort
  and compare lift and run counts. A resort config can force a way back in with `keep_ways`.
- `dem_from_built.py` detects the map's projection (European and Japanese rebuilds used to fail).
- `building_places: "tagged"` (2026-12-22): a named building becomes a place on the map only when it is tagged as
  one (restaurant, hotel, shop, shelter and the other kinds in `poi_kind`) or has "Lodge" in its name. For villages
  where OpenStreetMap names every chalet (Aletsch Arena had 735 such places of 741). Without the key every named
  building is a place, as before. Say why in `building_places_note`.
- **Never a place:** `tools/not_places.py` leaves out houses and boards whose name is only a number (restaurants and car parks
  keep theirs), transformer stations and vets, on every build, and the build prints them. A name in `poi_names` or
  `poi_kinds` is kept all the same. Anything else goes into `skip_pois` with a reason in `pois_note`.
- `info_places: "offices"` (2026-12-22): of OpenStreetMap's information points (`tourism=information`) only tourist
  offices and visitor centres become places; walking guideposts, boards and maps are left out (Galibier-Thabor had 139).
  Without the key every named information point is a place, as before. Say why in `info_places_note`.

## A mountain that does not run this winter (`not_running`, 2027-01-02)

`not_running`: the season as it is shown ("2026-27"), with `not_running_note`: why and where it says so. `build_index.py`
copies it to `notRunning` in `index.json`, and the card says it. List and steps: `CLOSED_THIS_WINTER.md`.

## Only what the resort itself shows (existence check, 2026-11-20)

The owner found a lift and runs at Sunday River (Merrill Hill II and runs toward it) that are not on the resort's map.
The rule: **nothing is shown that the resort itself does not show.** `tools/verify_exists.py <id> <osm>` runs
after `build_zones.py` and marks `hide: reason` on runs and lifts in resort.json; the app leaves hidden ones off the
map, out of search, labels, on-trail detection and directions (lift tracking still knows them). Rules:
- a run on the resort's list (`ok`) or under `confirm` {name, or "way <osm id>": where it was seen} in the official
  json is shown;
- an unlisted run is shown only as a linking piece (`unl`): its group of touching unlisted pieces joins listed runs or
  lifts at two separate places, or ends at a shown lift's bottom station, or is a park joined at one place. The app's
  run card says "Connecting piece: not named on the resort's trail list". Everything else unlisted is hidden;
- unnamed OSM runs tagged backcountry, and anything private or ski-touring, are hidden;
- `keep_ways` [osm way ids] in the official json keeps unnamed pieces the rule above would hide, when the connection
  test shows a listed run cannot be reached without them (Obersaxen's joins onto Stein - Triel);
- `way_ratings` {osm way id: level, or colour class on a colour map} in the official json rates one way on its own,
  for two runs of one name with different ratings (Palisades Tahoe's Rock Garden off KT-22, double black; the one at
  Alpine Meadows is blue). Needs `way_ratings_note` with the source, and a `changes` entry;
- `keep_ways` {way id: why} in the official json keeps an unnamed piece shown (as a linking piece) when hiding it
  would cut lifts off from each other and fail the connection tests (Zao Onsen, 2026-12-15);
- `hide` {name: reason} in the official json hides by hand (Sunday River: Merrill Hill II, a real 2023 chair built
  for future terrain and homes, per liftblog.com; Brilliant);
- before hiding by hand, look the run up in the resort's own interactive map data (preferred) or current trail map
  (owner, 2026-12-15). A run the resort shows is drawn, closed or not: being closed today, called abandoned in
  OpenStreetMap, or lying near another run is never on its own a reason to hide. Two runs side by side are merged
  only as the resort draws them: two runs (`separate_runs`), one run with two names (one stretch, both names), or one;
- before a run is hidden by hand, a second reader who has not seen our names looks for it on the resort's map and does not
  find it. One exception (2026-12-27, Hinteres Edltal at Feuerkogel): where no map of the resort is open to us, a page of the
  resort that names the line as something other than a run (a marked snowshoe trail) takes the reader's place, together with
  the resort's own list of runs without it. That the line is merely absent from a list or a page is not enough;
- lifts are never hidden by geometry: those that fail "a listed run starts at the top and listed terrain reaches the
  bottom" are printed as "lift to review". All 122 flagged on 2026-11-20 were checked by hand and are real public lifts
  (gondolas from town, glacier and beginner lifts, Saalbach's lifts whose runs match by number only).
Result on 2026-11-20: 143 run pieces (49 named) and 2 lifts hidden across the 50. Mount Snow's official list had
missed Carinthia (all terrain parks) and the Sunbrook inset; they are now under `confirm`. Named unlisted runs still
shown as links (about 450 over 300 m, most of them in Europe, where OSM names pieces differently) are the next review
list: `grep unl` in each resort.json.

Dashed lines: glades and tree runs are long dashes; the outline of a wide slope (an OSM piste area) is a thin dotted
edge in the colour of the run of the same name (it used to share the glade dash and its own, sometimes different,
rating). Both are in the map legend.

## Pictures from Wikimedia

- Wikimedia's upload host rate-limits after a few failed requests (HTTP 429). A `web-fetch` agent can still fetch the
  960px thumbnails; strip the `?utm_...` query that the API now adds to file URLs.
