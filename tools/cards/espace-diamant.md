# Espace Diamant (espace-diamant)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**355 runs (156 named, 200.4 km), 85 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 354 of 355 run pieces  
  not reachable: ['unnamed#297']
- **LOOK**: 1 runs climb more than 12 m  
  Les Pres 31 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 145 m; Piste ancienne rouge Epervier bottom walk 211 m; Ancienne piste rouge Verdette bottom ski 39 m; Bernards ski 20 m; La Criée walk 60 m; Télétraineau (installé en hiver) (top) ski 113 m
- info: audit: dead end: 1, flat black: 2, lift missing: 4, no rating: 1, run climbs: 1, stub: 8
- info: the resort's outline relation/5993384 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.496, 45.7344, 6.6143, 45.836] to [6.4794, 45.7285, 6.6263, 45.8495]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (espace-diamant: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs espace-diamant
