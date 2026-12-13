# Super Besse (super-besse)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**132 runs (67 named, 59.1 km), 37 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1, run missing: 1, stub: 1
- info: the resort's outline relation/3545070 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [2.805, 45.5028, 2.8574, 45.5539] to [2.7976, 45.4978, 2.8731, 45.5603]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 132 of 132 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (super-besse: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs super-besse
