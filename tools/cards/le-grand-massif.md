# Le Grand Massif (le-grand-massif)

Built 2026-12-20 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**313 runs (133 named, 169.5 km), 67 lifts. 5 things to look at.**

- **LOOK**: lifts on the resort's list: 48 of 64 on the map  
  MISSING: TELEDEBUTANT, TK CHATEAU, TS LINDARS, TAPIS PRE, TC DES GRANDES PLATIERES, TK BALACHA, TELEBENNE, TS GERATS, TK LA FORET, TK VERET, TSD TETE DES SAIX, TAPIS LOUVETEAU, TELECORDE DE L'AIRON, TC KEDEUZE, TK CRETES, TAPIS DES CRETES. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 7 runs have a moved line against the live map; 6 must go back  
  #1149541101: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Opale; #1024821159: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.17 -> 0.03: the new line follows the slope worse (the two signals disagree); joins changed: run:Combe; #1485621018: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Chamois; #1024798735: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Sairon; #1257186312: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidenc (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Cascades 28 m
- **LOOK**: change from the previous build: runs 331 -> 313, named 136 -> 133, km 175.8 -> 169.5  
  fewer lifts or named runs than before: compare before pushing
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sarbotte bottom ski 41 m; Sarbotte top ski 41 m; None bottom ski 49 m; None bottom ski 41 m; None top walk 53 m; Labérieu bottom walk 244 m; None bottom ski 69 m
- info: 22 run pieces hidden (not on the resort's list and not a link)  
  Sarbotte (142964928, 2598 m): hidden by hand: a walking path in the resort's bulletin (PEDESTRIAN), not a ski run; the 2026-27 piste map draws no run there; ancien Piste rouge Velarge (1353052961, 2535 m): hidden by hand: a former run (OpenStreetMap: 'ancien'), not on the 2026-27 piste map nor in the bulletin; Sarbotte (242533437, 428 m): hidden by hand: a walking path in the resort's bulletin (PEDESTRIAN), not a ski run; the 2026-27 piste map draws no run there; (no name) (1353052960, 294 m): O
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 1, no rating: 9, run climbs: 4, run missing: 4, stub: 8
- info: the resort's outline relation/5994258 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  128 on the list, 163 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 335 of 335 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
