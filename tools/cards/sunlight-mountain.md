# Sunlight Mountain (sunlight-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CO_SanLuisJuanMiguel_2020_D20 (gaps filled from CO_CONMGaps_D24, CO Central Western 2016, CO MesaCo QL2 UTM13 2015, 10 m national elevation model (1/3 arc-second)).

**77 runs (73 named, 41.1 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 8 joins made automatically (look at the longest ones on the map)  
  Sherick Park top ski 50 m; Primo bottom ski 40 m; Tercero bottom ski 39 m; Lower Que Pasa bottom ski 54 m; Lower Deception bottom ski 54 m; Lower Defiance bottom walk 113 m; Vortex bottom ski 93 m; Tom J's Glades ski 61 m
- info: audit: flat black: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 77 of 77 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sunlight-mountain
