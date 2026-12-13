# 高鷲スノーパーク, Takasu Snow Park (takasu-snow-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**20 runs (13 named, 16.9 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 84 m; unnamed#19 ski 12 m
- info: audit: no rating: 3
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (takasu-snow-park: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs takasu-snow-park
