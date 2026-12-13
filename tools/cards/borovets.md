# Borovets (borovets)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**52 runs (22 named, 38.2 km), 14 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Sitnyakovo Royal Residence Ski Way 13 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 119 m; None top walk 125 m
- info: audit: no rating: 3, run climbs: 2
- info: the resort's outline relation/10622878 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [23.5717, 42.2048, 23.6154, 42.269] to [23.5655, 42.1995, 23.6269, 42.2735]
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs borovets
