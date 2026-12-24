# Maps that wait for the next app release

App v1.3.0, the one people have now, does not know getting off a lift partway (it came with #688). On a map that has it, that app would
only say to take the lift, not where to get off. These copies are finished and tested, and may go live only once a release with #688 is out.

**Before any of them goes live, compare its base with the live map again.** The base is the live map the copy was made from; if the live
map has changed since, the copy is out of date and must be remade, or it would undo the change.

The copies are in R2 under `preview/saved/<map id>-middle-station/` (`resort.json` and `graph.json`; the other files are the live map's).

| Mountain | Copy | Base (live, compared 2026-12-24 03:50 UTC) | Lift and stop | Place confirmed on the resort's map |
| --- | --- | --- | --- | --- |
| `aprica` | 7ed9e77bd540 | 663f346231f3 | Baradello - Piana Galli, on and off | yes, "Intermedia Baradello 1.450 m" |
| `hohenbogen` | 71b67c967890 | 0f59c2b110e2 | Hohenbogen-Sesselbahn, on and off | yes, "Mittelstation" |
| `kaprun-kitzsteinhorn-maiskogel` | e6cda4c2f5ba | b01fe5a7c2c3 | MK Maiskogelbahn, on and off | yes, "Mittelstation Stanger 1.137 m" |
| `roccaraso-rivisondoli` | 8483851a47aa | 7e84ebbab176 | Valle delle Gravare (T2), on and off | yes, same mark as the end stations, no name |
| `scopello-alpe-di-mera` | 3dc4236535ba | 029aa8846ca1 | Scopello - Mera, on and off | yes, "Intermedia" |
| `center-kopaonik` | f6e59258aab1 | 34e7232d3d3a | Brzeće-Mali karaman, two stops, on and off | two marks where runs meet, no name and no legend entry |
| `juwel-alpbachtal-wildschonau` | 2b21b423eaf2 | 4d541e2846b6 | Pöglbahn, off only | not looked at on a map; the resort's list names the stop |
| `aletsch-arena` | 6a8a0ad56f3e | d6087e2cd756 | Blausee, off only | not looked at on a map; run 18a is listed as starting at the middle station |

The first six also have a copy with boarding only (`preview/saved/<map id>-boarding/`), which today's app can use. **Once one of those is
live, the base in this table has changed:** remake the full copy from the new live map.

The settings of these eight mountains carry a `rebuild_note`: a rebuild has both kinds of stop, so it must not go live before the release
either. Take the notes out after the release.

## Left out until something changes

No setting is written for these, so a rebuild does not add them. The places are in "Middle stations" in `run-ends-no-way-on.md`.

| Mountain | Why |
| --- | --- |
| `garmisch-classic` | the station is on the resort's map, but trips from it to the Hausberg get 6 to 8 minutes longer for blue and expert skiers with nothing gained; in app v1.3.0, 27 trips for green skiers get about 12 minutes longer |
| `patscherkofel` | the resort lists the gondola in two sections, but no map we may read shows where they meet |
| `sonnenkopf` | the resort names a middle station, but its map is by Intermaps, which we do not use |
| `charmey` | the resort lists the middle station, but its map host refuses all automated readers (robots.txt, 2026-12-24) |
