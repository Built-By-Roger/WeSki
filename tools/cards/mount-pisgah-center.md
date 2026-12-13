# Mount Pisgah Ski Center (mount-pisgah-center)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS 2014_New_York_Clinton_Essex_Lake_Champlain_QL2_LiDAR (gaps filled from NY FEMA R2 Northeast 2017, 10 m national elevation model (1/3 arc-second)).

**7 runs (7 named, 1.9 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-pisgah-center
