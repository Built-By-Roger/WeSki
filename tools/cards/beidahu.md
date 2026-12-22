# Beidahu Ski Resort, 北大湖滑雪度假区 (beidahu)

Built 2026-12-22 by tools/pipeline.py. Terrain: not rebuilt (--checks-only).

**73 runs (45 named, 58.9 km), 18 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 15 shown runs rated by guess  
  (no name), 林海雪原, 连接道
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  D23 (1564657044, 641 m): hidden by hand: a run still being built; the resort's map draws it grey dashed as under construction; (no name) (1245451199, 154 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 23
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  31 on the list, 31 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
