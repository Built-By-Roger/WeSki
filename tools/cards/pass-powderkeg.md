# Pass Powderkeg ski (pass-powderkeg)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**25 runs (25 named, 9.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- info: the resort's outline relation/5450140 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-114.4619, 49.5972, -114.4424, 49.6092] to [-114.4699, 49.5888, -114.4355, 49.6137]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pass-powderkeg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pass-powderkeg
