# Pec pod Sněžkou (pec-pod-snezkou)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (18 named, 14.3 km), 26 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 39 of 40 run pieces  
  not reachable: ['Sjezdovka Chata Hajenka']
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Vlek chata Hajenka (nefunkcni) (base): not reachable: no way back; Vlek chata Hajenka (nefunkcni) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Horizont (bottom) ski 140 m
- info: audit: lift missing: 1, stub: 1
- info: the resort's outline relation/17566470 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [15.7026, 50.6689, 15.7492, 50.7022] to [15.6953, 50.6608, 15.7596, 50.7067]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kladenka, Kolínská bouda, Lučiny, Surface lift, Vebrovy boudy, Vlek chata Hajenka, chata Dakota
- pass: 0 shown runs rated by guess
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pec-pod-snezkou: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pec-pod-snezkou
