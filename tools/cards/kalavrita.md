# Χιονοδρομικό Κέντρο Καλαβρύτων, Kalavrita (kalavrita)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (14 named, 13.8 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Αρμονία 20 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Λήτω ski 82 m
- info: audit: flat black: 1, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (kalavrita: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs kalavrita
