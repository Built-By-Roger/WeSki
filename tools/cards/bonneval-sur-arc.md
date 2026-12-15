# Bonneval-sur-Arc (bonneval-sur-arc)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**53 runs (26 named, 20.6 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Boarder cross
- info: audit: no rating: 3
- info: the resort's outline relation/4664783 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (bonneval-sur-arc: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bonneval-sur-arc
