# Ski Cooper (cooper)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_COUTAML_D24 (gaps filled from CO_CONMGaps_D24, CO_ParkFremontCuster_2018_C21, CO_SanLuisJuanMiguel_2020_D20, CO_WestCentral_2019_A19, CO Central Western 2016, 10 m national elevation model (1/3 arc-second)).

**63 runs (62 named, 37.2 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cooper
