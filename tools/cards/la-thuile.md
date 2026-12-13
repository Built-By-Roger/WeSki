# La Thuile ski (la-thuile)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**145 runs (55 named, 75.5 km), 19 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 runs climb more than 12 m  
  Arnouvaz 14 m; Corellaz 26 m; Combemar 16 m; Raccordo Diretta-San Bernardo 44 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  19 top ski 117 m; Tre alta ( World Cup start) top walk 190 m
- info: audit: no rating: 5, run climbs: 6, stub: 3
- info: the resort's outline relation/5752851 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8824, 45.6752, 6.9546, 45.7152] to [6.8756, 45.6705, 6.9652, 45.7197]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 145 of 145 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (la-thuile: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs la-thuile
