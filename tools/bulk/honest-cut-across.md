# Notes for the trial "honest cut-across" (off, waits for the owner)

## Look at this together with the rule: how ground above the level is weighed (2026-12-26)

The directions count the TIME spent above the skier's level 30 times (`OVER_PENALTY` in `src/routing.js`), not the
metres. Climbing takes long, so a short climb on a run that is too hard costs more than a long way down on one.

Seen at Grüsch-Danusa, after the 150 m link from Vacca to Schwendi became red as on the resort's map. Going up the link
(23 m of climb, 5.8 minutes) counts about 31,000; skiing 1757 m down on red (3.7 minutes) counts about 6,600. Five trips
of a green skier to the top of Vacca changed, today's directions and v1.3.0 alike for minutes and red:

| From (bottom of) | Minutes | Red | On foot, today's directions |
| --- | --- | --- | --- |
| Cavadura-Schwänzelegg | 33.4 to 43.3 | 0 to 1757 m | 1422 to 1319 m |
| Danusa | 30.7 to 41.6 | 0 to 1757 m | 1379 to 1319 m |
| Schwendi | 6.6 to 18.3 | 0 to 1757 m | 171 to 148 m |
| Magic carpet | 24.4 to 33.6 | 0 to 1757 m | 1207 to 1252 m |
| Magic carpet | 23.7 to 33.0 | 0 to 1757 m | 1170 to 1225 m |

The old way is still possible, with 150 m of red. The map itself is right: Vacca has only red ways down. Nothing in the
directions was changed for this; it is row 1220 of `tools/bulk/rebuild-queue.md`.
