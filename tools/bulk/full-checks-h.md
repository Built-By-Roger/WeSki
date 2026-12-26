# Full hand checks, eighth part (#837)

Twelve more North American mountains, after `full-checks-g.md`. Every run on the live map was compared with our stored list of the resort's levels: no difference
at any of the twelve before the corrections below. For ten of them a second reader read the trail map from the resort's own site without seeing our list or our map;
for Powder King and Manning Park the resort's own run list was read again instead. Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts, and the
ski patrol's number from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.
Mountain High was left out: its site refuses us. Owl's Head took its place.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Powder King (`powder-king-mountain`) | nothing | nothing | Around the Horn is green in the resort's report, blue kept. The Triple Chair's ride time is too short: queue row 993. No patrol number on the pages read |
| Sipapu (`sipapu-and-summer`) | nothing | nothing | the map draws the lower part of Wormwood and the upper part of Oops as single black; ours are one line each and stay double black. Not on the resort's map under our names: Gamble Trees, Jimmy Drop, Rowdy Howdy, Practice Slope. Not drawn on ours: Aisle A, Aisle B, Reasonable and Anxiety, Dysfunction, Flight School, Indecision, Jimmy Pop, Liftline, Pinball, Playground, Teaching Area. No patrol number on the pages read |
| Eaglecrest (`eaglecrest`) | no patrol number | 907-790-2000, extension 4300, from the resort's information page | its trail map of 2019 still prints extension 345; the page is newer, so 4300 is used. The map has one black for all hard runs. Not drawn: Easy Bowl, Grubstake, West Bowl, the Black Bear chair |
| Nordic Valley (`nordic-valley-wolf-mountain`) | no patrol number | 385-298-0152, printed on the trail map of 2026 on the resort's site | Flying Squirrel is blue at the top and black below; ours is one line and stays black. Not drawn: Berserker, Black Max, Gayles Glades |
| Sasquatch (`sasquatch-mountain`) | no patrol number | 604-797-0222, for emergencies while the resort is open | The Face, Angel and Kitchen Wall are single black on the map; ours are double black and stay so. Not drawn: Bigfoot |
| Owl's Head (`owl-s-head`) | the snow park Cindy's Slip was shown as a sure green | shown as a guess: the map draws it orange, the run list gives it no level and the status page says "Débutant-Expert" | Upward Trail is blue at the top and green below; ours is one line and stays blue. Home Run, Link and Peak are names the resort does not use. Not drawn: 21 names, mostly glades and short links, in `tools/official/owl-s-head.json`. No patrol number on the pages read, only the main number |
| Mt. Baker (`mt-baker`) | the patrol number came from skimap.org | the same number, 360-300-7070, is on the resort's trail map page | Chairs 3 and 7 have very long ride times: queue row 994. Not on the resort's map under our names: Sticky Wicket, C-3 Lift Line, Gold Mine, Inside Cliff Boundary Run, Death Star. Not drawn: 7/8 Road, 8 to 5, Bobcat, Chair 2 Access, Holiday, Hoofers, Little Red Riding Hood, Roly Poly |
| Bluewood (`bluewood`) | no emergency number | 509-380-4601, "Emergency on the mountain" | six areas in purple boxes have no level on the map; ours are double black and stay so |
| Manning Park (`manning-park`) | nothing | nothing | not drawn: Apple Bowl Hike, Sun Step Traverse. No patrol number on the pages read |
| Pats Peak (`pats-peak`) | nothing | the patrol number, 603-428-7911, is the same; its source is now the address of the resort's ski patrol page (before: another address on the resort's site) | its site answered us at 00:40 UTC and showed a bot check later that night: closed for us now |
| Schuss Mountain (`schuss-mountain`) | Mellow Yellow was green | black: the map of January 2026 draws a black line with a black diamond and a park sign | Sapporo is blue on the drawing and black in the table: black kept. Not drawn: Little Red Riding Woods, Natty Glades, Purple Daze, River Run, Sally's Alley, Torino Glades. No patrol number on the pages read; the site stopped answering us (403) on an old map file |
| Giants Ridge (`giants-ridge`) | no patrol number | 218-865-8019 | our map spells Innsbruck "Insbruck". The site answered us at 00:40 UTC and showed a bot check later that night: closed for us now. Not drawn: the Garmisch terrain park |

"High-speed" or "detachable" was looked for on every page and map read. Nordic Express (Nordic Valley) and Skyline Express (Bluewood) are called that, and ours
already ride at that speed.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips lost | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Schuss Mountain | `preview/saved/schuss-mountain-chk/` | 0 | 0 of 480 | today's directions: 1 green trip, Pink Lift (top) to the surface lift (bottom), 105 m one level above; v1.3.0: none | none |
| Owl's Head | `preview/saved/owl-s-head-chk/` | 0 | 0 of 264 | none | none |

No row in `docs/MOUNTAIN_CHECKLIST.md`: `sipapu-and-summer`, `eaglecrest`, `nordic-valley-wolf-mountain`, `owl-s-head`, `manning-park`, `pats-peak`, `schuss-mountain`; their check is recorded in `tools/freshness/` only.
