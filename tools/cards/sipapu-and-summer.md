# Sipapu Ski and Summer (sipapu-and-summer)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NM_USFSEnchantedCircle_D24 (gaps filled from Santa_Fe_County_QL2_Lidar, NM_HermitsPeak_D23, NM CO SouthernSanLuis 2015, 10 m national elevation model (1/3 arc-second)).

**64 runs (40 named, 16.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sipapu-and-summer: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sipapu-and-summer
