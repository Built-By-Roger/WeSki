# Bergbahnen Disentis (bergbahnen-disentis)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**83 runs (30 named, 34.8 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Val Segnas 17 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Salins top ski 128 m; Cungieri bottom walk 198 m; Coligiaziun vest top ski 42 m; Cungieri bottom walk 54 m; Schneemangel-Ausstieg top walk 59 m; Val Segnas bottom ski 115 m; Segnas bottom ski 226 m; Acletta ski 46 m
- info: audit: flat black: 2, lift missing: 1, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 83 of 83 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (bergbahnen-disentis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bergbahnen-disentis
