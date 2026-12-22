# Le Lioran (le-lioran)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**118 runs (47 named, 44.9 km), 19 lifts. 4 things to look at.**

- **LOOK**: 9 runs on the resort's list are not on the map  
  AIGUILLON, BOIS DE VEYRIERE, CH NEIGE DEBUTANT, CH NEIGE MOUFLETS, CHAMP PRAT DE BOUC, DUJON N°5, LES CRETES, MICHEL DUJON N°6, STADE FAGEOL (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 11 of 17 on the map  
  MISSING: TAPIS DEBUTANTS, TELEBABY PRAT BOUC, TPH PLOMB CANTAL, TS MASSEBOEUF, TS ROMBIERE, TSD DU PLOMB. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1569135313: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1552303562: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.67 -> 0.37: the new line follows the slope worse (the two signals disagree) (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 123 -> 118, named 52 -> 47, km 46.4 -> 44.9  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  Piquet bottom ski 48 m; Piquet top ski 54 m; Piquet bottom walk 117 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  La Combe (366092413, 633 m): hidden by hand: an OpenStreetMap off-piste line; the resort's bulletin and piste map show no run here (checked 2026-12-22); Hors piste de l'ancienne piste de la Variante (1427734604, 376 m): hidden by hand: an OpenStreetMap off-piste line; the resort's bulletin and piste map show no run here (checked 2026-12-22); Mur des Alpins (88280100, 203 m): hidden by hand: an OpenStreetMap off-piste line; the resort's bulletin and piste map show no run here (checked 2026-12-22)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, stub: 6
- pass: ratings checked against the resort's own list  
  50 on the list, 66 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 122 of 122 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
