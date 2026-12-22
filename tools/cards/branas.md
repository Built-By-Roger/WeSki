# Branäs (branas)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**76 runs (46 named, 30.3 km), 33 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Sidvinden 13 m
- info: 9 joins made automatically (look at the longest ones on the map)  
  Skidväg top ski 85 m; Skidväg Björnen top ski 143 m; Skidväg Räven top ski 64 m; Skidväg bottom ski 170 m; Skidväg bottom ski 104 m; Skidväg Vargen top ski 56 m; None bottom ski 203 m; unnamed#2 ski 202 m; Lilla Amundsbacken ski 19 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1309419736, 524 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1309419733, 459 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1309419734, 441 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1481776002, 200 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, run climbs: 1, run missing: 1, stub: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  42 on the list, 56 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 80 of 80 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
