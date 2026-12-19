# Εθνικό χιονοδρομικό κέντρο Βασιλίτσας (resort-epirus)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (14 named, 15.1 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Diaselo 162 m; Dasos 27 m
- info: audit: no rating: 1, run climbs: 3
- info: the resort's outline relation/3919299 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [21.069, 40.0416, 21.1035, 40.0725] to [21.0631, 40.034, 21.1093, 40.077]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (resort-epirus: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs resort-epirus
