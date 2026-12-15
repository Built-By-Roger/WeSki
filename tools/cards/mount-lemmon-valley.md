# Mount Lemmon Ski Valley (mount-lemmon-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS AZ_BrawleyRillito_2018_D19 (gaps filled from AZ_PimaCounty_2021_B21, AZ Eastern PimaCO 2015, 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 6.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/3187217 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-110.7842, 32.4393, -110.7757, 32.4505] to [-110.7963, 32.4348, -110.7697, 32.455]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-lemmon-valley
