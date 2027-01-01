# Full hand checks, sixth part (#837)

Twelve more North American mountains, after `full-checks-e.md`, and Kandersteg. Every run on the live map was compared with our stored list of the resort's levels:
no difference at any of the twelve. For nine of them a second reader read the trail map picture from the resort's own site, without seeing our list or our map. Not
Beaver Mountain (no map picture on the pages read), not Lost Trail (read twice already, #836) and not Cascade Mountain, whose site answers us with a bot check; we
take that as a no. None of the nine pictures prints a run list with levels, so the second reader checked the drawing only. Then: joins and climbs
(`check_connections.py`, `whole_check.py`), lifts, and the ski patrol's number from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are
only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| The Highlands (`boyne-highlands`) | Camelot 6 rode 6.3 minutes | 3 minutes: the resort prints "three-minute ride" and "6m/s" | not drawn: Molly's Way, Sugar & Spice, and the surface lift Renate's Express. The safety page prints 231-526-3027 as the ski patrol (ours) and 231-526-3899 as the bike patrol, but names the second for "on-hill emergencies" too |
| Mt. Ashland (`mount-ashland`) | no patrol number | 541-482-2897 | Upper Romeo is blue on the map, black in the resort's report: black kept. Not drawn: Aisle Two, and a green run the map calls proposed for winter 25-26 |
| Tenney (`tenney-mountain`) | no patrol number | 603-530-0114 | not on ours by these names: Cub's Corner, Zig Zag, and a short lift marked C in the park. On ours but not on the map: Base Camp, Blushing Bunny, Buttercup, Chickadee |
| Arizona Snowbowl (`arizona-snowbowl`) | the Arizona Gondola rode 15 minutes; the patrol number came from skimap.org | 7.5 minutes; the number is printed on the resort's current map | the winter page says 10 to 15 minutes for the round trip, the page on sunset rides about 10 to 15 minutes each way; the winter page is used. White Lightning is black on the map, double black in the snow report for its upper part: double black kept. Not drawn: Big Spruce, Fort Valley Glades, Frontier, Jeep Trail, Larry's Line, Little Spruce, Lower Northstar, Mo's Bowl, North Rim Glades, Round Up, Sunset Boulevard, the Sunshine Conveyor |
| Beaver Mountain (`beaver-mountain`) | no patrol number | 435-946-3610, extension 6 | not drawn: Blackforest, Citizen Kent's Trees, Drive Up, Eezy-Peezy, Last Chance, To Dream Lift, Tunnel of Love, Wee Beav, Whooziwatzit |
| Nub's Nob (`nub-s-nob`) | nothing | nothing | not drawn: JB Arena, One Moore, Panda Land, the lift The Space Worm. No patrol number on the pages read |
| Powderhorn (`powderhorn`) | no patrol number | 970-268-5355, printed on the winter map | the resort calls the Flat Top Flyer a high-speed detachable quad; OpenStreetMap's 10 minutes are replaced by the speed of a detachable lift, 6 minutes, as the resort prints no time. Not drawn: Kiddie Keg, Midway Traverse, Way Out, the B4 Carpet |
| Lost Trail (`lost-trail`) | no patrol number | 406-499-5943 | not drawn: Cork Screw, Easy Street |
| Welch Village (`welch-village`) | no patrol number | 651-258-2819 | not drawn: Amazing Grace, Cannon Ball, Jon Jon, Ski Bob |
| Cascade Mountain (`cascade-mountain`) | nothing | nothing | our list is of 2024 and could not be compared with anything newer. Not drawn: Cottontail. No patrol number |
| Catamount (`catamount`) | Fisher's Fluke was spelled Flume | the resort's spelling | the resort counts three carpets, ours has two; a short unnamed blue link between Lower Sidewinder and Shawenon |
| Ski Apache (`apache`) | no patrol number | 575-464-3621 | the picture is small and of 2021-22. Upper Spruce is green on it, black on the resort's list: black kept. Snow Park likewise blue. Sierra Blanca (blue) and Sierra Blanca Trail (green) are two runs on the map, one blue line on ours: blue kept. 14 listed names are not drawn |
| Kandersteg (`kandersteg`) | a red run down to the gondola's valley station that the resort does not have; piste 1 was red; no patrol number | the valley run is left out and the gondola carries people down; piste 1 is blue; +41 79 481 01 12 | piste 5, Läger, is on the list (closed) and not on the panorama. 8 runs without a source stay without the guess mark: they are the only way at a skier's level |

No run is easier than the second reader saw it, except where our map splits a run and the reader gave one level for its name.

## Kandersteg

The lift company's ski page links its own winter panorama with run numbers. The second reader saw the picture without knowing our map: 1 blue from the top of the Bire
lift to the link lift, 2 blue on both sides of the Bire lift, 3 red beside the Wittenen lift, and no numbered run to the valley, only a pink line marked A. The list
has no run to the valley either, and the ski page nowhere mentions one. Piste 1 is our 4229322: steepest 30 m 25 %, 9 % on average. The valley run's steepest 30 m
are 66 %. The panorama prints the gondola's last ride down to Kandersteg, 17:00.

## Corrected maps

`preview/saved/<id>-chk/`, 0 runs and 0 trips lost, with today's directions and with v1.3.0:

| Mountain | More ground above the level | Over 5 minutes longer |
| --- | --- | --- |
| The Highlands | none (5 trips have less) | 3 trips, each to avoid harder ground |
| Arizona Snowbowl | none | none |
| Catamount | none | none |
| Powderhorn | none | none |
| Kandersteg | today: one green trip, along a drag lift, 40 m one level above; v1.3.0: none | 9 trips, at most 14 minutes: those to the valley station that used the valley run and now take the gondola |

Tenney, Powderhorn, Ski Apache and Kandersteg have no row in `docs/MOUNTAIN_CHECKLIST.md`; their check is recorded in `tools/freshness/` only.
