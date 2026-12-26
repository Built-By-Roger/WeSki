# Full hand checks, fourteenth part (#837)

Twelve more North American mountains, after `full-checks-m.md`. Our levels were compared with the resort's own run list where it has one, and a second reader read each trail map
from the resort's own site without seeing our list or our map. (Mount Kato's interactive map was read by one reader; its key is typed text.) Every plan of our map was drawn with
north up and checked against named lifts first. Then: joins and climbs, lifts, and the patrol number from the resort's own pages. OpenStreetMap was not opened (paused), so missing
runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Mt. La Crosse (`mt-la-crosse`) | First Kiss (265536978, 265541536) was blue; 265536973 was blue "Aug's Access"; old names | green (Easiest in the list, green on the map); it is the Boneyard, "Terrain Park - Experts Only": double black; three catwalks and three lifts have their present names | row 1101. No patrol number on the pages read |
| Sundown Mountain (`sundown-mountain`) | Andrew's (1240668503) was double black; "Show Devil"; no patrol number | black (the report has black, the map blue: the harder counts); Snow Devil; 563-556-6676 ext. 134 | row 1105 |
| Alpine Valley, Michigan (`alpine-valley-michigan`) | Solitude, Rendezvous, Bunny Bowl, Secret Spot, Hidden Splendor, Rope 6 and Rope 7 are on neither the resort's list nor its map; "NASTAR Hill" | hidden; it is Sunrise, blue as before; Teeple View is marked as not confirmed | row 1104. No patrol number on the pages read |
| Devil's Head (`devil-s-head`) | the lower 195 m of Dante's Inferno (755068677) were blue; they are Dante's Cutoff, a terrain park without a printed level | cut at The Cauldron, black and marked as not confirmed | row 1019. No patrol number on the pages read |
| Mount Cain (`mount-cain-alpine-park`) | two parts of Kokanee (647903482, 647903484) were black | blue: the map draws 4 X 4 blue and lower Kokanee green there. Green would need a second source | row 1020. No patrol number on the pages read |
| Belle Neige (`belle-neige`) | Blizzard (360610273) was double black all the way; "Dynamite" | cut where it passes under the La Fenster chair: Cabosse, double black, above, Blizzard, blue, below (map and conditions list); Dynamique | row 187. No patrol number on the pages read |
| Bald Mountain, Idaho (`bald-mountain`) | "Clidd's Trail"; an unnamed green piece marked as a guess | Cliff's Trail; West Boundary, green on the hill's map | row 1103. No patrol number on the pages read |
| Spirit Mountain (`spirit-mountain`) | the lift Summit Chair (1494790145) is on neither the lift list nor the map; two old names; no patrol number | hidden; Skyhooker, Highline Chair; 218-624-8536, printed on the trail map | row 1105 |
| Mount Kato (`mount-kato`) | directions could use the tubing conveyor (1103945660) | hidden | No patrol number on the pages read |
| Hatley Pointe (`hatley-pointe`) | "Beginners area" | Tennessee Walker, green as before | row 1105. No patrol number on the pages read |
| Porcupine Mountains (`porcupine-mountains-winter-sports-comple`) | "Superior View" | Superior Plunge, blue as before | row 1102. No patrol number on the pages read |
| Sommet Edelweiss (`sommet-edelweiss`) | Top Notch and Transit Sommet were marked "not named on the list" | mark taken off: both are green on the resort's map | row 1105. No patrol number on the pages read |

Racer's Edge and North Slope at Sundown, Area 23 at La Crosse and Devil's Air Park at Devil's Head are terrain parks and stay double black. "High-speed" or "detachable" was looked
for on every page and map read and not found, so no ride time changed.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Mt. La Crosse | `preview/saved/mt-la-crosse-chk/` | 0 | 112 / 112 | none | none |
| Sundown Mountain | `preview/saved/sundown-mountain-chk/` | 0 | 264 / 264 | none | none |
| Alpine Valley, Michigan | `preview/saved/alpine-valley-michigan-chk/` | 0, five hidden | 760 / 760 | none (four trips have less) | none |
| Devil's Head | `preview/saved/devil-s-head-chk/` | 0, one run cut in two | 480 / 480 | 24 / 12 green trips, one level, 14 / 9 m at most: they stay on The Cauldron, blue, instead of the park | none |
| Mount Cain | `preview/saved/mount-cain-alpine-park-chk/` | 0 | 60 / 60 | none | none |
| Belle Neige | `preview/saved/belle-neige-chk/` | 0, one run cut in two | 112 / 112 | none | none |
| Bald Mountain, Idaho | `preview/saved/bald-mountain-chk/` | 0 | 24 / 24 | none | none |
| Spirit Mountain | `preview/saved/spirit-mountain-chk/` | 0 | 364 / 364 | none | none |
| Mount Kato | `preview/saved/mount-kato-chk/` | 0 | 612 / 760 | none | none |
| Hatley Pointe | `preview/saved/hatley-pointe-chk/` | 0 | 112 / 112 | none | none |
| Porcupine Mountains | `preview/saved/porcupine-mountains-winter-sports-comple-chk/` | 0 | 60 / 60 | none | none |
| Sommet Edelweiss | `preview/saved/sommet-edelweiss-chk/` | 0 | 264 / 264 | none | none |

At Alpine Valley the 256 trips to and from Rope 6 and Rope 7 are gone with them. No other trip is lost.

No row in `docs/MOUNTAIN_CHECKLIST.md`: `mt-la-crosse`, `sundown-mountain`, `alpine-valley-michigan`, `devil-s-head`, `mount-cain-alpine-park`, `belle-neige`, `bald-mountain`, `spirit-mountain`, `hatley-pointe`, `porcupine-mountains-winter-sports-comple`, `sommet-edelweiss`; their check is recorded in `tools/freshness/` only.
