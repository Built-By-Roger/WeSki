# Forêt Blanche : Vars/Risoul (foret-blanche-vars-risoul)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**194 runs (100 named, 128.0 km), 38 lifts. 3 things to look at.**

- **LOOK**: 52 runs on the resort's list are not on the map  
  ACCES RISOUL, ACCES VARS, Aigles, BABY ECRINS, BERARDIE, BLANCHONS, CABRETTES, CABRIS, CEMBROS, CHEMIN DES ECUREUILS, CLAPIER, CLAUX, CORNICHE INFERIEURE, CORNICHE SUPERIEURE, CRETES, CRETES DE PATEGOUS, CROCUS, Chardons, Coqs, Cote belle, Cotes de berge, ECRINS, Epervier, Espace Initiation, Florins, HEUREUX, Hysope, L'ETERLOU, L'EYSSINA, LA FAISANDIERE, LES ECUREUILS, Lac, MELEZES, MOUREE, OLYMPIQUE INF, OLYMPIQUE SUP, PATEGOUS (stade), PLANS, Pinatiaux, Plane, Plate de la Nonne, Pre du bois, RESINIERE, ROCHETTE (stade), Route à Carlos, SAGNES, SIBIERES, STADE DE VITESSE, STADE SLALOM TETRAS, (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: change from the previous build: lifts 39 -> 38  
  fewer lifts or named runs than before: compare before pushing
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top ski 69 m; None top walk 170 m; Pelinche top ski 41 m; Caribou bottom walk 164 m; Les Plans top ski 41 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  La Banane (1472150529, 877 m): hidden by hand: unmarked off-piste couloir from the Pic de Chabrières (OpenStreetMap ski route); not drawn or named on the resort's 2026-27 piste map and not on the bulletins; L'entonnoir (1472150528, 751 m): hidden by hand: unmarked off-piste couloir from the Pic de Chabrières (OpenStreetMap ski route); not drawn or named on the resort's 2026-27 piste map and not on the bulletins; (no name) (606260691, 221 m): unnamed piece, not on the resort's list, leads nowhere
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 3, run uphill: 1, stub: 4
- info: the resort's outline relation/17247901 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  179 on the list, 159 matched, 2 corrected from OpenStreetMap
- pass: lifts on the resort's list: 33 of 33 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 202 of 202 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
