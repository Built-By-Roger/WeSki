# Isola 2000 (isola-2000)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**63 runs (47 named, 52.1 km), 19 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Acces Chalets Mercantour, Front de Neige (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Avenue bottom ski 76 m; Chevrette bottom walk 137 m; Combe ski 122 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Levant (OpenStreetMap freeride line) (1201701723, 1308 m): hidden by hand: OpenStreetMap's way 1201701723 (piste:name Levant, freeride) down the Combe slope from the Grande Combe drag top: the resort's printed map (V10 2023-24 and its 2026-27 reprint) draws only the blue Combe there and no route, and the bulletin's Levant is a green piste elsewhere (Grande Combe bottom to the Belvédère top)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: the resort's outline relation/3545221 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  47 on the list, 66 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 19 of 19 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
