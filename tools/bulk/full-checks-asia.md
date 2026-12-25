# Full hand checks: Asia, Australia, New Zealand and South America (#837)

The biggest and most visited live mountains there without a full check (claims: `hand-check-priority.md`). For each: every shown piece of a run against the resort's
current list and map, a second reader who did not see our map, missing and extra runs, lifts, joins and climbs, trips from every lift top and bottom at all four
levels with today's directions and v1.3.0, and what the app shows (patrol number, heights, season). OpenStreetMap was not opened (paused), so missing runs are
only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Hakuba Happo-One (`hakuba-happo-one`) | the easy forest road down from Kurobishi stopped at two gaps, so 211 of 861 green trips walked about 580 m further than needed; no patrol number of the resort | the road (黒菱林道, blue) drawn through both gaps, 589 m and 677 m, and a 124 m green link at Sakka, all as on the resort's 2026-27 map; Ski Patrol 0261-72-3704, printed on that map; nine signboards, monuments and race buildings taken off the places, and Usagidaira Terrace and Sun Terrace Panorama marked as restaurants | the straight Central Course piece (row 990); eight made-up links of 18 to 24 degrees (row 1061). Not drawn: Tenbo Course and the new tree areas (Sodeguro Trees, Skyline Trees, Panorama Flow, Usagidaira Bunny Area, Sakka Tree Adventure). The resort's pages do not say how fast Happo Riesen Quad and Sakka Kitaone Quad are. "Shirababa" is Shirakaba, misspelt |
| Furano (`furano`) | beginner courses B1 and D1 (four pieces, 2.3 km) were red, so 34 of 190 green trips walked 500 m or more beside them; the run F3 was hidden; the two high-speed quads rode at half their speed; no patrol number | B1 and D1 green (the resort's list and map both say Beginner; the second reader read the same); F3 shown, red, as on the 2026-27 map; Furano Downhill Swift No. 1 6.2 minutes instead of 13, Kitanomine Swift No. 1 3.4 instead of 7.1; Ski Patrol 080-8299-1223, printed on the resort's map; two buildings that are not for skiers taken off the places | four made-up links of 19 to 25 degrees by the tops of Link Lift and Kitanomine Romance No. 2 (row 1062). The resort's Restaurant Downhill is not on our map. F3 is on the map but not in the typed list, which is older. The app shows 1,063 m at the top, the resort says 1,074 m; the base (235 m) agrees |

Trips on the corrected maps against the live ones, both directions, both versions of the directions (`tools/compare_trips.mjs`):

- Hakuba Happo-One: 3,444 trips, 0 lost, 0 with more ground above the level, 72 with less (v1.3.0: 25); 8 are over 5 minutes longer, all for less hard ground.
  Four green trips walk 500 m or more further, each to avoid 390 to 750 m of harder ground.
- Furano: 760 trips, 0 lost, 0 with more ground above the level, 31 with less (the same with v1.3.0); 1 is over 5 minutes longer, for less hard ground.
