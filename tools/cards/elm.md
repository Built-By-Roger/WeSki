# Elm (elm)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**91 runs (20 named, 27.4 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Talabfahrt Stalden bottom ski 45 m; Talabfahrt Stalden top ski 45 m
- info: audit: steep green: 1, stub: 3
- info: the resort's outline relation/9051526 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.126, 46.911, 9.1664, 46.9362] to [9.1194, 46.9008, 9.1729, 46.9407]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 91 of 91 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs elm
