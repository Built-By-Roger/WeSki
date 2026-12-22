# Panorama Mountain (panorama-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**174 runs (134 named, 105.7 km), 10 lifts. 3 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Funnel, Grice Paddy, Pod's, Sidebocks, Skyway (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- **LOOK**: 4 runs climb more than 12 m  
  Laresser Lane 16 m; Madson's Mile 12 m; Campbell's Canyon 15 m; Outback Ridge 55 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 46 m; Stumbock's ski 8 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (48572339, 468 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (777349956, 228 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (48836241, 57 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (819989107, 37 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 15, run climbs: 6, stub: 1
- info: change from the previous build: named 132 -> 134, km 104.8 -> 105.7
- pass: ratings checked against the resort's own list  
  143 on the list, 215 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 4 ratings changed against the live map
- pass: reachable from the base: 178 of 178 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
