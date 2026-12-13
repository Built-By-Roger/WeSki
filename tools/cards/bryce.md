# Bryce (bryce)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VA_NorthernShenandoah_2020_D20 (gaps filled from VA_West_Chesapeake_Bay_Watershed_Lidar_2017_B17, VA Shen-Multi-Haz 2014, VA FEMA R3 Northeast 2016, 10 m national elevation model (1/3 arc-second)).

**12 runs (12 named, 4.4 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5881007 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bryce
