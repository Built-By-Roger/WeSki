# Beidahu Ski Resort, 北大湖滑雪度假区 (beidahu)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**73 runs (45 named, 58.9 km), 18 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 21 ratings changed against the live map  
  D29: rating 1 -> 0 with no source and date in the official json "changes"; D27: rating 1 -> 0 with no source and date in the official json "changes"; D10: rating 1 -> 0 with no source and date in the official json "changes"; D16: rating 1 -> 0 with no source and date in the official json "changes"; D28: rating 1 -> 0 with no source and date in the official json "changes"; D25: rating 1 -> 0 with no source and date in the official json "changes"; D26: rating 1 -> 0 with no source and date in the official json "changes"; 阳光大道: rating 1 -> 0 with no source and date in the official json "changes"; D17: rating 1 -> 0 with no source and date in the official json "changes"; D18: rating 1 -> 0 with 
- **LOOK**: 15 shown runs rated by guess  
  (no name), 林海雪原, 连接道
- info: 5 joins made automatically (look at the longest ones on the map)  
  直9 bottom ski 62 m; D4 bottom ski 120 m; D23 bottom ski 250 m; D27 walk 62 m; D29 ski 12 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  D23 (1564657044, 641 m): hidden by hand: a run still being built; the resort's map draws it grey dashed as under construction; (no name) (1245451199, 154 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 23, steep green: 3
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  31 on the list, 31 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
