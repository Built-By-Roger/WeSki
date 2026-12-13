# Estació d'esquí de Port-Ainé (estacio-d-esqui-de-port-aine)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**45 runs (23 named, 21.9 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1, run missing: 1
- info: the resort's outline relation/4638625 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [1.2057, 42.4069, 1.218, 42.4375] to [1.1904, 42.4022, 1.2332, 42.4421]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (estacio-d-esqui-de-port-aine: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs estacio-d-esqui-de-port-aine
