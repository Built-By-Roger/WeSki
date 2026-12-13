# Queyras - Haut-Guil (Abriès) (queyras-haut-guil-abries)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**56 runs (21 named, 25.5 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 55 of 56 run pieces  
  not reachable: ['Les Marmottes']
- **LOOK**: 1 runs climb more than 12 m  
  Drayette 13 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  Rousine top walk 74 m; Valpreveyre bottom ski 42 m; Valpreveyre top ski 42 m; Rousine bottom ski 131 m
- info: audit: run climbs: 1, stub: 4
- info: the resort's outline relation/4522202 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.926, 44.769, 6.9642, 44.8187] to [6.9193, 44.7645, 6.9795, 44.8241]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Auche, Combettes
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs queyras-haut-guil-abries
