# Courchevel – Méribel (courchevel-meribel)

Built 2026-12-15 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**580 runs (204 named, 290.0 km), 102 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Ourson, Sapins (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Stade de Slalom Emile Allais
- **LOOK**: 1 runs climb more than 12 m  
  Altipôle 28 m
- info: 23 joins made automatically (look at the longest ones on the map)  
  Villages bottom ski 193 m; Chandon bottom walk 191 m; None top ski 41 m; Julie top ski 166 m; Ibex top walk 148 m; None top ski 74 m; Roches Grises top walk 200 m; None bottom ski 47 m; None top ski 63 m; Mur bottom ski 38 m; Cave des Creux bottom ski 51 m; Altipôle top ski 68 m; Praméruel bottom walk 152 m; Jardin d'Enfants bottom walk 98 m; Mouflon ski 26 m; unnamed#35 ski 266 m; Combe de Tougnète ski 20 m; Crêtes ski 114 m; unnamed#343 ski 26 m; Rassemblement cours de ski ski 15 m; Mur ski 273 m; Praméruel ski 295 m; Jérusalem ski 194 m
- info: 15 run pieces hidden (not on the resort's list and not a link)  
  (no name) (565825437, 1034 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (565826878, 951 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1059067756, 380 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31091709, 150 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (670605000, 69 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1470056673, 57 m): unnamed piece, not on the re
- info: 11 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 5, lift missing: 2, no rating: 3, run climbs: 1, run missing: 7, stub: 7
- info: change from the previous build: runs 578 -> 580, named 202 -> 204, km 288.8 -> 290.0
- pass: ratings checked against the resort's own list  
  166 on the list, 248 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 83 of 83 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 595 of 595 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
