# Queyras - Molines/Saint-Véran (queyras-molines-saint-veran)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**42 runs (30 named, 29.7 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/6345907 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8439, 44.699, 6.903, 44.7266] to [6.8376, 44.6916, 6.9093, 44.7311]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (queyras-molines-saint-veran: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs queyras-molines-saint-veran
