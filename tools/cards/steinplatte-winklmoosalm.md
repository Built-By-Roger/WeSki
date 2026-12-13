# Skigebiet Steinplatte Winklmoosalm (steinplatte-winklmoosalm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**83 runs (8 named, 40.1 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Skiroute Seegatterl bottom ski 195 m; Skiabfahrt nach Seegatterl Parkplatz top ski 78 m; Skiabfahrt nach Seegatterl Parkplatz ski 227 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1354284075, 754 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1359076493, 204 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 3, no rating: 5, run climbs: 2, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: reachable from the base: 85 of 85 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs steinplatte-winklmoosalm
