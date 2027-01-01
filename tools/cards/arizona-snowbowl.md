# Arizona Snowbowl (arizona-snowbowl)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**55 runs (50 named, 22.9 km), 8 lifts. 2 things to look at.**

- **LOOK**: 10 runs on the resort's list are not on the map  
  Big Spruce, Fort Valley Glades, Frontier, Jeep Trail, Larry's Line, Little Spruce, Mo's Bowl, North Rim Glades, Round Up, Sunset Boulevard (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: runs 56 -> 55, named 51 -> 50, km 23.1 -> 22.9  
  fewer lifts or named runs than before: compare before pushing
- info: 5 joins made automatically (look at the longest ones on the map)  
  Chipmunk Chase top ski 87 m; Upper Sundance top ski 88 m; Ship Rocks top ski 89 m; Big Bowl top walk 248 m; Ship Rocks ski 354 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Old Hart Prarie Liftline (868878243, 180 m): hidden by hand: on neither the resort's run list nor its trail map
- info: the resort's outline relation/3187211 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  64 on the list, 76 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 56 of 56 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
