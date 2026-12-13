# Saint-Luc - Chandolin (saint-luc-chandolin)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**106 runs (44 named, 59.9 km), 16 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 105 of 106 run pieces  
  not reachable: ['34 - Bisses']
- info: 6 joins made automatically (look at the longest ones on the map)  
  Prilett bottom walk 110 m; Funiculaire bottom walk 90 m; Itinéraire Roua top walk 125 m; Village Chandolin bottom ski 148 m; Illhorn ski 12 m; Minigliss Village Chandolin (bottom) ski 148 m
- info: audit: flat black: 3, run climbs: 1, stub: 2
- info: the resort's outline relation/5976698 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.5898, 46.2169, 7.6588, 46.2639] to [7.5833, 46.2045, 7.6675, 46.2684]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (saint-luc-chandolin: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs saint-luc-chandolin
