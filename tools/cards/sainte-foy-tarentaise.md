# Sainte-Foy Tarentaise (sainte-foy-tarentaise)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**49 runs (26 named, 26.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Retour Bataillettaz bottom walk 135 m
- info: audit: stub: 2
- info: the resort's outline relation/5502698 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8897, 45.5702, 6.9337, 45.5916] to [6.8832, 45.5632, 6.9409, 45.6011]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sainte-foy-tarentaise
