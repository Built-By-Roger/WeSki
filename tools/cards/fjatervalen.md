# Fjätervålen (fjatervalen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (10 named, 8.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Pingvinen, Pulkabacke/Målgång
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pulkabacke/Målgång bottom ski 152 m; unnamed#21 ski 91 m
- info: audit: no rating: 3, steep green: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.9576, 61.9332, 12.9964, 61.9416] to [12.948, 61.9232, 13.006, 61.9477]
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs fjatervalen
