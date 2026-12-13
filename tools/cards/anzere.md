# Anzère (anzere)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**159 runs (40 named, 36.1 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Les Masques supérieur
- info: 6 joins made automatically (look at the longest ones on the map)  
  None bottom walk 53 m; Chemin de Probon top ski 69 m; None bottom ski 71 m; None top ski 39 m; Les Rousses top ski 75 m; unnamed#127 ski 114 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1028116216, 81 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1, no rating: 2, overlap: 1, run missing: 1, stub: 5
- pass: reachable from the base: 160 of 160 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (anzere: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs anzere
