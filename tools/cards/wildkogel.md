# Wildkogel (wildkogel)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**167 runs (34 named, 69.9 km), 21 lifts. 4 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  10 Braunkogel - Ganzeralm, 14a Skiweg Bramberg, 14b Skiweg: Smaragdbahn Mitte - Bramberg, 14b Smaragdbahn Mitte - Bramberg Talabfahrt, 2 Pfeifferköpfl Berg - Wildkogelbahn Berg, 32 Pfeiferköpfl (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 ratings changed against the live map  
  Pfeifferköpfl ("Autobahn"): rating 0 -> 2 with no source and date in the official json "changes"
- **LOOK**: reachable from the base: 165 of 170 run pieces  
  not reachable: ['unnamed#167', 'unnamed#168', 'unnamed#169', 'unnamed#2', 'unnamed#3']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Skiweg und Rodelbahn "Neuhaus" bottom walk 90 m; 14b-Talabfahrt Bramberg bottom ski 126 m; Skiweg und Rodelbahn "Neuhaus" ski 98 m; unnamed#51 ski 130 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (127683525, 49 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1472464058, 27 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1472464059, 21 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 7 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, steep green: 1
- info: change from the previous build: runs 168 -> 167, km 70.0 -> 69.9
- info: the resort's outline relation/15023775 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  26 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
