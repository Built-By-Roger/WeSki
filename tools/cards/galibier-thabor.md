# Galibier-Thabor (galibier-thabor)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**243 runs (90 named, 129.6 km), 34 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Lutins top ski 53 m; Lutins bottom ski 53 m; Myosotis bottom walk 161 m; Églantiers top ski 47 m; Moulin Benjamin ski 16 m; Neuvache ski 4 m
- info: audit: no rating: 10, stub: 22
- info: the resort's outline relation/5731035 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.414, 45.1362, 6.5369, 45.1898] to [6.4076, 45.1237, 6.5435, 45.1971]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 243 of 243 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs galibier-thabor
