# Maps that wait for the next app release

App v1.3.0, the one people have now, does not know getting off a lift partway (it came with #688). On a map that has it, that app would
only say to take the lift, not where to get off. These copies are finished and tested, and may go live only once a release with #688 is out.

**Before any of them goes live, compare its base with the live map again.** The base is the live map the copy was made from; if the live
map has changed since, the copy is out of date and must be remade, or it would undo the change.

**All of these copies are remade on the day of the release:** several live maps have changed since the copies were made, so the bases below
are only a record.

The copies are in R2 under `preview/saved/<map id>-middle-station/` (complete folders).

| Mountain | Copy | Base (live, compared 2026-12-24 04:05 UTC) | Lift and stop | Place confirmed on the resort's map |
| --- | --- | --- | --- | --- |
| `aprica` (remake: the live map gets a join and a shown piece at D1, row 720, copy abc3bb90883a of 2026-12-28) | 7ed9e77bd540 | 08c81ea87401 | Baradello - Piana Galli, on and off | yes, "Intermedia Baradello 1.450 m" |
| `hohenbogen` | 71b67c967890 | efef866c821f | Hohenbogen-Sesselbahn, on and off | yes, "Mittelstation" |
| `kaprun-kitzsteinhorn-maiskogel` | e6cda4c2f5ba | 9c083ea4534b | MK Maiskogelbahn, on and off | yes, "Mittelstation Stanger 1.137 m" |
| `roccaraso-rivisondoli` | 8483851a47aa | 036b0fccaa06 | Valle delle Gravare (T2), on and off | yes, same mark as the end stations, no name |
| `center-kopaonik` | 99a60887dca3 | d7963ac6b8d4 | Brzeće-Mali karaman, two stops, on and off | two marks where runs meet, no name and no legend entry |
| `juwel-alpbachtal-wildschonau` | 2b21b423eaf2 | 4d541e2846b6 | Pöglbahn, off only | not looked at on a map; the resort's list names the stop. **Remake this copy from 4f519ff2e5a1 or later:** the one listed here is older and would undo the ski route Baumgarten (66). Getting off here also brings the way to the Galtenberglift back for red and black skiers (rows 730 and 880 of `rebuild-queue.md`) |
| `aletsch-arena` | d9aacdc330fb | c55825d9005a | Blausee, off only | not looked at on a map; run 18a is listed as starting at the middle station |
| `palisades-tahoe` | a0ffe11a1811 (under `preview/saved/palisades-tahoe-mid/`) | 6de6609efb9c; same as copy 06878038b9bd plus the stops, so remake it from that once live | Base to Base Gondola at KT-22, from both sides, and Treeline Cirque, on the way up; off only | yes: the resort's gondola page for KT-22, "Mid-Unload Station" for Treeline Cirque |

**On release day, remake four copies from the then live builds first** (the copies above are older and would undo the
two-way lifts of 2026-12-24 or the ride times of 2026-12-25): `kaprun-kitzsteinhorn-maiskogel` (live becomes 00ec0f508e8e),
`juwel-alpbachtal-wildschonau` (live becomes b14900eb4f1e), `aletsch-arena` (live is 22c618b3cd5a) and `center-kopaonik` (live
becomes 509eddeecbe6).

**Ski Juwel: make the middle-station copy again from the new live map** (the controller, 2026-12-27). The map b14900eb4f1e lies
about 9 m too far west (row 1871 of `rebuild-queue.md`), and so does the waiting copy in the table above: neither may go live again. The
corrected copy is 0cbc62fb3622 (`preview/saved/juwel-alpbachtal-wildschonau-eu/`); once it is live, make the release copy from it: add
the middle station **and this link**, which is left out until then:

- One join (`k` "x", downhill only, 187 m) from the lower end of the green connector 1577210349 at 47.376560, 11.957334 (map 3312.4,
  3262.3; 1016 m) straight over the meadow to the bottom station of the Acherfeldlift at 47.378228, 11.956992 (map 3279.5, 3446.7; 1008 m).
  Open meadow all the way on the basemap.at photo marked 2025 and on the laser picture, both looked at 2026-12-27.
- Why: without it a release newer than v1.3.0 sends a green skier from the bottom of the Galtenberglift to the top of the Acherfeldlift down
  742 m of red (5 m before). The present way climbs about 26 m on foot, and the limit is 25 m.
- Why not now: v.1.3.0 keeps the green way without the link, and with it would send 18 green trips 113 m along the bottom of the red run
  419242662.
- Then compare trips with that release's directions again.

Getting on at the middle station is live since 2026-12-24 on the first five; these copies are made from those live maps and add getting off.

The settings of these eight mountains carry a `rebuild_note`: a rebuild has both kinds of stop, so it must not go live before the release
either. Take the notes out after the release.

## A lift to make two-way after the release

| Mountain | Lift | Why it waits | Source |
| --- | --- | --- | --- |
| `scopello-alpe-di-mera` | the gondola from Scopello to Alpe di Mera: live goes up only | getting on at its middle station is live; two-way and that station belong in one change, tested together (controller, 2026-12-26) | the resort's own tariff (alpedimera.it, read 2026-12-26) sells it up and down: "Biglietti di andata e ritorno" (row 1396 of `rebuild-queue.md`) |

## A seat number to correct with the next copy

- `val-gardena-groden-gherdeina`: Puflatsch - Bullaccia (49247555) says 86 seats; it is 6 (chairs) and 8 (cabins). The number 6 is in the config; its live map changes with its own copy after the release (row 1522).

## Left out until something changes

No setting is written for these, so a rebuild does not add them. The places are in "Middle stations" in `run-ends-no-way-on.md`.

| Mountain | Why |
| --- | --- |
| `garmisch-classic` | the station is on the resort's map, but trips from it to the Hausberg get 6 to 8 minutes longer for blue and expert skiers with nothing gained; in app v1.3.0, 27 trips for green skiers get about 12 minutes longer |
| `scopello-alpe-di-mera` | the resort calls the middle station of the gondola "principalmente transito e imbarco in salita", mainly for getting on uphill; getting on there is live, getting off is not offered |
| `patscherkofel` | the resort lists the gondola in two sections, but no map we may read shows where they meet |
| `sonnenkopf` | the resort names a middle station, but its map is by Intermaps, which we do not use |
| `charmey` | the resort lists the middle station, but its map host refuses all automated readers (robots.txt, 2026-12-24) |

Also to do then: Aspen Snowmass (`aspen-snowmass`). The resort's 2026-27 map draws a station part of the way up on the Village
Express (where Lunchline crosses) and on the Coney Express (by Down 4 Pizza). Getting off there gives beginners an all-green way
down (Lunchline, Scooper, Dawdler, Fanny Hill). First find out from the resort whether people also get on there.
