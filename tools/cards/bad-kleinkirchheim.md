# Bad Kleinkirchheim (bad-kleinkirchheim)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**141 runs (48 named, 69.0 km), 27 lifts. 4 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  16/a Priedröfabfahrt, Talabfahrt Kaiserburg *, Talabfahrt Sonnwiesen, Übungshang Bach, Übungshang Sonnleitn, Übungshang St. Oswald, Übungshang Star (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 140 of 142 run pieces  
  not reachable: ['Ski- und Rodelweg Wöllaner Nock']
- **LOOK**: 1 runs climb more than 12 m  
  Priedröfabfahrt 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Priedröfabfahrt bottom walk 65 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (754062570, 141 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 7, run climbs: 3, run missing: 1, stub: 2
- info: change from the previous build: runs 143 -> 141, km 69.1 -> 69.0
- pass: ratings checked against the resort's own list  
  68 on the list, 63 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
