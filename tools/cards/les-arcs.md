# Les Arcs (les-arcs)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**650 runs (126 named, 193.8 km), 78 lifts. 6 things to look at.**

- **LOOK**: 9 runs have a moved line against the live map; 8 must go back  
  #1347298560: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.43 -> 0.30: the new line follows the slope worse (the two signals disagree); joins changed: run:La Forêt; Bois de Saule: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; Bois de Saule: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; joins changed: run:Bois de Saule; Bois de Saule: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; joins changed: run:Bois de Saule; Bois de Saule: tree run (no visible cut):  (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 4 ratings changed against the live map  
  Coqs: rating 0 -> 1 with no source and date in the official json "changes"; Muguet: rating 2 -> 1 with no source and date in the official json "changes"; Secret: rating 1 -> 2 with no source and date in the official json "changes"
- **LOOK**: 11 shown runs rated by guess  
  (no name), Route des Espagnols
- **LOOK**: 1 new lifts to review (no listed run at the top, or no listed terrain at the bottom)  
  Télévillage (199575254, gondola, 712 m): no run on the resort's list reaches its bottom
- **LOOK**: 1 runs climb more than 12 m  
  Arandelières 15 m
- **LOOK**: change from the previous build: runs 600 -> 650, named 128 -> 126  
  fewer lifts or named runs than before: compare before pushing
- info: 12 joins made automatically (look at the longest ones on the map)  
  La Forêt bottom ski 43 m; Marsupilami bottom ski 71 m; La Forêt top ski 43 m; None bottom ski 41 m; Barmont bottom ski 42 m; Clapet bottom ski 41 m; Violettes bottom walk 200 m; Bois de Saule bottom ski 65 m; Bois de Saule bottom ski 39 m; None top ski 119 m; None top ski 41 m; None bottom ski 222 m
- info: 12 run pieces hidden (not on the resort's list and not a link)  
  Ninja (1484821624, 614 m): hidden by hand: a blue line in OpenStreetMap from the Grand Col chair top north to the Vallée de l'Arc; only Grand Col (red) and Refuge (black) leave that top on the resort's map, and the resort's list has no Ninja; Ninja (1484821622, 264 m): hidden by hand: a blue line in OpenStreetMap from the Grand Col chair top north to the Vallée de l'Arc; only Grand Col (red) and Refuge (black) leave that top on the resort's map, and the resort's list has no Ninja; Ninja (1484821
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 2, no rating: 15, run climbs: 1, run missing: 6, stub: 36
- pass: ratings checked against the resort's own list  
  89 on the list, 142 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 45 of 45 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 662 of 662 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
