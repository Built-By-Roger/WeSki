# Χιονοδρομικό Κέντρο Καρπενησίου, Karpenisi Ski Center (karpenisi-center)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (1 named, 6.9 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 15 shown runs rated by guess  
  (no name), Sympetheriako Peak
- **LOOK**: 1 runs climb more than 12 m  
  Sympetheriako Peak 20 m
- info: audit: no rating: 18, run climbs: 1
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (karpenisi-center: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs karpenisi-center
