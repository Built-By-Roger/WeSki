# Les Deux Alpes (les-deux-alpes)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**362 runs (84 named, 111.6 km), 43 lifts. 4 things to look at.**

- **LOOK**: 57 runs on the resort's list are not on the map  
  ACCES 1800, ACCES 2 ALPES, ACCES BELVEDERE, ACCES FUNICULAIRE, ACCES LAUZE, ACCES LUTINS, ACCES PETITE AIGUILLE, ACCES SAGNES, ACCES THUIT-CRETES, ACCES TOURA 2600, ACCES VALLEE BLANCHE, ACCES VILLAGE, ACCÈS BOSQUETS, AIGUILLES ROUGES, BELLE ETOILE, BELLECOMBE 1, BELLECOMBE 2, BELLECOMBE 3, BELLECOMBE 4, BELLECOMBE 5, BRECHE, CHAMPAME, COTE, COTE BOREL, COTE BRUNE STADE DE SLALOM, COTE ROUGE, COURBE, CRETES, DEVERSOIR, DIABLE 2, ECRINS, ESPACE D'APPRENTISSAGE 3200, ESPACE D'APPRENTISSAGE DES BOSQUETS, ESPACE D'APPRENTISSAGE DES COOLIDGES, ESPACE D'APPRENTISSAGE DES CRETES, ESPACE D'APPRENTISSA (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1586547052: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.68 -> 0.56: the new line follows the slope worse (the two signals disagree); #643886884: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 74 m at most, more than 70 m (it may be the next run); joins changed: run:Demoiselles (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 ratings changed against the live map  
  Baucé: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: 1 runs climb more than 12 m  
  Signal 14 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Gours top ski 46 m; unnamed#159 ski 68 m
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  (no name) (644381160, 60 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1535759722, 48 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (660937149, 43 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (660937148, 36 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1587566671, 15 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1421709561, 14 m): OpenStreetMap
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 2, run climbs: 1, run missing: 4, steep green: 2, stub: 14
- info: change from the previous build: runs 378 -> 362, km 112.3 -> 111.6
- pass: ratings checked against the resort's own list  
  172 on the list, 118 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 38 of 38 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 369 of 369 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
