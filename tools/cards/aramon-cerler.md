# Aramón Cerler (aramon-cerler)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**123 runs (73 named, 65.4 km), 19 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Cibollés, Puentet, Snowpark (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Nou Fonts bottom ski 44 m; Nou Fonts top ski 44 m; Debutante Ampriu ski 6 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1288018681, 51 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1516572290, 27 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1580010773, 24 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1580010772, 15 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 11
- info: same counts as the previous build
- info: the resort's outline relation/2927134 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Telecabina Benasque - Cerler
- pass: ratings checked against the resort's own list  
  85 on the list, 120 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 19 of 19 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 127 of 127 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
