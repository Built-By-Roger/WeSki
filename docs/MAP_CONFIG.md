# Map config keys and what the build does with them

For `tools/resorts/<id>.json` (the config), `tools/official/<id>.json` (the resort's own list) and the files the build
writes. `docs/MAPS.md` ("Building a resort by hand") lists the older keys, `docs/ADDING_MOUNTAINS.md` the ones the pipeline
adds, and `docs/LINE_ACCURACY.md` the ones that move a line (`shift_m`, `way_pts`) and the checks on them (`run_order` in the config; `hide` with sources, `changes` and `totals` in the official json).

## Trail fields in `resort.json`

- Trail fields in `resort.json`: `d` 0 green, 1 blue, 2 black, 3 double black; `u` rating is a guess; `ok` confirmed
  against the resort's list; `bb` blue-black; `c` the European or Japanese colour class; `z` zone; `lit` night skiing;
  `end` the run really ends away from any lift (`real_ends`).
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
  Slides). Directions show it as a walk.
  From a run, `["trail:A", "trail:X", "hike"]` starts at the point of A nearest X's top, and
  `["trail:A (top)", "trail:X", "hike"]` at A's top: for runs that start one after another along a ridge (James Peak at
  Powder Mountain), where the nearest point lies partway down A and the walk would cross the steep side.
- `two_way_lifts` in a resort config marks a lift that carries skiers both ways (Zermatt's Rote Nase). OpenStreetMap's
  `oneway=no` counts too, except with `oneway:conditional=yes @ winter` (Kappl's Alblittbahn: one-way in winter).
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
- Two runs, `["trail:A", "trail:B"]`: for a run whose top stops short of the run it leaves from (2026-11-18). A run's
  bottom: `["trail:A (bottom)", "trail:B" | "<lift> (base)"]`.
- Config `links` that name a lift which no longer exists crash the build: remove the link.
- `path_joins` joins the end of a run on foot to a footpath that passes it without touching it:
  `"path_joins": [{"run": <way>, "at": [lon, lat], "reason": "...", "source": "..."}]`, `at` being the end of the run. The
  build stops when the run has no end within 15 m of the place, when no footpath on the map passes within 15 m of that
  end, or when the two differ by more than 5 m in height. First used for Gobba di Rollin at Zermatt, which is reached on
  foot from the station; a `"hike"` link would draw a straight walk down the cliff.
- `drop_joins` takes out a ski join the build made up and that is not there on the mountain (down a cliff, across a
  valley), so that a rebuild does not bring it back (`tools/join_edits.py`):
  `"drop_joins": [{"ends": [[<way>, [lon, lat]], [<way>, [lon, lat]]], "reason": "...", "source": "date and resort map"}]`.
  Each end is the OpenStreetMap number of a run or lift there and the place, within 15 m, in either order. It is applied
  last, so no rule makes the join again, and takes only the join meant (another of the same runs over 5 m further off
  stays). The build stops when a join is not found (take the entry out if the build no longer makes it), when reason or
  source is missing, and when no way round is left. A way round goes over shown runs and lifts, gaps (up to 25 m, or up
  to 50 m on ground no steeper than a blue run) and joins with a level of their own, not over another steep join: draw
  or link the real way first. Where the app finds a way the build cannot see (a cut-across, a path climbed back), try it
  with `tools/check_lost_runs.mjs` and name it: `"way": "...", "needs": [<way>, ...]`. The build stops when a run in
  `needs` is gone or hidden. Where the resort's own map shows no way at all, `"no_way": <way>` (one of the two ends)
  leaves that run on the map without directions; write it down with "no way: ..." in
  `tests/fixtures/connections/<id>.json` too. Runs hidden after the build (`tools/verify_exists.py`) are only seen by
  `tools/check_lost_runs.mjs`, so run it on the finished map. Only ski joins: a road or path is left out with `drop_ways`.
- `join_levels` gives a ski join its own level, for one that is a real way but harder than the terrain shows:
  `"join_levels": [{"ends": [...], "level": 3, "reason": "...", "source": "..."}]`, with ends, reason and source as in
  `drop_joins`, and level 1 to 3. The build writes it on the join (`d` on the `x` edge). Directions that judge joins by
  the terrain (#657) count the harder of the two, on the way down only. An app without that change ignores the level:
  the build stops while `src/routing.js` beside it does not read it. **A pushed map is live at once, so also wait for the
  release that carries the change.** It replaces the nameless one-point trails and short
  guess pieces written into live copies by hand.
- `real_ends` ["run name" or "#<way>"] lists runs that really end away from any lift (a village, a bus stop). They get
  `end: 1` in `resort.json`, for the app to say "No lift from the end of this run" (the app does not read it yet). Each
  needs its reason and source under the same name in `dead_end_notes`. That key alone does not mark a run: it also
  explains ends that are only a gap in our map. The build stops when the run is gone or does lead to a lift.
- An unnamed OpenStreetMap run is named in `links` by its way id: `"trail:#1479259464 (bottom)"`, `"trail:#1479259463"`
  (2026-12-15, Gulmarg, whose in-bounds runs have no names). Give a name with `way_names` instead only when the resort's
  own map gives one.
- Outlined glades are drawn as a line from their highest to lowest point; loop trails get a longer reach (220 m) when
  joining the network.
- `build_data.py` turns automatic ski joins that climb into short walks (≤20 m) or drops them, joins outline glades only to
  the nearest run they can be skied from or onto, and joins run ends lying on another run (2026-11-23).
- `tools/check_connections.py <ids|--all>` moves the way `src/routing.js` does and lists
  runs no lift reaches, dead ends, loose ends, overshoots, lift ends with no run, lifts outside the network, long made-up
  joins and uphill "ski" joins; `tests/connections*.test.js` fails on anything new beyond each resort's allow-list in
  `tests/fixtures/connections/<id>.json`.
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
- `info_places: "offices"` (2026-12-22): of OpenStreetMap's information points (`tourism=information`) only tourist
  offices and visitor centres become places; walking guideposts, boards and maps are left out (Galibier-Thabor had 139).
  Without the key every named information point is a place, as before. Say why in `info_places_note`.

## Only what the resort itself shows (existence check, 2026-11-20)

The owner found a lift and runs at Sunday River (Merrill Hill II and runs toward it) that are not on the resort's map.
The rule: **nothing is shown that the resort itself does not show.** `tools/verify_exists.py <id> <osm>` runs
after `build_zones.py` and marks `hide: reason` on runs and lifts in resort.json; the app leaves hidden ones off the
map, out of search, labels, on-trail detection and directions (lift tracking still knows them). Rules:
- a run on the resort's list (`ok`) or under `confirm` in the official json is shown;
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
