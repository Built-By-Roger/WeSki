# Queue rows solved on a copy of the live map

Rows of `rebuild-queue.md` on the most visited mountains, looked at one by one on today's live map (#837). What a small correction can solve gets a copy; the rest stays in the queue with what was found.

## Group 1 (2026-12-28): Alta – Snowbird, Park City, Crystal Mountain, Breckenridge

| Mountain | Live before | Copy | Rows done | Rows still open |
| --- | --- | --- | --- | --- |
| Alta – Snowbird (`alta-snowbird`) | 9f16c8913372 | d94cc499a491 | 455, 718 | 681, 682, 719 |
| Park City (`park-city`) | 2929828c37f7 | 5444b3540350 | 312 | 686 |
| Crystal Mountain (`crystal-mountain`) | dbae737fea30 | none | none | 345, 693, 694, 702 |
| Breckenridge (`breckenridge`) | 217f4df8840c | none | none | 322, 323, 690 |

**Trips**, both kinds, all four levels, today's directions and v.1.3.0: 0 lost, 0 more than 5 minutes longer on both copies. Park City: no trip changes.
Alta – Snowbird: 240 with less by today's directions and 2 by v.1.3.0. In v.1.3.0, 5 of 4,900 trips for green skiers have 16 to 38 m more blue ground, of 1,613 to 3,004 m. The one looked at closely (Supreme to Thunder Tube, 2.6 minutes shorter) follows Big Dipper a little longer instead of cutting across. In return it no longer takes the made-up join of 107 m at 22 degrees to the green Creek Road, which v.1.3.0 does not count as above the level.

A made-up join over ground that steep does not count as a way "before", so this is accepted (controller, 2026-12-28).

**Tried and taken out:** new walks to Eddie's High Nowhere (row 682) and Snorting Elk (row 694). They were found on our terrain only; a new walk to a run needs a resort source (`docs/MAP_CONFIG.md`, `walks`).

`check_lost_runs`: 0 lost. tests/resorts, tests/connections and tests/run-ends pass. `check_water.py`: nothing over water that was not there before.

**Not checked:** the maps of Alta and Snowbird could not be opened again (the picture hosts do not let us read them), so rows 455 and 718 rest on the readings of 2026-12-23 and 2026-12-24. Park City, Crystal Mountain and Breckenridge are closed to us. Nothing was tried on a real phone.
