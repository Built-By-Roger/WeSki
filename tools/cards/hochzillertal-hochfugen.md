# Hochzillertal-Hochfügen (hochzillertal-hochfugen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**175 runs (30 named, 80.7 km), 34 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 74 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1145433771, 1567 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1145433641, 1274 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1145433769, 1240 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1138005720, 681 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1138005718, 584 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 2, stub: 5
- info: the resort's outline relation/5675207 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.7492, 47.2412, 11.8768, 47.292] to [11.7409, 47.2364, 11.901, 47.2973]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 180 of 180 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochzillertal-hochfugen
