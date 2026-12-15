# Skiareál Klínovec (skiareal-klinovec)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**66 runs (25 named, 29.1 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Jáchymovská Freeride II. 15 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Lyžařská cesta top ski 51 m; None bottom ski 44 m; Lyžařská cesta ski 165 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (55797343, 281 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (327110074, 240 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (55797349, 226 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, no rating: 1, run climbs: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Za Prahou
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 69 of 69 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiareal-klinovec
