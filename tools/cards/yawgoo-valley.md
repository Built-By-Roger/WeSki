# Yawgoo Valley (yawgoo-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS RI_Statewide_D22 (gaps filled from MA NE CMGP Sandy Z19 A4 2015, MA NE CMGP Sandy Z19 2013, 10 m national elevation model (1/3 arc-second)).

**13 runs (10 named, 2.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5880893 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs yawgoo-valley
