# Le Grand Massif (le-grand-massif)

Built 2026-12-21 by tools/pipeline.py. Terrain: reused from the work folder.

**313 runs (136 named, 169.5 km), 67 lifts. 2 things to look at.**

- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Cascades 28 m
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sarbotte bottom ski 41 m; Sarbotte top ski 41 m; None bottom ski 49 m; None bottom ski 41 m; None top walk 53 m; Labérieu bottom walk 244 m; None bottom ski 69 m
- info: 22 run pieces hidden (not on the resort's list and not a link)  
  Sarbotte (142964928, 2598 m): hidden by hand: a walking path in the resort's bulletin (PEDESTRIAN), not a ski run; the 2026-27 piste map draws no run there; ancien Piste rouge Velarge (1353052961, 2535 m): hidden by hand: a former run (OpenStreetMap: 'ancien'), not on the 2026-27 piste map nor in the bulletin; Sarbotte (242533437, 428 m): hidden by hand: a walking path in the resort's bulletin (PEDESTRIAN), not a ski run; the 2026-27 piste map draws no run there; (no name) (1353052960, 294 m): O
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 1, no rating: 9, run climbs: 4, run missing: 4, stub: 8
- info: change from the previous build: named 133 -> 136
- info: the resort's outline relation/5994258 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  131 on the list, 169 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 64 of 64 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 335 of 335 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
