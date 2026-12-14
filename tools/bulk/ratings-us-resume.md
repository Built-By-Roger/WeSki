# US trail-map ratings: resume note (lane A)

Branches (pushed, preview only): `claude/ratings-us-1` (whitefish-mountain, mt-hood-meadows, mt-bachelor);
`claude/ratings-us-2`, stacked on us-1 (sun-valley-bald-mountain, lutsen-mountains, loveland-basin, monarch-mountain).
New batches continue on `claude/ratings-us-2` (or a later stacked branch).

## Done
See the branches above. Loveland: 2022 map read for legibility, 2025 cross-checked; blue/green from label colour.

## Skipped, and why
- wolf-creek: reader left 67 of 175 names without rating symbols (not counted as checked).
- snowbasin: skimap lists only summer maps. big-bear: only 17 runs on our map. buttermilk: resort feed empty.

## Next
Stopped at the 5-hour limit (resets 04:50 UTC) while starting stevens-pass: map is skimap 30425 (2024 PDF, has a text layer); nothing of it is built yet. Start it again from `skimap.py get 30425`.
stevens-pass (skimap 190), tamarack, kirkwood-mountain, three-summits, mount-rose-tahoe, then the rest of the US list biggest first.

## Method
`tools/skimap.py find/maps/get` -> `map_read.py tiles/sheet` -> one sonnet reader -> `notes` -> `pipeline.py <id> --no-index --no-cards`
-> `compare <id> /tmp/weski-pipe/<id>.osm` (look closely only at runs read EASIER than OSM) -> `names --write`
-> `left_untraced` for rated runs not on our map -> release helper (merge main, regenerate index/globe/cards, preview upload, full tests, push).
Check get_session rate_limit_info before each mountain; push after each.
