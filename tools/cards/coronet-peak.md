# Coronet Peak (coronet-peak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**47 runs (37 named, 22.7 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  The Chimney 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Kaiser Ski Conveyor (bottom) ski 135 m
- info: audit: run climbs: 1
- info: the resort's outline relation/6451819 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [168.7271, -44.9308, 168.7506, -44.9139] to [168.7167, -44.9354, 168.7597, -44.9092]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 47 of 47 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs coronet-peak
