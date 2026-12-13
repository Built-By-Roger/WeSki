# Zillertal Arena (zillertal-arena)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**284 runs (82 named, 125.8 km), 55 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  52 15 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Skiweg Zell am Ziller top ski 57 m; Skiweg Zell am Ziller bottom ski 41 m; Skiweg Zell am Ziller top ski 58 m; Skiweg Zell am Ziller bottom ski 58 m; None bottom ski 160 m; 55b bottom ski 44 m; None top ski 84 m; Skiroute Isskogel Talstation ski 39 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1358100887, 727 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1473348425, 198 m): OpenStreetMap: backcountry, no name (not a resort run); Skiweg Zell am Ziller (558399858, 194 m): OpenStreetMap: private; (no name) (1473359402, 59 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1, run climbs: 1, run missing: 1, stub: 5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 288 of 288 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs zillertal-arena
