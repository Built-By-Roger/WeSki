# Großarltal-Dorfgastein (groarltal-dorfgastein)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**116 runs (39 named, 54.6 km), 20 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Skiweg
- **LOOK**: 1 runs climb more than 12 m  
  Gletscherabfahrt 36 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Familienabfahrt Mühlwinkel top ski 72 m; Roslehenalm bottom ski 55 m; Familienabfahrt Gruberwaldweg ski 73 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Wengerhochalmbahn - Talstation (173342330, 870 m): OpenStreetMap: private
- info: audit: lift missing: 1, no rating: 1, run climbs: 2, stub: 2
- pass: reachable from the base: 117 of 117 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs groarltal-dorfgastein
