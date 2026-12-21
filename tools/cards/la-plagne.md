# La Plagne (la-plagne)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**365 runs (152 named, 201.0 km), 87 lifts. 4 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Croes, Jarsey (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #668712478: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #644064019: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Levasset, run:Quillis (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 8 shown runs rated by guess  
  (no name), Départ MMV, Retour Lagrange Vacances - Aspen, Retour MMV, Stade de slalom Belle Plagne, Stade de slalom Dahu, Stade de slalom Plan Leschaux
- **LOOK**: change from the previous build: runs 361 -> 365, named 158 -> 152, km 202.5 -> 201.0  
  fewer lifts or named runs than before: compare before pushing
- info: 9 joins made automatically (look at the longest ones on the map)  
  None top ski 142 m; None bottom ski 44 m; Retour Lagrange Vacances - Aspen bottom ski 131 m; None top ski 91 m; None bottom ski 86 m; Belle Plagne bottom ski 53 m; Les Laines bottom ski 44 m; Stade de slalom Dahu ski 89 m; Stade de slalom Borseliers ski 148 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  Charmettes (317190375, 614 m): hidden by hand: an off-piste freeride line in OpenStreetMap above Plagne Aime 2000; not a run on the resort's list or map; (no name) (1192844355, 522 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (669189284, 483 m): OpenStreetMap: backcountry, no name (not a resort run); La Vallée de la Mort (668301881, 453 m): hidden by hand: an off-piste freeride line in OpenStreetMap beside the Colorado chair; the resort's orange line there is its C
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 4, no rating: 13, run climbs: 3, run missing: 2, stub: 9
- pass: ratings checked against the resort's own list  
  130 on the list, 201 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 66 of 66 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 374 of 374 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
