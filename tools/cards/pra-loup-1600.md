# Pra-Loup 1600 (pra-loup-1600)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**154 runs (80 named, 73.7 km), 23 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Coqs (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 263 of 267 run pieces  
  not reachable: ['Fouines', "Hors Piste du Col d'Allos", 'Vallon de Chancelaye Hors Piste']
- info: 17 joins made automatically (look at the longest ones on the map)  
  Pouret Hors Piste bottom ski 41 m; Lac Hors Piste top ski 92 m; TSD6 Bergeries Hors Piste top ski 54 m; Bois Hors Piste bottom ski 72 m; None top walk 59 m; Fouines bottom ski 94 m; Hors Piste du Col d'Allos top walk 151 m; None top ski 53 m; Retour Clos Sorel Hors Piste bottom ski 188 m; Vallon du Pouret - Secteur Freeride walk 57 m; Grande Rouge - Freeride walk 117 m; Agneaux ski 11 m; Fouines - Bas ski 383 m; Chemin des Agneliers ski 25 m; unnamed#140 ski 109 m; unnamed#255 ski 12 m; Sources du Verdon ski 71 m
- info: 113 run pieces hidden (not on the resort's list and not a link)  
  Hors Piste du Col d'Allos (1415009651, 4368 m): hidden by hand: an off-piste (freeride) line or sector in OpenStreetMap on the La Foux d'Allos side; the resort's maps draw only the pistes there (TS Pouret with Génépy and Buse, Seregnier, Sources du Verdon); Vallon de Seregnier Hors Piste (1413123967, 1734 m): hidden by hand: an off-piste (freeride) line in OpenStreetMap; the resort's maps draw only its pistes, and the resort's own run pages name no such line; Vallon du Pouret - Secteur Freeride 
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 3, run climbs: 3, run missing: 5, stub: 1
- info: same counts as the previous build
- info: the resort's outline relation/19325185 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  50 on the list, 68 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 21 of 21 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
