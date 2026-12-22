# Nakiska (nakiska)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**80 runs (70 named, 34.1 km), 6 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Lower Elbow, Sweetgrass, Upper Elbow (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 named runs are hidden on one plain-text source  
  Upper North Axe, Bearspaw
- info: 4 joins made automatically (look at the longest ones on the map)  
  Whoop-Up bottom ski 66 m; Rabbit Track top ski 39 m; None top ski 101 m; Turbo Traverse ski 247 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1325579196, 868 m): OpenStreetMap: backcountry, no name (not a resort run); Upper North Axe (1325579197, 511 m): hidden by hand: not on the resort's 2025 or 2026 trail maps or its trail list, and no public lift reaches its top (checked 2026-11-24, and on the 2026 map 2026-12-22); Bearspaw (1325579198, 360 m): hidden by hand: not on the resort's 2025 or 2026 trail maps or its trail list, and no public lift reaches its top (checked 2026-11-24, and on the 2026 map 2026-12-22); (no name) 
- info: audit: run climbs: 2
- info: same counts as the previous build
- info: the resort's outline relation/4080380 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  71 on the list, 107 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 4 of 4 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 84 of 84 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
