# Gresse en Vercors (gresse-en-vercors)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**20 runs (19 named, 14.4 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  L'Olagnière 12 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (gresse-en-vercors: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gresse-en-vercors
