# Queyras - Aiguilles (queyras-aiguilles)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**5 runs (3 named, 4.0 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  La Roumane
- **LOOK**: reachable from the base: 3 of 5 run pieces  
  not reachable: ['La Roumane']
- info: audit: dead end: 1, lift missing: 1, no rating: 2
- info: the resort's outline relation/4522185 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8588, 44.7718, 6.8788, 44.78] to [6.8525, 44.7577, 6.9081, 44.7845]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (queyras-aiguilles: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs queyras-aiguilles
