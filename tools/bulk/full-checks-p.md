# Full hand checks, sixteenth part (#837)

North American mountains, after `full-checks-o.md`, in the order of `north-america-to-check.md`. Levels, names and lifts were compared with the resort's own current trail map and, where
it has one, its run list. A second reader read each map without seeing our names or levels (Nashoba Valley on 22 December, the others on 26 December). OpenStreetMap was not opened
(paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Woods Valley (`woods-valley`) | two old names; two levels without the mark that they are confirmed; Big Chair I without its seats | Rabbit Hole, Valkyries; Hemlocks double black and Snow Park black confirmed; Big Chair I is a double chair | row 1124 |
| Soda Springs (`soda-springs`) | the last 157 m of Alley Cat were green | they are Lower Crystal, blue (map and list) | row 1125 |
| Mont Gleason (`du-mont-gleason`) | "2b" was blue; La Côte à Georges was black; three lifts and one run with old names | 2b is the start of Victoriaville, black; La Côte à Georges is blue (new map and run list agree); Quadruple Mylène Laroche, Quadruple Laurent Lemaire, Tapis-magique Pente-École Desjardins, Pierre-Ling; both runs "1" confirmed | row 1126 |
| Bittersweet (`bittersweet`) | three misspelt names; four lifts without their seats | Chickory, Creeping Myrtle, Trillium; two triples, two quads, the Snowflyer high-speed (226 to 108 s) | row 1127 |
| Ski Brule (`brule`) | one misspelt name | Bambi Playground & Bunny | Half Pipe is not on the resort's map and stays without a confirmed level |
| King Pine (`king-pine`) | three chairs without their seats | triples | row 1128 |
| Tahoe Donner (`tahoe-donner-downhill`) | no patrol number; two carpets without their names | 530-587-9430; Learning Center Conveyor, Magic Carpet; Snowbird is a triple chair | row 1129 |
| Nashoba Valley (`nashoba-valley`) | one chair without its seats | Chief Triple is a triple chair | row 1130 |
| Wild Mountain (`wild-mountain`) | the first 110 m of Moonshine, from Chair 3 to Chair 4, were blue; the run between Chairs 2 and 3 was called South Wild; misspelt names | they are the top of Bear, black; Mad Cow; Ego Alley, Upper Sunshine, Expressway, Dandy Rope, Front Stage Rope | row 1131 |
| Detroit Mountain (`detroit-mountain`) | four black pieces and two carpets without a name | Tommy's Tumble, Mellow, Sammy's Slide (two pieces), Rip Tide, Mr. O, Cruiser 2, Cruiser Carpet, Explorer Carpet | row 1132 |
| Hockley Valley (`hockley-valley`) | two surface lifts without their names; Little Bear without the mark that it is confirmed | Handle Tow, Magic Carpet; Little Bear green confirmed; Freestyle Terrain | nothing: every level is the same and no named run is missing |
| Mount Peter (`mount-peter`) | the blue link from Cedar Lane to St. Pete's was a guess without a name; old names | Cedar Lane, blue; Devil's Tail, Lower St. Pete's, Snowfields; Snowbasin green confirmed | row 1133 |

Not possible or only in part, nothing worked around:

- Huff Hills: its site gives names without levels.
- Andes Tower Hills: its conditions list has names without levels, and its map stands on a file host that refuses us.
- Granite Gorge: the address with www cannot be opened safely (the connection fails before robots.txt can be read), so the site was not opened.
- Grand Geneva, Veterans Memorial, Tyrol Basin, Buena Vista, Norway Mountain, Madawaska: the reasons are in `north-america-to-check.md`.

Patrol numbers, the sentences as read on 2026-12-26:

- Tahoe Donner, www.tahoedonner.com/amenities/amenities/downhill-ski/safety/ski-patrol/, 10:09 UTC: "Call Ski Patrol at (530) 587-9430 for emergency assistance." The trail map 2026/27 says
  the same: "In case of an incident, medical emergency or lost persons: CALL SKI PATROL AT (530) 587-9430 OR CALL 911".
- The pages read of the other eleven give no patrol number, only general ones, which were not taken.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Woods Valley | `preview/saved/woods-valley-chk/` | 0 | 60 / 60 | none | none |
| Soda Springs | `preview/saved/soda-springs-chk/` | 0, one run cut in two | 180 / 180 | none | none |
| Mont Gleason | `preview/saved/du-mont-gleason-chk/` | 0 | 60 / 60 | none | none |
| Bittersweet | `preview/saved/bittersweet-chk/` | 0 | 760 / 760 | none (6 trips have less today) | none |
| Ski Brule | `preview/saved/brule-chk/` | 0 | 924 / 924 | none | none |
| King Pine | `preview/saved/king-pine-chk/` | 0 | 112 / 180 | none | none |
| Tahoe Donner | `preview/saved/tahoe-donner-downhill-chk/` | 0 | 180 / 180 | none | none |
| Nashoba Valley | `preview/saved/nashoba-valley-chk/` | 0 | 1104 / 1104 | none | none |
| Wild Mountain | `preview/saved/wild-mountain-chk/` | 0, one run cut in two | 612 / 612 | none | none |
| Detroit Mountain | `preview/saved/detroit-mountain-chk/` | 0 | 112 / 112 | none | none |
| Hockley Valley | `preview/saved/hockley-valley-chk/` | 0 | 112 / 112 | none | none |
| Mount Peter | `preview/saved/mount-peter-chk/` | 0 | 180 / 180 | none | none |

None of the twelve has a row in `docs/MOUNTAIN_CHECKLIST.md`; their check is recorded in `tools/freshness/` only.
