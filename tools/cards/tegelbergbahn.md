# Tegelbergbahn (tegelbergbahn)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**8 runs (4 named, 5.1 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 1, run missing: 1
- info: the resort's outline relation/19420827 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.752, 47.5569, 10.783, 47.575] to [10.7453, 47.552, 10.7939, 47.5795]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (tegelbergbahn: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tegelbergbahn
