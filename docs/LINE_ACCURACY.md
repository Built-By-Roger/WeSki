# Line accuracy: are the runs drawn where they are?

The check against aerial photos (2026-11-20), the two ways to correct a line (`shift_m`, `way_pts`), and the downhill check.

## Aerial photo check

`tools/align_trails.py <id> <naip|swiss|ign|at|gsi>` looks across every run every 10 m on aerial photos (USGS NAIP
Plus for the USA; NAIP's plain service timed out, and its ArcGIS export widens the box unless the picture has the box's
shape in degrees, which once shifted every photo by up to 200 m), marks open ground (light, smooth) against forest
(dark, textured), and follows the middle of the cut strip down the run (Viterbi path, smooth, prefers staying near the
drawn line; any strip counts the same, so a wide slope next door does not win). Reports how far the drawn line is from
the strip and the run's width. Options: `--only traced|all|names`, `--test` (moves each line 50/100/150 m sideways and
measures how well it comes back), `--debug DIR` (picture per run: photo, open ground green, other runs yellow, drawn
line red, found line cyan), `--write` (moves hand-drawn `extra_trails` in the config), `--widths` (saves widths to
`tools/widths/<id>.json`; `build_zones.py` puts them on the runs as `w`; the app's "on this run" check uses them).
Photo cells are cached in `$ALIGN_CACHE`.
- The tool reads the answer to every picture it asks for: it stops at a refusal (401, 403, 429), asks once more after a
  server error or no answer, never keeps a square with a hole (black reads as forest) and ends with "MISSING PHOTOS".
  A run under a missing square was not looked at. With `--only all` it also loads both ends of every lift.
- **No cut on the photo can mean "built after the photo".** Compare the photo's year with the resort's own news page
  before writing such a run down as doubtful (Sölden 22, opened November 2025, photo of 2022/2023).
- **The tool can be blind.** One brightness for the whole mountain separates forest from open ground; when it comes out
  too high, hardly any strip is found though the lines are right (Zauchensee: 1 of 81). Few strips found: look at the
  whole mountain by eye, in squares of about 1.5 km with the lines drawn on them.
- **To read a position off a photo by eye** use `python3 tools/dev/map_picture.py <id> out.jpg x0 x1 y0 y1 --layers ...`:
  photo, laser ground, laser surface and official map for Austria, `ign` for France, `gsi` for Japan, with our lines and
  a metre grid. Never stretch one photo between two corners of a box: our maps are turned by up to about 2 degrees, so
  points read from such a picture are 7 to 34 m off. The tool looks up every pixel on its own, and
  `tools/test_map_picture.py` checks that a dot at a known lift station shows up within 1 m of it.
- **US and Swiss photos may be downloaded** (owner, 2027-01-01, after both hosts' terms were read that day): one picture at a
  time, at least 2 seconds apart, and the run stops at the first refusal. They were paused on 2026-12-24 because
  `imagery.nationalmap.gov` refuses its robots.txt (403). The USGS says its map services and data are in the public domain
  with "no restrictions"
  (https://www.usgs.gov/faqs/what-are-terms-uselicensing-map-services-and-data-national-map); swisstopo allows commercial
  use with the source named and asks for moderate use, no bots "with high query intensities"
  (https://www.geo.admin.ch/en/general-terms-of-use-fsdi).
- Safety rules for `--write`: only with clear evidence (strip found on 60% of the run, forest on both sides); never
  more than 70 m (beyond that it can be the neighbouring run); never onto a strip that is already another mapped run;
  never for glades or tree runs (their nearby strips are other runs).
- **Laser pictures show what crowns hide** (Austria, basemap.at: ground and surface). A narrow lane or a track that looks
  like closed forest on the photo shows there. A line may also be moved on them (2026-12-27) when all of this holds:
  (a) the ground shows one continuous built track and the surface an open lane over it; (b) the track starts and ends
  where our run does, or joins the same runs; (c) our line has no cut or track under it in either picture or on the
  photo; (d) the resort's own map does not speak against it (same side of the lift, same order of junctions) and no other
  shown run lies on that track; (e) the move is 100 m at most. Then the usual comparisons. First case: Nassfeld 78.
- **A run drawn over a pond** (snowmaking ponds are often newer than the line and the laser pictures) is always looked at
  against the resort's current map. With a written exception (map address, date and reason in the `why` of its `way_pts`
  entry) it may be led round the shore, also over open ground and further than 100 m: at least about 10 m from the shore,
  over no water, bank or building, on the side and to the join the resort's map shows. Afterwards no directions may cross
  the pond. First case: Hahnenkamm 3c (2026-12-28).
- Measured: OpenStreetMap runs at Stowe sit 2 to 11 m from the middle of their strip. A line moved 50 m comes back to
  within about 5 to 20 m; at 100 to 150 m in a dense trail network it can latch onto a neighbour.
- Limits: above the treeline, on open bowls and in glades there is no strip, so nothing is checked there (reported as
  weak evidence). The photo is summer and may predate a new run. The 1 m terrain we use is bare earth (trees removed),
  so it shows cut runs only faintly; a first-return LiDAR surface would show them like the photo but needs point-cloud
  tools that are not installed (pip is blocked).

## Corrections made at the first 50 mountains (2026-11-20)

- **Whole-map offset.** `align_trails.py <id> <src> --shift` (OpenStreetMap runs only) tries every shift up to 36 m and
  reports the share of run points on open ground. Ten maps sat clearly beside their cut runs and now carry `shift_m`
  [east, north] in the config (`build_data.py` moves every OSM point; config lon/lat points are not moved): Bretton Woods
  [15,-3], Loon [15,0], Mohawk [-18,3], Pats Peak [-15,3], Ragged [-15,0], Bolton [-12,3], Ski Sundown [-12,-3],
  Geto [12,3] (taken out again, see below), Cannon [0,9], Hunter [-6,9]. Median distance from the strip after: 2-6 m (before 3-15 m). Shifts of 6 m
  or less were left alone (within the photos' own accuracy). Bolton's terrain file had to be padded (it is made from the
  built extent, which the shift widened).
  **Before setting a `shift_m`, look at roads and lift stations** (2026-12-27): the test only compares light with dark ground.
  At Ski Juwel it chose 9 m west although OpenStreetMap was right; roads and stations showed it at once.
  Geto's [12,3] was wrong as well and is taken out: two of the three such shifts checked so far were wrong (Wildkogel's is
  right). The quickest test is the building roofs: move the outlines until their edges meet the roof edges on the photo.
  Then ask two sources that are no photo (`tools/bulk/us-map-shifts.md`): `python3 tools/tree_offset.py <id>` compares the lines with the map's own tree
  cover, needs no download, and is a pointer only (the tree data can sit about 12 m off in one region); and 1 m laser ground, where runs that go across the slope
  lie on a bench. **All the US shifts listed above were wrong**, with those of Attitash, Butternut, Whitecap and Wildcat: they are taken out again, map by map.
  Points in the config that were drawn beside shifted lines go back with the map.
- **Single runs.** `--write --osm` puts a corrected OSM line in the config as `way_pts` {way id: {pts, len, why}};
  `build_data.py` keeps the way's end nodes and refuses if the way's length no longer matches. `--force ids` for runs
  checked by eye beyond 70 m. Of 83 flagged runs, 16 were clearly drawn in forest beside their strip and were moved
  (Brundage Centennial Lane and To Bear, Catamount Toni Matt, Copper Iron Mask, La Plagne Dérochoir, Mammoth Ralphie's,
  The Wall, Center Bowl, Mount Snow Pat's Pitch, Pizol Prodboden, Stratton Main Line, Sugarbush Lower Moonshine (see below), Vail
  Sun Up Catwalk, Windham Upper Wall ST, plus hand-drawn Hunter Gramercy Park, Mad Box, Bucky's Run, Madison Square
  and Ragged Home Run). Sugarbush Lower Moonshine's move is not in its config or on the live map (checked 2026-12-20):
  the line is OpenStreetMap's, 48 m beside a strip another mapped run already follows, and the fit would move it up to
  78 m, past the 70 m limit, so it is left as it is. The rest are open bowls, meadows (Austria), sagebrush (Park City's open south faces are not runs:
  never move Park City lines onto open ground), or above the treeline, and were left alone. Vail Cloud 9 - Lower was
  moved and put back (the moved line climbed). Breckenridge Goodbye Girl's strip turned out to be Mach 1: left alone.
- **Downhill check.** `node tools/check_downhill.mjs [ids] [--json out]` walks every run from its higher end on the
  built terrain and lists runs climbing more than 12 m. `node tools/fit_terrain.mjs <id> <osm ids> [--trim] [--write]
  [--pic DIR]` finds the nearest line that never climbs (shortest path on 5 m cells, climbing costs a lot); `--trim`
  cuts a hand-drawn run to its highest point and the lowest point after it; it refuses a line that slides onto another
  mapped run. Fitted: Keystone's eight hand-drawn Outback and bowl runs (The Windows had started 120 m below its gate),
  Copper Boulderado, Mammoth Reds Lake Run, Park City The Chutes and Lite's Out, and OSM Cannon The Saddle, Tignes
  Génépy and Vallons de la Sache, Zermatt Hohtälli. Still listed (12 to 40 m, left alone): Park City One Hundred Turns
  and Fantasy Ridge (the photo shows them on their strips; ridge runs), Pine Cone Ridge (hike), Heavenly Sky Chute (no
  safe fit), Zermatt's small rises, SkiWelt 87a (its fit is the Almbahn line).
- `tools/dev/fmt_config.py` rewrites configs with each [lon, lat] on one line; run it after any tool writes a config.

## Automatic checks for hand-check fixes (owner's decision, 2026-12-15)

`tools/line_checks.py` (tests: `tests/line-checks.test.js`) makes hand fixes to a map safer. A person still decides; the
checks stop the changes that went wrong before (a line moved onto the next run, a summit that shifted, a run hidden on
one document's word, a rating changed from a blurry picture). `python3 tools/line_checks.py all <id> --before <live
resort.json> [--cut <scores>]` runs all five and exits 1 on a failure. `tools/pipeline.py` keeps the previous map
(`<work>/<id>.live.resort.json`, from the R2 copy on disk: run `node tools/maps_r2.mjs pull <id>` first so it is the
live one) and puts the results on the score card; a failed height gate also stops the push with `--r2`.

1. **Height gate.** The rebuilt map's `summary.top` and `summary.base` against the previous live map of the same
   mountain (both measured on the map's own LiDAR). More than 25 m apart fails, with both numbers and, when
   `sources.terrain` changed, a note that the maps are not from the same LiDAR. The resort's advertised heights are never
   compared: marketing numbers are not trusted over LiDAR. Usual causes: a different terrain survey, a box that now
   takes in a higher or lower point, a lift or run that moved.
2. **Two sources before a named run is hidden.** In `tools/official/<id>.json`, `hide` takes
   `{"Run": {"reason": "...", "sources": ["resort run list 2026-27", "trail map PDF"], "kind": "not_on_list"}}`. A named
   run is hidden for "not on the resort's list" only with two different sources (trail map, interactive map data such as
   Intermaps, the resort's own list). With one, `verify_exists.py` keeps it drawn (faded, labelled "not on the resort's
   trail map"), prints `run kept: ...` and the score card flags it. Each hidden run carries `hide_src` (its sources) in
   resort.json. `kind` other than `not_on_list` (`private`, `closed`, `duplicate`) needs no second source. Entries
   `"way <id>"` (one piece of a doubled line) are not named runs. The old plain-text form (`"Run": "reason"`) still hides,
   as one source written into the reason, and the card lists those; `--strict-hide` (or `WESKI_STRICT_HIDE=1`) draws
   them. Use the structured form for every new hide.
3. **Moved-line review.** For every run whose line differs from the live map by 3 m or more:
   `python3 tools/align_trails.py <id> <naip|swiss|ign|at|gsi> --review <live resort.json> --debug DIR --json cut.json`
   scores the old and the new line on the aerial photo (the **photo-cut score**: share of the line, every 10 m, on a
   visible cleared strip at least 4 m wide with forest within 160 m on both sides; open bowls score 0) and saves one
   picture per run, old line left (red), new line right (cyan), same photo, open ground green, other runs yellow.
   `line_checks.py moves <id> --before <live> --cut cut.json` keeps a move only if all of this holds, else the line goes
   back: the score rises by at least 0.05; no point moved more than 70 m; no extra climb (more than 2 m more than the
   old line, the check of `check_downhill.mjs`); the same joins (the other runs and lifts touching each end within 12 m);
   and the fall-line score (how well the line follows the slope: cosine between travel and downslope direction on
   stretches over 3 degrees) falls by no more than 0.10. Two signals must agree: the visible cut and the fall line.
   A run with no photo has no score, so its move has no evidence and is sent back for a person. A **split** is not a
   move: when the new line is only part of the old one and the rest of the old line is still drawn by other runs
   (`split_ways`, where a run changes name part way down), it is kept and the card names the runs that now carry
   the rest, with a note when that part is now rated easier (the resort's trail map must show it). A run cut short
   with nothing left on the rest of its old line is still checked as a move. Measured limits: a run on a
   wide slope scores on the slope, not its own strip, and a smoothed line found from the photo can score lower than a
   good OpenStreetMap line (Stowe's Townhouse: 0.94 to 0.69), so a lower score means "look", not "the photo is right".
   **Narrow forest tracks:** the score cannot see a track a few metres wide. Such a track may be followed with a written
   exception (scores and reason in the `why` of its `way_pts` entry) when it is visible as one continuous track on the
   enlarged photo, no other shown run lies on it, and neither the steepest 30 m nor the climb gets worse. A worse
   steepest or climb is explained by where it sits, or the piece stays. The check itself stays as strict as it is.
   **Old line in closed forest:** when the old line lies in closed forest and the new one in the only clear lane beside it,
   the steepest 30 m may rise by up to 1 degree and the climb by up to 0.3 m, as long as no limit for the run's own level
   is crossed (green 20 degrees, blue 27) and the figure stays under what makes the run one level harder. The scores,
   both figures and the reason go into the `why`. A score that rises too little, or not at all (shade, bushes, a
   narrow track), is no obstacle either, when the old line lies in trees and the lane is seen as one continuous strip on
   the enlarged photo. Each such case is listed in the check's record. Anything beyond that needs its own written exception.
4. **Tree runs (glades, narrow, overhung; no visible cut): never moved on photo evidence.** A run counts as a tree run
   with `glade`, a name with glade, woods, trees, forest, wald, bois, gully or chute, or a place in a `run_order` list.
   "Chute" and "gully" name a run's shape, not its trees, and many eastern chutes are ordinary cut trails: a run marked
   only by one of those two words counts as a tree run only while the photo-cut score of its new line is below 0.6. With a
   clear cut under the new line it gets the ordinary checks above (owner, 2026-12-22; Holiday Valley's Chute, 0.11 to 0.88).
   `moves` sends every photo-based move of one back ("no visible cut"). Use **neighbour order** instead. From the
   resort's trail map (not to scale) write, in the resort config, one list per group of side by side runs:
   `"run_order": [{"area": "Spruce Peak glades", "source": "2026-27 trail map", "runs": ["A", "B", "C"], "anchors": ["A", "C"],
   "starts": {"B": "Sensation Quad"}, "ends": {"B": "Home Run"}}]`. `runs` are left to right as a skier looks downhill;
   `anchors` are the runs and lifts with a clear cut that fix the order; `starts` and `ends` say which lift (top or bottom
   station within 60 m) or run (line within 40 m) each begins and ends at. `line_checks.py order <id>` compares the runs
   at five shared heights and reports `wrong order against X`, `does not start at X`, `does not end at X`, the gap
   between the two neighbours, and a run missing from the map. A tree run may move only if it was in the wrong order or at the wrong
   start or end, and only into the gap between its correct neighbours; then `moves` keeps it only when the new line is in order. Otherwise
   keep the line and flag "no visible cut". By hand (not automated): reading the order and the start and end off the trail
   map, choosing the gap's centre, and checking the line against the terrain (the fall line and the gully, not the trees).
5. **Ratings.** A changed rating (live map against rebuilt) needs an entry in the official json `changes`:
   `{"run": "X", "from": 1, "to": 2, "source": "resort piste report", "date": "2026-12-15", "method": "list|feed|pdf-text|intermaps|eye"}`.
   One without source and date fails. A rating read by eye from a picture (`"method": "eye"`) counts only with a second
   independent read, `"first_read_by": "...", "second_read": {"to": 2, "by": "...", "date": "..."}`: a second reviewer
   subagent given only the picture crop (not the first reading) and asked for the symbol of each run; it must agree with
   `to`, else the run keeps its old rating (never easier on an unclear reading). When the resort publishes colour totals
   put them in the official json as `"totals": {"green": 20, "blue": 30, "black": 15, "double black": 3}` (`red` and
   `black` for the colour scheme, with `"scheme": "colour"`): the card compares them with the map's named shown runs
   and flags a colour off by more than 2 or 10%. Resorts count runs differently from OpenStreetMap's pieces, so a
   mismatch means "look at the list", not "the map is wrong".

## Checking a map against the resort's own data (2026-12-15, #487)

Three steps, each a tool, tests in `tests/line-compare.test.js`. The resort's own published data wins over
OpenStreetMap; the tools only report, they never hide, move or re-rate anything.

**1. Snapshot: `python3 tools/resort_snapshot.py take <id>`** saves what the resort publishes today to
`tools/official/<id>.snapshot.json`: every run with name, rating, open or closed, area, and coordinates where the
source gives them; and for each source its address, the date, whether it was read, and why not if not. Sources per
mountain are in `tools/official/snapshot_sources.json` (`--source kind:arg` for a one-off); the stored rating list
(`tools/official/<id>.json`) is always added last, so a mountain with no live source still gets a snapshot.
- `mtnpowder:<id>[+<id>]`: the resort's trail report feed (Alterra resorts). Trail lists today: 61+62 Palisades,
  60 Mammoth, 6 Steamboat, 5 Winter Park, 49 Deer Valley. Weather only: 67, 68, 51, 55, 69, 63, 64.
- `les3vallees:<valley>[+<valley>]`: the live piste list on les3vallees.com (Courchevel, Méribel, Val Thorens, Orelle).
- `geojson:<file>`: lines someone was given or drew (`accuracy_m` per file; `"picture": true` for positions read off
  a drawn trail map, which are then used for order only).
- `intermaps:<map>`: written, but not used. See the rule below.
- **The rule for reading a site: its robots.txt decides**, read first, with the User-Agent `weski-build`
  (`node tools/dev/robots.mjs <host>`, in a command of its own; it says STOP when the site names Claude or Anthropic
  and closes anything to them, or when robots.txt could not be read; a robots.txt that sends on to the same site with or
  without "www" is followed by `fetch_allowed.mjs`, one that sends on to another site is a stop). Our own notes come before that: both tools look the address up in
  `tools/bulk/own-site-opened.md` and the check records first and hold when a note speaks of a refusal; read the note, and
  add `--note-read` only when it leaves the site open (`node tools/dev/site_notes.mjs <address or id>` shows them alone,
  also by mountain). Fetch each page, map or leaflet with
  `node tools/dev/fetch_allowed.mjs <https address> <file>`: it compares the whole address, folder and file name
  included, with robots.txt of the site with and without "www", and refuses a closed one. A path it
  closes is not fetched and the source is recorded as skipped with the reason; so is any 401, 403 or 429. Never a
  browser User-Agent. Found 2026-12-15: `winter.intermaps.com` closes `/*/` (its `/<map>/data` and grid files), and
  `courchevel.com` closes `/api/` (its Lumiplan data), so neither is read; `mtnpowder.com/feed` and the les3vallees.com
  pages and PDFs are open. `--permission "who, when"` records a written permission from the site's owner and is the
  only way past a closed path. **No source that may be read gives run coordinates today.**
- Closed is not gone: a closed run is saved as closed and compared like any other.

**2. Comparison: `python3 tools/line_compare.py run <id>`** grades each named run's rating and position and writes
`tools/bulk/results/confidence/<id>.json`. What a position is compared with depends on what the resort's data is:
- **Surveyed coordinates** (a feed or file with real coordinates, accuracy 30 m or better): metres. The drawn line is
  sampled every 20 m; it agrees when it stays within max(15 m, 1.5 x the source's accuracy) of the resort's line. First
  the whole feed is tested for one common shift (a feed in another datum moves every run the same way: that is the
  feed, not our lines, and is reported once). A line that lies on the resort's line for a different run is reported as
  that ("on the line of X").
- **A picture trail map** (or coordinates worse than 30 m): never distances. Trail maps are drawn in perspective and
  not to scale. Only order: for each run and each neighbour within 300 m, which side the neighbour is on going
  downhill. That relation survives any smooth stretching of the picture; a mirrored picture flips every pair, which
  is detected and undone. One neighbour on the wrong side flags the run.
- **Tree and glade runs** have no visible cut and often no reliable feed line: judged by neighbours' order (the
  `run_order` lists above) and the resort map's shape, never moved onto a photo strip.
- **No resort positions** (every mountain today): the map's own evidence. Aerial-photo width found on 60% or more of
  the run, or a hand trace with its source, and no climb over 12 m, is good evidence; no photo evidence is "not
  checked", not "wrong".
- Problems it lists (`problems`, also printed): a run shown that the resort does not list; a rating easier than the
  resort's; a run the resort shows that the map hides or lacks; a resort run that is only a second name on another
  line; a line off the resort's, or on another run's. Closeness is never listed as a reason to merge, move or hide.
- Two runs of one name with different ratings (Palisades Tahoe has two Rock Gardens, blue and double black): the
  comparison says so and asks for a look. To rate one of them on its own, `way_ratings` {OpenStreetMap way id: level}
  with `way_ratings_note` in the official json.

**3. Confidence per run.** High: the resort lists it, the rating is the resort's (stored list and today's snapshot
agree), and the position has good evidence. Low: not on the resort's list, drawn faded (`unof`), a rating that is a
guess or easier than the resort's, or a position that disagrees. Medium: everything else, with the reason written out
(usually "no photo evidence"). The table for the 20 most-skied mountains: `tools/bulk/results/confidence/README.md`
(`python3 tools/line_compare.py table`).
