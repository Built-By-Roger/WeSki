# Val Cenis (val-cenis)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**178 runs (62 named, 91.4 km), 32 lifts. 5 things to look at.**

- **LOOK**: 11 runs on the resort's list are not on the map  
  Aigle, Aumone, Blanchot, Cembros, Cugne, Hermine, Lac, Marmotte, Marmottons, Pont Noir, Stade (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 3 runs have a moved line against the live map; 1 must go back  
  #1156828275: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Le Mollard (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 ratings changed against the live map  
  La Forestière: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: change from the previous build: runs 185 -> 178, named 63 -> 62, km 93.3 -> 91.4  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  Aiglon top ski 62 m; None bottom ski 88 m; Villeneuve ski 3 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  Le lac (332832559, 1716 m): hidden by hand: ski route from the Met summit down to the Col du Mont Cenis: the resort's map draws no run there; (no name) (49916354, 523 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1335072508, 17 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 7, stub: 2
- pass: ratings checked against the resort's own list  
  62 on the list, 77 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 181 of 181 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
