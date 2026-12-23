# Estació d'esquí i muntanya Vallter 2000 (estacio-d-esqui-i-muntanya-vallter-2000)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**37 runs (20 named, 14.2 km), 9 lifts. 3 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  El Bosquet, L'Esquirol, Pala del Clot, Tartera-Puig dels Lladres (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Canal de la regalèssia 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  El Xalet bottom ski 44 m
- info: audit: run climbs: 2, stub: 1
- info: same counts as the previous build
- info: the resort's outline relation/7811657 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  23 on the list, 44 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
