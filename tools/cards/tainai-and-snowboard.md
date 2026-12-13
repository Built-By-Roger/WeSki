# 胎内スキー場, Tainai Ski and Snowboard area (tainai-and-snowboard)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**16 runs (1 named, 11.2 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (627274576, 420 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (627274575, 236 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kazakُra Kōgen No. 1 Pair Lift, Kazekura Pair Lift, Lift, Ogurasawa Pair Lift, Rabbit Pair Lift
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (tainai-and-snowboard: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tainai-and-snowboard
