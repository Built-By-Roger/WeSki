# Montagnes de Lans (montagnes-de-lans)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**47 runs (27 named, 24.9 km), 12 lifts. 3 things to look at.**

- **LOOK**: 30 runs on the resort's list are not on the map  
  L'EDELWEISS, L'HIRONDELLE, L'OURS, L'OURSONNE, LA COMBE FANGEAT, LE BELVEDERE, LE FAON, LE LIEVRE, LE LIEVRE BAS, LES BARTAVELLES, LES CHAMOIS, LES CHAMOIS BAS, LES CHEVREUILS, LES CHEVREUILS BAS, LES ECUREUILS, LES ETERLOUS, LES FURETS, LES GELINOTTES, LES GENTIANES, LES GENTIANES BAS, LES GENTIANES BLEUES, LES GENTIANES MILIEU, LES MARMOTTES, LES MARTAGONS, LES MELEZES, LES OURSONS, LES OURSONS BAS, LES PERDRIX, LES SORBIERS, LES TETRAS (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Combe Oursière 16 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (674081362, 44 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (678579457, 42 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (204162652, 18 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (331655154, 16 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 1, no rating: 4, run climbs: 1, stub: 1
- info: change from the previous build: runs 50 -> 47, km 25.1 -> 24.9
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  57 on the list, 45 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 51 of 51 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
