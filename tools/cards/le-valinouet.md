# Le Valinouet (le-valinouet)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**39 runs (34 named, 28.0 km), 5 lifts. 3 things to look at.**

- **LOOK**: 9 runs on the resort's list are not on the map  
  La Dany, La Deschênes, La Machette, La Okami, La Sans-Nom, La So-So, La Yéti, Le Bras Louis, Secteur Crook (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  La Ruisseau 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  La Gautier top ski 61 m
- info: audit: run climbs: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  36 on the list, 69 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 6 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
