# Dévoluy (devoluy)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**109 runs (61 named, 83.1 km), 23 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 108 of 109 run pieces  
  not reachable: ['Combe Ratin']
- **LOOK**: 4 runs climb more than 12 m  
  Mirages 16 m; Pied Gros 76 m; Combe Ratin 26 m; Hors-pistes du Blanchon 18 m
- info: audit: flat black: 2, no rating: 7, run climbs: 4
- info: the resort's outline relation/8012984 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [5.8861, 44.6364, 5.9335, 44.6913] to [5.84, 44.6279, 5.9402, 44.6959]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (devoluy: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs devoluy
