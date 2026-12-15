# ChangBaiShan International (长白山) (changbaishan-international)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**27 runs (24 named, 20.0 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: audit: no rating: 2
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (changbaishan-international: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs changbaishan-international
