# Full hand checks, fourth part (#837)

The next twelve North American mountains of `hand-check-priority.md`, after `full-checks-c.md`. Every run on the live map was compared with our stored list of
the resort's levels. For seven of them (Mont-Sainte-Anne, Norquay, Nakiska, Timberline, Sutton, Greek Peak, Saddleback) a second reader also read the
resort's trail map from the picture, without seeing our list or our map. Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts (kinds and
printed ride times) and the ski patrol's number from the resort's own safety page. OpenStreetMap was not opened (paused), so missing runs are only listed.
Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Mont-Sainte-Anne (`mont-sainte-anne`) | the double black "Lap A Rousseau" had a garbled name; no patrol number | La P-A Rousseau; 418-827-4561 ext. 4444 | the map draws the lower parts of La Crête and La Montmorency blue, the list has both runs black: black kept. Not drawn: L'Envolée, La Passe à Alex. The Évolution Express opens in February 2027 |
| Mt Norquay (`mt-norquay`) | no patrol number | 403-760-3003 | Deerfoot Trail and The Big Easy are green on the maps and blue in the resort's data: blue kept. Not drawn: Boundary Line, Corvid's, Hide Away, Horse Trail, Roger's Shot, Slow Dance, The Big Easy, Waterfall |
| Nakiska (`nakiska`) | Silver Glades, a glade the resort shows nowhere, was blue | black, as a guess and marked in the app as a guess: the resort's own glades of this kind are black. Patrol page's address | the resort's run report names only open runs, so the glade is not hidden. Not drawn: Sweetgrass, Upper Elbow, Lower Elbow |
| Timberline Lodge (`timberline-lodge`) | no patrol number | First Aid Room, 503-272-3305 | the resort calls Bruno's area Summit Pass and lists two conveyors (Heidi's, Timber Tiger) that we do not name. Not drawn: Bruno's, Nona's Bologna, Schoolyard |
| White Pass (`white-pass`) | five chairs with the wrong ride time | the times the resort prints: Great White Express 5:26, Couloir Express 4:26, Basin Quad 8:12, Far East 6:00, 4 The Birds 6:30 | the page gives no patrol number. The May 2026 map could not be opened again (its file host gives no readable robots.txt). Our 113 m "Carpet" is probably the rope tow; the resort's long carpet may be missing. 23 tree areas, carpets and ridge lines are not on the resort's map; they stay marked so |
| Camelback (`camelback-mountain`) | Black Bear 6 rode at half its speed; no patrol number | 2.7 minutes instead of 5.5 (the resort calls it high-speed); patrol 570-629-8759 | the map picture could not be opened (its file host gives no readable robots.txt), so levels were compared with the stored list only |
| Eldora (`eldora`) | nothing | nothing | not drawn: Caribou Crossing, Mary's Way, Sunkid, Tenderfoot. The patrol number was not read again |
| Mont Sutton (`mont-sutton`) | nothing | nothing | the second reader saw every change of level where we have it. Émotion, Intrépide and Bo-Réal stay double black for their whole length: the map does not show where they turn single black. Not drawn: Sous-bois IV B. No patrol number on the pages read |
| Le Massif (`le-massif`) | nothing | nothing | the patrol number was not read again |
| Greek Peak (`greek-peak-mountain`) | nothing | nothing | no patrol number on the pages read |
| Mont Orford (`mont-orford`) | the hybrid lift rode at half its speed | 5.1 minutes instead of 10.6 (chairs and cabins on one rope are always detachable) | the resort prints no ride time. Not drawn: Mini-Passe, Petite Ourse. The patrol number was not read again |
| Saddleback (`saddleback`) | Black Beauty and Frostbite were single black, but their headwalls are double black on the 2026-27 map | both double black for the whole run, as Supervisor, Tight Line and Warden's Worry already are | cut the five runs below their headwalls at the next rebuild (row 980). The new carpet Molly Chunkamunk is not drawn |

No run is easier than the second reader saw it. Where the resort's list and map disagree we keep the harder. The only places where ours is easier than a name in the list are lower parts of a split run or a
second run of the same name, each recorded with its source: Last Chance (Norquay, number 55), and Alleghanys, Alouette and Attraction (Sutton).

Corrected maps: `preview/saved/<id>-chk/` for Saddleback, White Pass, Camelback, Mont Orford, Nakiska and Mont-Sainte-Anne. On each, with today's directions and with v1.3.0: no
trip has more ground above the skier's level (one or two levels: 0 m), none is over 5 minutes longer, and 0 runs are lost.
Nakiska again, later the same day: the first copy lacked the guess mark on Silver Glades. Directions count a guess one level harder, so with the mark five green trips from
the top of the Silver Chair have 3 m more blue ground (1,073 instead of 1,070 m), with both routers.

A lesson from Saddleback: a run list can leave out a headwall that the map marks harder than the run. Read the labels at the top of each run on the picture too.
