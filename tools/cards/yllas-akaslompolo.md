# Ylläs Ski Resort, Äkäslompolo (yllas-akaslompolo)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**84 runs (37 named, 27.3 km), 16 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  Yhdysalareitti siirtymä bottom ski 217 m; Jokerin Niestajotos ski 97 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1378175508, 54 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1378175525, 51 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1378175506, 32 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1
- info: change from the previous build: runs 87 -> 84, km 27.5 -> 27.3
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  0 on the list, 52 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 87 of 87 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
