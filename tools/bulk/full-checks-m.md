# Full hand checks, thirteenth part (#837)

Twelve more North American mountains, after `full-checks-l.md`, and Canyon's Deerfoot from that part. Our levels were compared with the resort's own run list where it has
one, and a second reader read each trail map from the resort's own site without seeing our list or our map. At Black River Basin and Sky Tavern the names on our map are not
the resort's, so the runs were matched by place, again by a second reader. That found two runs at Black River Basin that were too easy. Then: joins and climbs, lifts, and
the patrol number from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Ski Montcalm (`montcalm`) | nothing | nothing | No patrol number on the pages read |
| Sky Tavern (`sky-tavern`) | the first 164 m of Olsen Cutoff (1211522975) were green; by place they are probably the resort's blue Blackrock | cut off at the end of Rich's Run, blue and marked as not confirmed; the rest stays green | names: row 1015. No patrol number on the pages read |
| Dollar Mountain (`sun-valley-dollar-mountain`) | Quarter Dollar (13729890) showed a ride of 2 minutes 54; three misspelt names | 1 minute 27: a high-speed quad on the resort's 2026-27 map; Sepp's Bowl, Elkhorn Face, Bitterroot Bowl | nothing |
| Alpine Valley (`alpine-valley-wisconsin`) | Valley Flyer (256884219) and E-Z Rider (256884220) showed rides of 2 minutes 48 and 2 minutes 46 | 1 minute 21 and 1 minute 20: high-speed quads on the resort's map | Super Glide is a high-speed quad too and keeps its old time: row 1014. No patrol number on the pages read |
| Black River Basin (`black-river-basin`) | River Guide (1193263377, "Gig Trail" here) was green; Lower Spillway (1193263390) was black; the names were from before the resort was renamed; a surface lift (181603160) and Uncharted Park (1283812551) are on neither the resort's list nor its map | blue; double black (Expert in the report); 13 runs and 4 lifts have the resort's names; the two are hidden | row 1016. No patrol number on the pages read |
| Blacktail Mountain (`blacktail-mountain`) | no patrol number | 406-609-4209, printed on its trail map | ten runs are missing: row 1017 |
| Massanutten (`massanutten`) | nothing | nothing; the patrol number 540-289-4925 now has the resort's present safety page as its source | nothing |
| Sugar Mountain (`sugar-mountain`) | Easy Street Express (256771702) showed a double chair with a ride of 3 minutes 47; Big Birch Lift three seats | a quad with 1 minute 49, detachable in the resort's lift table; four seats | row 1018. No patrol number on the pages read |
| Calabogie Peaks (`calabogie-peaks`) | nothing | nothing | row 1018. No patrol number on the pages read |
| Chestnut Mountain (`chestnut-mountain`) | nothing | nothing | No patrol number on the pages read |
| Dagmar (`dagmar`) | nothing | nothing | the park has no level on the map, double black here and stays so. No patrol number on the pages read |
| Bear Creek (`bear-creek-mountain-slopes`) | nothing | nothing | compared with the run list only, the map was not read. No patrol number on the pages read |
| Canyon Ski Resort (`canyon-red-deer`) | Deerfoot (971533251) was green without a mark, and "not named on the list" | still green, now marked as not confirmed, so directions count it one level harder: the resort's map draws it green and lists it as a black diamond. The resort does list it | a newer map from the resort |

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Alpine Valley | `preview/saved/alpine-valley-wisconsin-chk/` | 0 | 1,740 / 1,740 | none (three trips have less) | none |
| Dollar Mountain | `preview/saved/sun-valley-dollar-mountain-chk/` | 0 | 180 / 180 | none | none |
| Sugar Mountain | `preview/saved/sugar-mountain-chk/` | 0 | 364 / 364 | none | none |
| Canyon | `preview/saved/canyon-red-deer-chk/` | 0 | 180 / 264 | 9 / 10 green trips, 85 m at most: only the mark on Deerfoot counts | none |
| Black River Basin | `preview/saved/black-river-basin-chk/` | 0, Uncharted Park hidden | 180 / 180 | 10 green trips, 469 m at most, one level: River Guide is now counted as blue | none |
| Sky Tavern | `preview/saved/sky-tavern-chk/` | 0, one run cut in two | 112 / 112 | none | none |

At Black River Basin the 16 trips to the top of the hidden surface lift are gone with it. No other trip is lost.

No row in `docs/MOUNTAIN_CHECKLIST.md`: `sky-tavern`, `sun-valley-dollar-mountain`, `black-river-basin`, `blacktail-mountain`, `massanutten`, `calabogie-peaks`, `chestnut-mountain`, `dagmar`, `bear-creek-mountain-slopes`; their check is recorded in `tools/freshness/` only.
