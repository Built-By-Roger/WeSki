# Mijanès-Donezan (mijanes-donezan)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**18 runs (15 named, 10.0 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/3958409 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luges
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (mijanes-donezan: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mijanes-donezan
