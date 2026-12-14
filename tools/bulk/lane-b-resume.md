# Lane B: held mountains, then Austrian lidar rebuilds (preview only)

Order from the coordinator (2026-12-14): Shahdag, The Remarkables, Gulmarg (gate), then the big Austrian maps on
Austrian 10 m / 1 m terrain with squares, comparing run and lift counts with live.

## Done
- the-remarkables (branch claude/fix-the-remarkables): through the gate (1 of 1 publish).
  Terrain: LINZ 1 m lidar (Queenstown 2021, 2016) with 30 m Copernicus filling the SE corner that has no lidar.
  Sunrise Face and Boulder Basin climbed 14 and 22 m: redrawn with tools/fit_terrain.mjs (moved 8 m and 14 m on
  average, 24 m and 68 m at most). Homeward Bound and Outward Bound end at car park P4 (dead_end_notes, per the trail
  map). Ratings from skimap map 50684: red read as black, black as double black (the harder reading; NZ colours).
  Tests: map-evidence, resorts-list, connections, resorts all pass; tests/cards.test.js times out at its 5 s limit
  (it checks 1,300 cards; took 10 s here), not a failure of this map. Not tried on a real phone. Not on live R2.

## Next
Shahdag, then Gulmarg (Kashmir: the owner's question in batch-C18 stands; building to the preview only), then Austria.
