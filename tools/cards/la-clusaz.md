# La Clusaz (la-clusaz)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**142 runs (77 named, 95.4 km), 51 lifts. 5 things to look at.**

- **LOOK**: 40 runs on the resort's list are not on the map  
  Andran, Baby Flocon, Bergerie, Bergerie Variante, Bois, Candide Thovex, Champ Bleu, Choucas, Coeur du Village, Crintiaux, Crocus, Croix-Fry, Dahu, Ephemere, Ephémère, Etoile des Neiges, Etrivaz, Genepi, Genets, Grand Montagne, Guy Perillat, Juments 2000, La Source, Le Merle variante, Le Mur Edgar, Le Mur Jaune, Le Neve, Louveteau, Mur à Jules, P'tit Bossonnet, Papillons, Perce-Neige, Plan, Riffroids, Sorbiers Bleu, Sorbiers Rouge, Torchere, U'Fredy, Var, Veratres (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 37 of 40 on the map  
  MISSING: Flocons, Mélèzes, Neve. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 3 runs have a moved line against the live map; 2 must go back  
  #551649637: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #30247615: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Balme, run:L'Etrivaz, run:La Motte, run:Le Var (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 ratings changed against the live map  
  Grand Choucas: rating 1 -> 0 with no source and date in the official json "changes"; Le Dahu: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: change from the previous build: runs 146 -> 142, named 78 -> 77, km 96.1 -> 95.4  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 52 m; None bottom ski 52 m; unnamed#73 ski 148 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  Sapins (460403016, 481 m): hidden by hand: not on the resort's map: the slope between Stade and the Grand Choucas lift is drawn empty (2026-27 map, two readers); the piste bulletin does not list it; (no name) (30243061, 108 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (30243062, 99 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (258666883, 56 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (258666879, 49 m): 
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: run missing: 1, steep green: 1, stub: 1
- info: the resort's outline relation/5994241 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  113 on the list, 117 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 147 of 147 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
