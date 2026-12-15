# US trail-map ratings: resume note (lane A)

Branches (pushed, preview only): `claude/ratings-us-1` (whitefish-mountain, mt-hood-meadows, mt-bachelor);
`claude/ratings-us-2`, stacked on us-1 (sun-valley-bald-mountain, lutsen-mountains, loveland-basin, monarch-mountain).
New batches continue on `claude/ratings-us-2` (or a later stacked branch).

## Done
See the branches above. Loveland: 2022 map read for legibility, 2025 cross-checked; blue/green from label colour.

## Skipped, and why
- stevens-pass: DONE (map is page 2 of skimap 30425; 28 names unrated: reference-only names, no symbol; Lower Terminal not found on the map, left unrated).
- tamarack: DONE (18 names unrated: no symbol / not found on the map).
- kirkwood-mountain: DONE (the skimap list's first map 43196 is the summer bike map; used winter map 38415).
- three-summits (The Summit at Snoqualmie, skimap 194): DONE (West/Central/East maps only: Alpental is its own mountain with its own rating file, so its names stay out of three-summits' notes, otherwise the build widens the area; East Peak unrated; names without symbols unrated).
- mount-rose-tahoe: DONE (low-resolution map: the 8 Chutes read single first, a zoom showed double; 14 names unrated; other single/double calls from this map were not individually zoomed).
- mount-bohemia: DONE (no legends on its maps; read 1/2/3 diamonds by eye; agreed with OpenStreetMap on 138 of 143; 4 runs read easier than OSM left unrated; 24 rated names not on our map left_untraced).
- lost-trail: DONE (2022 map, low resolution; 26 names unrated; Outlaw and Elk Basin read easier than OSM, left unrated).
- wolf-creek: reader left 67 of 175 names without rating symbols (not counted as checked). No better source (2026-12-15, see `ratings-apply-2026-12-14.md`): the chutes have only their area's EX mark on every map.
- snowbasin: skimap lists only summer maps. big-bear: only 17 runs on our map. buttermilk: resort feed empty.

- white-pass: DONE (44 rated, 0 disagree with OSM; 25 unrated incl. carpets/cat tracks; left_untraced Mahre Run, PCT, Rib Eye).
- cooper: DONE (41 rated, 0 disagree with OSM; 21 not on the resort map left unrated).
- montana-snowbowl: DONE (59 rated; BAM! read black vs OSM double, left `?`; Fox Trot not found; left_untraced Big Sky, Hell's Kitchen, Il Gornino).
- red-lodge-mountain: DONE (65 rated, 0 disagree with OSM; left_untraced 12; Bear Paw, HFNT, Hellroaring Traverse unrated).
- pebble-creek: DONE (47 rated; The Face, Rattlesnake, North Traverse read easier than OSM from line colour only, left `?`; left_untraced 3).
- sunrise-park: DONE (53 rated; Lupe's Rainbow and Thunder read easier than OSM, left `?`; Eclipse, Cyclone Alley etc unrated; left_untraced 12).
- beaver-creek-arrowhead-mountain: DONE (150 rated; Latigo-Upper read easier than OSM, left `?`; Stone Creek chutes unrated; left_untraced Gallagher Glade).

## Next
PAUSED by owner decision (all builders paused, work moved to the coordinator). Lookout Pass was read and checked (0 disagreements with OSM) but dropped unpushed: redo it first, it takes one pass (skimap area 482, map 37853).
SCOPE (coordinator): I keep the WEST (Rockies and west, plus Alaska); lane B has everything east of the Rockies, so skip eastern mountains (e.g. greek-peak-mountain, tenney-mountain, mount-abram, nub-s-nob).
Queue now (WEST only, no official file yet, by run count): lookout-pass, kelly-canyon, powderhorn, beaver-mountain, apache, cherry-peak, sipapu-and-summer, hoodoo, antelope-butte, nordic-valley-wolf-mountain, teton-pass, bluewood, then smaller western ones. (deer-mountain-village SD = east of the Rockies, lane B.)
The older line below is out of date.
then the rest of the US list biggest first.

## Method
`tools/skimap.py find/maps/get` -> `map_read.py tiles/sheet` -> one sonnet reader -> `notes` -> `pipeline.py <id> --no-index --no-cards`
-> `compare <id> /tmp/weski-pipe/<id>.osm` (look closely only at runs read EASIER than OSM) -> `names --write`
-> `left_untraced` for rated runs not on our map -> release helper (merge main, regenerate index/globe/cards, preview upload, full tests, push).
Check get_session rate_limit_info before each mountain; push after each.
