# Full hand checks, second half (#837)

Rows 16 to 30 of the last table in `hand-check-priority.md`, without Lutsen (another session).
Full means: every run's rating, part by part where the map changes colour; joins; missing and doubled runs; lifts (names, kinds, rides down,
closed this winter); each against the resort's own current map and own list; and where the emergency number comes from. OpenStreetMap was not
opened (paused), so runs that are missing from our map are only listed. Corrections were made on a copy of the live map of the day, compared
trip by trip with today's directions and with v1.3.0. Nothing here was tried on a real phone.

## Results

| # | Mountain | Checked against | Wrong before | Corrected | Still open |
| --- | --- | --- | --- | --- | --- |
| 16 | Bromont (`bromont-montagne-d-experience`) | 2026-27 map (made 2026-12-09) and list, 2026-12-25; the doubtful runs read twice | the top of black Montréal shown as blue "Warden"; "St-Hyacinthe" is the lower part of green Victoriaville; the glades Cincinnati and Grizzly no longer exist | Montréal black from the top; Victoriaville; Cincinnati hidden (map and list) | row 963: Calgary, the green way down lift 9, is missing; Grizzly has to stay until then, as the only way out of Jasper. Also missing: Cornwall, Miami, Fernie (new), Cleveland, Plattsburgh, Oakland, Mystic, Knowlford and six glades. The ski patrol number is not on the current map or the pages read |
| 17 | Bogus Basin (`bogus-basin-mountain-recreation`) | list of 2026-12-25; the 2026-27 map as read on 2026-12-22 (its file is on an address that refuses us now, so it was not opened again) | no rating; the lift was spelled "Bitteroot"; no patrol number | Bitterroot #5; patrol room 208-332-5350, from the resort's safety page | Utopia (double black) is not drawn. Lightning stays double black here, black on the list |
| 18 | Purgatory (`purgatory`) | 2026-27 map (made 2026-11-17), Couloir map and list, 2026-12-25 | no rating; "Horbs", "Bull Run" | Horns, Upper Bull Run; patrol number confirmed on the resort's own map | row 964: Lower Paul's Park is blue, our one line is black. Halfway stations at lifts 4, 5 and 1 or 6 wait for the app release. Colorado Couloir is listed closed now |
| 20 | Mount Bohemia (`mount-bohemia`) | the four 2026 maps and the run list (last changed 2026-04-30), 2026-12-25 | Big Dipper black, the map has two diamonds; the same in our list for Ghoul and Kangaroo, which are not drawn | Big Dipper double black | 15 listed glades are not drawn (reasons in the ratings file). The resort prints no emergency number for skiers; the phone on its patrol page is for people who want to work there |
| 19 | Banff Sunshine (`banff-sunshine-village`) | the three current maps (files of 2024-11-13) and the lift and trail report, 2026-12-25; short pass | no rating; "Boundry Bowl", "Wildslide", "Christmas Trees" | Boundary Bowl, Wildside, Christmas Tree | Showboat, Paris Basin, The Yellowhead and Yellowhead North are not drawn. The lower part of Ecstasy is blue on the map, black here (kept). No patrol number printed, only an email address |
| 21 | Bear Valley (`bear-valley`) | the resort's 2025-26 map and list | no rating; Pooh Bear had the wrong number of seats | Pooh Bear is a triple; the patrol number now comes from the resort's own map | East Ridge stays black |
| 22 | Schweitzer (`schweitzer-mountain`) | the resort's feed of 2026-12-25; its website refuses us | no rating; Stella's ride was twice too long | Stella Express, 5.6 minutes instead of 11.6 (worked out, not printed; the only sign of a fast chair is Express in the feed's name, its type there is "6 Chair") | 21 listed runs are not drawn. No patrol number found |
| 23 | Alyeska (`alyeska`) | the resort's own winter map (2020 edition, the one it links to) and its tram page, 2026-12-25 | no rating; the tram ran up only; "Vom Imhof" | the tram also rides down (4 minutes, 40 people); Von Imhof; patrol emergency number (907) 754-2500 | 24 printed runs and areas are not drawn |
| 24 | Grand Targhee (`grand-targhee`) | 2026-27 map, list and Mountain Stats page, 2026-12-25 | no rating; three fast chairs had rides twice too long; Blackfoot's seats | Dreamcatcher, Sacajawea and Colter at the speed of fast chairs; Blackfoot is a quad; patrol dispatch 307-203-7627 | Wacky Weasel Way (1488997150, green, 182 m) is on neither the map nor the list: left as it is, row 967 |
| 26 | Whitewater (`whitewater`) | 2026-27 map with its printed run list, 2026-12-25 | nothing | nothing | 19 listed runs are not drawn. No patrol number on the safety page |
| 27 | 49° North (`49-north-mountain`) | 2026-27 map, 2026-12-25 | no rating; three runs and a lift had old names; ride times were estimates | Lost Dutchman, Asgard, Gold Pan Alley, Dreamer #3 (a quad); the seven ride times printed on the map; patrol (509) 690-4372 | Sara's Lane is not drawn |
| 28 | Marmot Basin (`marmot-basin`) | 2025-26 map and status list, 2026-12-25 | no rating; "High Tail" | High Trail | row 966: the Magic Carpet. Ten listed runs are not drawn (names in the ratings file). No patrol number on the safety page |
| 29 | Holiday Valley (`holiday-valley`) | the resort's map (file of 2025-05-02) and list, 2026-12-25 | no rating; two fast chairs had rides twice too long | Yodeler Express Quad, Mardi Gras Xpress Six Pack, both at the speed of fast chairs (from the word Express in their names) | no patrol number found |
| 30 | Loveland (`loveland-basin`) | 2025-26 map and trail report, 2026-12-25 | no rating; Chet's Dream's ride was twice too long | Chet's Dream at the speed of fast chairs; patrol numbers for Basin and Valley | row 965: Castle Rock, Tunnel Face, the halfway stop of Lift 4 |

## Found along the way

The build gives a chair without a ride time in OpenStreetMap the slow speed, unless its name has "Express" in it. So fast chairs with another
name take about twice too long in directions. Four of these fourteen mountains had one (Schweitzer, Grand Targhee, Holiday Valley, Loveland). It was corrected here mountain by mountain; other
mountains probably have the same fault.
