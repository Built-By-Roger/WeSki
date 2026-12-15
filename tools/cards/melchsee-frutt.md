# Melchsee-Frutt (melchsee-frutt)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**71 runs (17 named, 31.8 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1
- info: the resort's outline relation/9202821 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.2583, 46.7503, 8.2974, 46.8047] to [8.2473, 46.7458, 8.3066, 46.8095]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 71 of 71 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (melchsee-frutt: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs melchsee-frutt
