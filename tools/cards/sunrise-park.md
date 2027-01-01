# Sunrise Park (sunrise-park)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**53 runs (50 named, 42.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: 13 runs on the resort's list are not on the map  
  Cartwheel Hill, Dez's, Eagle Feather, Easy Out, Going Home, Midway Alley, No Name, Power Line, Reggie's Run, Rooster Pass, Shorty, Sidewinder Glade, Sunshine (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Apache Pass bottom walk 186 m; Nastar bottom ski 64 m; None bottom ski 110 m; Aspen Trail bottom ski 106 m; Lodgeview top ski 104 m; Jackson's Alley ski 119 m
- info: audit: flat black: 1
- info: same counts as the previous build
- info: the resort's outline relation/3185443 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  62 on the list, 66 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
