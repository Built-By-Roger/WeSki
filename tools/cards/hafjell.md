# Hafjell (hafjell)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**141 runs (24 named, 38.3 km), 17 lifts. 2 things to look at.**

- **LOOK**: 11 runs on the resort's list are not on the map  
  Backyard, Bukkespranget, Døldatraversen, Frontyard, Isas Hytteløype, Kringelåsløypa, Lunnstaden, Lystraversen, Seterløypa, Skicross, Snowklypa (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 202 of 204 run pieces  
  not reachable: ['unnamed#50', 'unnamed#56']
- info: 15 joins made automatically (look at the longest ones on the map)  
  None top walk 132 m; None top ski 59 m; None top ski 132 m; None bottom ski 44 m; None top walk 154 m; None top ski 112 m; None bottom ski 94 m; None top ski 94 m; AUDI Ski Run top walk 183 m; None bottom walk 212 m; None bottom ski 189 m; unnamed#45 ski 223 m; unnamed#44 ski 161 m; unnamed#52 ski 218 m; unnamed#197 ski 183 m
- info: 63 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1348790324, 1424 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (681753172, 1161 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (266638236, 1094 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1349289647, 1060 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (658381872, 1023 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (658381881, 736 m): OpenStreetMap: backcountry, no na
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 1, no rating: 4, run climbs: 1, stub: 2
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Magic carpet); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  27 on the list, 19 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
