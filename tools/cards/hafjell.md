# Hafjell (hafjell)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**141 runs (24 named, 38.3 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 202 of 204 run pieces  
  not reachable: ['unnamed#107', 'unnamed#19']
- info: 15 joins made automatically (look at the longest ones on the map)  
  None top ski 132 m; None bottom ski 44 m; None top walk 132 m; None top ski 59 m; None top walk 154 m; None top ski 112 m; None bottom ski 94 m; None top ski 94 m; AUDI Ski Run top walk 183 m; None bottom ski 189 m; None bottom walk 212 m; unnamed#82 ski 223 m; unnamed#81 ski 161 m; unnamed#21 ski 218 m; unnamed#202 ski 183 m
- info: 63 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1348790324, 1424 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (681753172, 1161 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (266638236, 1094 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1349289647, 1060 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (658381872, 1023 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (658381881, 736 m): OpenStreetMap: backcountry, no na
- info: audit: dead end: 1, flat black: 1, no rating: 4, run climbs: 1, stub: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.4416, 61.224, 10.5306, 61.25] to [10.4321, 61.2109, 10.5402, 61.2585]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hafjell
