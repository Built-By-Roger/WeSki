# Feldberg (feldberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**64 runs (21 named, 22.9 km), 20 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Wolfsgrübleweg
- info: 4 joins made automatically (look at the longest ones on the map)  
  Zeigerabfahrt top ski 47 m; Wolfsgrübleweg walk 119 m; unnamed#3 ski 59 m; unnamed#18 ski 48 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  (no name) (35830933, 1720 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (25187419, 487 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (26652148, 436 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (35830934, 173 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (717273330, 60 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (716825046, 59 m): OpenStreetMap: backcountry, no name (not a re
- info: audit: no rating: 11, run missing: 1, stub: 2
- info: the resort's outline relation/8997548 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.0008, 47.8453, 8.0405, 47.8679] to [7.9818, 47.8189, 8.0472, 47.8725]
- pass: reachable from the base: 72 of 72 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs feldberg
