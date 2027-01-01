# Mt. Baker (mt-baker)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**60 runs (36 named, 27.5 km), 10 lifts. 1 things to look at.**

- **LOOK**: 8 runs on the resort's list are not on the map  
  7/8 Road, 8 to 5, Bobcat, Chair 2 Access, Holiday, Hoofers, Little Red Riding Hood, Roly Poly (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 named runs are hidden on one plain-text source  
  Chair #5 Chutes and Cliffs
- info: 1 joins made automatically (look at the longest ones on the map)  
  Expresso ski 32 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  (no name) (386884581, 1296 m): OpenStreetMap: backcountry, no name (not a resort run); Chair #5 Chutes and Cliffs (386884327, 650 m): hidden by hand: OpenStreetMap line through the area the 2026-27 trail map marks 'Extreme danger zone / danger cliffs' beside Chair 5; not a run on the resort's map; (no name) (386884403, 487 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (386882330, 463 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (386884486, 418 m):
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  46 on the list, 51 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 68 of 68 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
