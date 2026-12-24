# Runs that go on past their last junction (2026-12-23)

Why: "some trails extend past where they connect". No test guards it. All 1,188 live maps with runs were searched by script, offline, from the drawn lines.

## Result

- **314 lower ends on 186 mountains** go on 15 to 150 m past the last run or lift they touch and stop in the open: no other run within 25 m, no lift station within 60 m, no parking, restaurant or lodge within 100 m, no group of buildings within 50 m.
- **Most of them are not too long, but too short.** All 314 were looked at on the plan: 26 go on too far, 132 lack the last piece to the next run, 39 are fine (a run-out, a way to a house, the foot of a lift, a ski route), 117 cannot be told from the plan.
- **In the rebuild queue:** the 26 that go on too far (section 8) and 94 of the 132 that stop short, on 70 mountains (section 9), where it is clear which run they lead to.
- **Can directions go on from the end?** Of all 314: 234 yes, on skis (mostly over a made-up join), 68 only with a walk, 12 not at all. The worst of the 12 is St. Anton at Mammoth, 2.1 km of blue run: it stops 210 m above the lifts at the base (row 352). Cafe Chute at Whistler is in the queue already. The other ten are small ends, among them Alpage at Val Thorens and L'Eteygeon at 4 Vallées.
- **Corrected:** the first list had 28 that go on too far. Five were wrong: Mur, Old Hollywood, The Fans, Setesdølen and 堀割コース. The run they meet stops at the same place, so cutting them would only make a dead end. Since then every cut is checked for that. Three were added: Freeriders at Winter Park, Trident at Big Sky and Peppersass at Bretton Woods, all drawn by us.
- **Among the 117 that cannot be told:** at Mount Bohemia five runs (Asteroid, Meteor, Fireball, Gummy Bear, Tiny Bear) stop side by side in the open below Shooting Star, and Gollum stops alone further along, so there may be a road or a way out that the map lacks. La Cierne intermédiaire at Les Paccots and Rientro Capricorno at Scopello end on a lift line, perhaps at a middle station that the map lacks. At Morin-Heights two pieces of Accès stop 45 m from each other. The resorts' maps would tell.

**The test:** `tests/run-ends.test.js` (since 2026-12-23) fails on a new one. The 318 ends on the maps after the big merge were its allow-list, `tests/fixtures/run-ends.json`: 25 too far, 132 last piece missing, 41 fine, 120 unclear. 307 are left: 11 that went too far were cut the same day (last section). Ten of them were judged later than the list below, on the plan in the same way. Among them W 5th Ave at Aspen Mountain, "too far" before, is now unclear: it crossed Norway, which is hidden since the resort closed that area for the winter 2026-27. W 5th Ave now leads nowhere but to that area (rows 289 and 417 of the queue).

## Would a new limit for the trimming settle it? No

`trim_ends` in `build_zones.py` cuts an end under 45 m only when nothing at all is joined to it. The build has by then given almost every run end a made-up ski join or walk, so almost nothing counts as loose. Counted on the live maps:

| limit | ends it would cut today | of the 74 | ends it would cut if made-up joins did not count | of the 74 |
| --- | --- | --- | --- | --- |
| 45 m (now) | 0 more | 0 | 8,111 | 30 |
| 60 m | 2 | 0 | 8,974 | 37 |
| 100 m | 7 | 0 | 10,349 | 55 |
| 150 m | 9 | 0 | 11,370 | 68 |

- A higher limit changes 9 ends and none of the faults.
- Letting the trimming ignore made-up joins would cut thousands of good ends that stop just short of the next run or lift.
- The narrow rule used here (nothing nearer than the junction, nothing at the end) would still be wrong about as often as right: at most 24 of 46 ends up to 60 m are clear. It would cut real run-outs, traverses and lines whose last piece is missing.
- **Suggestion:** leave the limit, cut the clear ones by hand, and let a test compare this list with an allow-list, as `tests/connections.test.js` does for doubled runs. `check_connections.py` has a kind "overshoot", but it has the same blind spot (made-up joins), and the test does not read it.

## The worst twenty (first list)

Mur, Old Hollywood and 堀割コース are no longer on it, see above.

Metres from the junction to the end of the line.

| | Mountain | Run (way) | Goes on | Past |
| --- | --- | --- | --- | --- |
| 1 | Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`) | an unnamed run (779706831) | 97 m | an unnamed run |
| 2 | Owl's Head (`owl-s-head`) | Panorama (355196809) | 89 m | Link |
| 3 | Whistler Blackcomb (`whistler-blackcomb`) | Flute Bowls Access (1173784971) | 79 m | Rhapsody Bowl |
| 4 | Three Summits (`three-summits`) | Milwaukee Ridge (1314733653) | 65 m | Cutoff |
| 5 | Aspen Snowmass (`aspen-snowmass`) | Cabin (1566844038) | 62 m | Lunchline (Upper) |
| 6 | Espace Diamant (`espace-diamant`) | Montagnette (9000000001) | 61 m | Belette |
| 7 | Alta – Snowbird (`alta-snowbird`) | Old Hollywood (9000000004) | 58 m | Cat Crew Cutoff |
| 8 | Mammoth Mountain (`mammoth`) | Ralphie's (87096642) | 58 m | Broadway |
| 9 | Hohwald Beatenberg (`hohwald-beatenberg`) | an unnamed run (1081798357) | 55 m | an unnamed run |
| 10 | Boreal Mountain (`boreal-mountain`) | Juniper (332415930) | 49 m | Mariposa |
| 11 | Courchevel – Méribel (`courchevel-meribel`) | Mur (103026175) | 47 m | Cave des Creux |
| 12 | Boreal Mountain (`boreal-mountain`) | Ponderosa (332415933) | 44 m | Mariposa |
| 13 | Snow Space Salzburg (`snow-space-salzburg`) | starjet 2 (449713484) | 42 m | achterjet |
| 14 | Mission Ridge (`mission-ridge`) | Windy 6 (1484807628) | 41 m | Windy Ridge |
| 15 | Whistler Blackcomb (`whistler-blackcomb`) | Secret Bowl (1165666980) | 40 m | Secret Bowl Traverse |
| 16 | Les Deux Alpes (`les-deux-alpes`) | Toura (48429617) | 40 m | Aiguile rouge |
| 17 | Aspen Mountain (`aspen-mountain`) | W 5th Ave (423694118) | 39 m | Norway |
| 18 | Alpental (`alpental`) | High Traverse (893957292) | 39 m | Hoadleys |
| 19 | Osorakan Snow Park (`osorakan-snow-park`) | 堀割コース (451793212) | 39 m | 連絡道 |
| 20 | Big Sky (`big-sky`) | Orbit (9000000000) | 38 m | Deepwater Bowl |

## Last piece missing (from the first 95 looked at)

The opposite fault: the line stops short of the run or lift it leads to. The made-up join leads on, but the skier sees a gap. The clear ones are in the queue, section 9; the extract would show whether the piece exists. Distance to the nearest other run:
Alta – Snowbird: Crooked Mile (1304917769, 100 m short); Alta – Snowbird: Wilbere Cutoff (265142735, 38 m short); Breckenridge: lake chutes (1389436190, 26 m short); Sugarloaf: Burnt Mountain (372778061, 73 m short); Galibier-Thabor: Églantiers (448553696, 25 m short); Crystal Mountain: Hamburger (1169790772, 49 m short); Taos Ski Valley: Edelweiss (53770181, 87 m short); Schweitzer Mountain: Happy Trails (328737068, 91 m short); Chamrousse: La Traversée du Rat (210617648, 28 m short); Hintertuxer Gletscher: Höllscharte (1459379402, 28 m short); Big Powderhorn Mountain: Reindeer (181549082, 45 m short); Mt Seymour: Pete's Glades (1052533615, 50 m short); Boreal Mountain: Mariposa (332415932, 54 m short); Zillertal Arena: 31b (1016646274, 39 m short); Mount Washington Alpine: Boomerang (769199967, 48 m short); La Thuile ski: Var Bellecombe (257135175, 103 m short); Lélex: Anémones (1544866380, 41 m short); Sölden: 6 (432769132, 42 m short); Perisher: unnamed (705711265, 44 m short); Silver Star Mountain: Attridge Run Out (1027262811, 81 m short); Whitefish Mountain: Wing and a Prayer (1006226414, 94 m short); Banff Sunshine Village: Sugar Bowl (842327942, 27 m short); Silver Star Mountain: Main Street Skiway (101143423, 74 m short); Holimont: West Connection (1030813743, 47 m short).

## All 314, busiest mountain first

Metres are from the point where the line is 10 m clear of the junction, so up to about 20 m less than in the queue. "Needs a look": cannot be told from the plan.

| Mountain | Ends |
| --- | --- |
| Whistler Blackcomb (`whistler-blackcomb`) | Blackcomb Home Run 48427915: 128 m, needs a look; Cafe Chute 1168308425: 109 m, last piece missing; Garnet Bowl 1167734532: 91 m, last piece missing; Jersey Cream Bowl 1314921771: 88 m, last piece missing; Flute Bowls Access 1173784971: 73 m, **goes on too far**; Blackcomb Home Run 1304534124: 66 m, needs a look; Sapphire Traverse 1354986264: 66 m, needs a look; Renegade Glade Area 1314921768: 64 m, last piece missing; Enchanted Forest Adventure Zone Glades 1314954229: 56 m, last piece missing; Nintendo Terrain Park 45884513: 51 m, last piece missing; Blackcomb Home Run 1169399416: 41 m, needs a look; Secret Bowl 1165666980: 26 m, **goes on too far** |
| Courchevel – Méribel (`courchevel-meribel`) | Praméruel 1437156523: 135 m, needs a look; Cave des Creux 976733663: 54 m, last piece missing; Mur 103026175: 36 m, last piece missing |
| Park City (`park-city`) | Tube 9000000000: 115 m, last piece missing |
| Big Sky (`big-sky`) | Kastle Rock (A-Z) 9000000005: 78 m, needs a look; Mr. Ed 9000000009: 75 m, last piece missing; Trident 9000000001: 61 m, **goes on too far**; Orbit 9000000000: 28 m, **goes on too far** |
| La Plagne (`la-plagne`) | Retour Lagrange Vacances - Aspen 805795418: 121 m, fine; Belle Plagne 263344681: 57 m, needs a look |
| Tignes – Val d'Isère (`tignes-val-disere`) | Couloir de petite balme 1382225842: 146 m, fine; an unnamed run 1390576813: 43 m, needs a look; an unnamed run 89751998: 30 m, needs a look |
| SkiWelt (`skiwelt`) | Südhang - Abfahrt II 331499742: 87 m, last piece missing |
| Espace Diamant (`espace-diamant`) | Montagnette 9000000001: 50 m, **goes on too far** |
| Palisades Tahoe (`palisades-tahoe`) | Fingers 248622079: 148 m, last piece missing; Paris Glades 9000000008: 81 m, last piece missing |
| Alta – Snowbird (`alta-snowbird`) | Lower Chip's 557342100: 100 m, last piece missing; Crooked Mile 1304917769: 94 m, last piece missing; Old Same Place 9000000003: 91 m, last piece missing; Alice Avenue 261414374: 76 m, last piece missing; Thunder Junction 557342077: 61 m, last piece missing; Miner's Road 994105784: 51 m, needs a look; Old Hollywood 9000000004: 50 m, last piece missing; Wilbere Cutoff 265142735: 29 m, last piece missing |
| Les Arcs (`les-arcs`) | La Forêt 820205614: 142 m, last piece missing; Marmottes 970386255: 128 m, last piece missing; Dou de l'Homme 1150161332: 45 m, needs a look |
| Zermatt – Cervinia (`zermatt`) | Kuhbodmen 54070470: 95 m, needs a look; Landtunnel 1132496344: 43 m, fine |
| Serre-Chevalier (`serre-chevalier`) | Vallons 1238802942: 120 m, last piece missing; Tetras 1104022103: 38 m, fine; Stde 1100587546: 37 m, last piece missing |
| Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | an unnamed run 1551944419: 66 m, fine; L'Eteygeon 1396775985: 58 m, needs a look |
| Breckenridge (`breckenridge`) | Cucumber #1 1391285384: 128 m, last piece missing; Whiff 1389341777: 101 m, fine; lake chutes 1389436190: 21 m, last piece missing |
| Crested Butte Mountain (`crested-butte-mountain`) | Keyhole 546201648: 136 m, last piece missing; Fish Bowl 549384200: 122 m, last piece missing; Morning Glory 546203790: 121 m, last piece missing; Headwall Upper Triangle 543411484: 113 m, last piece missing; Headwall Ridge Traverse 1046111489: 109 m, needs a look; Many Names Traverse 547150268: 100 m, needs a look; Teo 2 1046111372: 91 m, last piece missing; Solar Glaze 546204606: 72 m, last piece missing; Robel's 547137155: 72 m, last piece missing; Spellbound Traverse 1046111395: 48 m, last piece missing; Sunsteps 543550706: 45 m, last piece missing; Avery 546377586: 37 m, needs a look; Land of Little Giants 547150266: 21 m, needs a look |
| Zillertal Arena (`zillertal-arena`) | 55b 1016657374: 147 m, last piece missing; Skiweg Zell am Ziller 1408555980: 84 m, last piece missing; 31b 1016646274: 65 m, last piece missing |
| Winter Park (`winter-park`) | Freeriders 9000000002: 98 m, **goes on too far**; Spirit Chute 1160225954: 97 m, fine |
| Mammoth Mountain (`mammoth`) | Ricardo Bluffs 9000000005: 138 m, fine; Broadway 87096652: 136 m, fine; Paranoid Flats 87276366: 118 m, last piece missing; St. Anton 87096644: 84 m, last piece missing; Dry Creek 87217740: 81 m, last piece missing; Sliver 9000000002: 66 m, needs a look; Roller Coaster 87208054: 56 m, needs a look; Ralphie's 87096642: 55 m, **goes on too far** |
| Perisher (`perisher`) | an unnamed run 705711265: 68 m, last piece missing |
| Killington (`killington`) | Sunrise Trail 1092907192: 88 m, fine |
| Mayrhofen Hippach (`mayrhofen-hippach`) | an unnamed run 141195981: 61 m, last piece missing |
| Snow Space Salzburg (`snow-space-salzburg`) | Großunterbergabfahrt 550664427: 65 m, needs a look; Hirschkogel - blaue Abfahrt 125073196: 52 m, last piece missing; starjet 2 449713484: 28 m, **goes on too far** |
| Les Deux Alpes (`les-deux-alpes`) | Toura 48429617: 26 m, **goes on too far** |
| Banff Sunshine Village (`banff-sunshine-village`) | Engler's 155155535: 147 m, last piece missing; Kid's Play 686216627: 146 m, last piece missing; Hayes Hill 842327926: 142 m, last piece missing; Hayes Hill 842327925: 116 m, needs a look; Kid's Play 23302133: 89 m, needs a look; Corral Cut-off 23302080: 86 m, fine; Sugar Bowl 842327942: 43 m, last piece missing; Banff Avenue 51863597: 31 m, needs a look |
| Wolf Creek (`wolf-creek`) | Waterfall Gate 4A 1583568496: 87 m, needs a look; Prospector Traverse 1563629998: 58 m, last piece missing; Waterfall Gate 4 1583568494: 51 m, needs a look |
| Pra-Loup 1600 (`pra-loup-1600`) | Fouines 330679026: 104 m, needs a look |
| Lake Louise (`lake-louise`) | North Cornice 1577535107: 41 m, fine |
| Sugarloaf (`sugarloaf`) | Little Androscoggin Glade 1510195782: 134 m, needs a look; Adroscoggin Glade 1510195780: 127 m, needs a look; Edger 1 1510205579: 98 m, needs a look; Burnt Mountain 372778061: 69 m, last piece missing |
| Val Thorens (`val-thorens`) | Alpage 734896960: 89 m, last piece missing |
| Arapahoe Basin (`arapahoe-basin`) | Grand Portage 1561869960: 137 m, needs a look; East Wall Traverse 403551012: 117 m, needs a look |
| Telluride (`telluride`) | Silver Glade 9000000000: 122 m, last piece missing; The Fans 1165240589: 22 m, last piece missing |
| Galibier-Thabor (`galibier-thabor`) | Églantiers 448553696: 16 m, last piece missing |
| Sugarbush (`sugarbush`) | Way Back 32220999: 139 m, last piece missing |
| Aspen Snowmass (`aspen-snowmass`) | Cabin 1566844038: 54 m, **goes on too far** |
| Silver Star Mountain (`silver-star-mountain`) | Main Street Skiway 101143423: 116 m, last piece missing; Attridge Run Out 1027262811: 94 m, last piece missing; Soreback 66210589: 87 m, fine |
| Sölden (`solden`) | 6 432769132: 51 m, last piece missing |
| Crystal Mountain (`crystal-mountain`) | Blazing Elk 129727068: 126 m, last piece missing; SE Right 1170420246: 124 m, last piece missing; Hamburger 1169790772: 40 m, last piece missing |
| Castle Mountain (`castle-mountain`) | Sheriff 366522687: 127 m, last piece missing; Huckleberry Bowl 1465230902: 97 m, last piece missing |
| Whitefish Mountain (`whitefish-mountain`) | Wing and a Prayer 1006226414: 141 m, last piece missing |
| Mt. Hood Meadows (`mt-hood-meadows`) | Reservoir Hill 152946193: 109 m, fine |
| Stowe (`stowe`) | Lower Liftline 85361188: 121 m, fine |
| Fernie Alpine (`fernie-alpine`) | Corner Pocket 1513226008: 137 m, needs a look |
| Aspen Mountain (`aspen-mountain`) | Here's To... 1443980876: 86 m, last piece missing; Niagra 1049271286: 84 m, last piece missing; First Tracks 1443980879: 82 m, last piece missing; E. 5th Ave 423694108: 47 m, last piece missing; W 5th Ave 423694118: 31 m, **goes on too far** |
| Gore Mountain (`gore-mountain`) | Lower Darby 1218310835: 141 m, needs a look; 2B 252218954: 120 m, last piece missing |
| Sugar Bowl (`sugar-bowl`) | Lonesome Pine 879926766: 98 m, needs a look |
| Taos Ski Valley (`taos-valley`) | Lower Inferno 1038018188: 116 m, needs a look; Lower Inferno 1348416807: 97 m, needs a look; Edelweiss 53770181: 78 m, last piece missing |
| Mt. Bachelor (`mt-bachelor`) | Enchanted Forest 1559265631: 137 m, last piece missing |
| Purgatory (`purgatory`) | McCormack's Maze 378472005: 50 m, needs a look |
| Rosa Khutor (`rosa-khutor`) | Ozernaya 467819319: 79 m, needs a look; Triton 404919907: 50 m, last piece missing |
| Bromont Montagne d'Expérience (`bromont-montagne-d-experience`) | Edmonton 439493481: 69 m, fine; Sudbury 1343237649: 64 m, last piece missing |
| Great Divide (`great-divide`) | Bonanza 1213976966: 46 m, needs a look |
| Mount Bohemia (`mount-bohemia`) | Gollum 564158178: 136 m, needs a look; Asteroid 564133993: 116 m, needs a look; Meteor 1283824380: 88 m, needs a look; Mordor 564158170: 86 m, fine; Fireball 9000000005: 75 m, needs a look; Gummy Bear 9000000004: 57 m, needs a look; Tiny Bear 1283824378: 53 m, needs a look |
| Bogus Basin Mountain Recreation Area (`bogus-basin-mountain-recreation`) | To Superior 1299308382: 60 m, needs a look |
| Skigebiet Damüls-Mellau (`damuls-mellau`) | Halde 1446893654: 104 m, fine |
| Three Summits (`three-summits`) | Rampart 1357927954: 127 m, needs a look; Milwaukee Ridge 1314733653: 57 m, **goes on too far**; Beaver Lake 130428426: 50 m, needs a look |
| Mount Washington Alpine (`mount-washington-alpine`) | Crikey 769199968: 86 m, last piece missing; Boomerang 769199967: 78 m, last piece missing |
| Whiteface (`whiteface`) | High County Road 9000000002: 64 m, last piece missing |
| Bretton Woods (`bretton-woods`) | Peppersass 9000000004: 66 m, **goes on too far** |
| Bear Valley (`bear-valley`) | Australia St 9000000001: 117 m, last piece missing |
| Cannon Mountain (`cannon-mountain`) | Gary's 253645839: 139 m, needs a look; Rocket 253643254: 89 m, needs a look |
| Adelboden - Lenk (`adelboden-lenk`) | Route 12 475945504: 94 m, last piece missing; Sillerenbühl - Geils 608016420: 61 m, last piece missing |
| Montgenèvre (`montgenevre`) | 100 alta bis 665685407: 52 m, needs a look |
| Schweitzer Mountain (`schweitzer-mountain`) | Happy Trails 328737068: 88 m, last piece missing |
| Zieleniec (`zieleniec`) | an unnamed run 1362013708: 135 m, fine; an unnamed run 1557845881: 55 m, last piece missing |
| Thredbo (`thredbo`) | Golf Course Bowl Entry (Lower) 822598216: 94 m, needs a look |
| Zao Onsen (`zao-onsen`) | 竜山ゲレンデ 27089384: 63 m, last piece missing |
| La Molina (`la-molina`) | Dues Estacions 312370632: 125 m, needs a look |
| Kirkwood Mountain (`kirkwood-mountain`) | Lightning 249135816: 96 m, last piece missing; Button Bowl 130099933: 86 m, last piece missing |
| La Thuile ski (`la-thuile`) | Var Bellecombe 257135175: 118 m, last piece missing; Chalets 257132904: 72 m, last piece missing |
| Loon Mountain (`loon`) | an unnamed run 461623138: 116 m, fine |
| Chamrousse (`chamrousse-isere-13e89a`) | La Traversée du Rat 210617648: 26 m, last piece missing |
| 49° North Mountain (`49-north-mountain`) | Boothill 772029832: 118 m, needs a look |
| Marmot Basin (`marmot-basin`) | Old Road 1341205973: 63 m, needs a look |
| Holiday Valley (`holiday-valley`) | Champagne 256639525: 139 m, fine; Explorer 256631106: 23 m, **goes on too far** |
| Le Lioran (`le-lioran`) | Piquet 88279985: 54 m, last piece missing; an unnamed run 551913647: 53 m, needs a look |
| Loveland Basin (`loveland-basin`) | South Traverse of Continental Divide 1467918862: 55 m, needs a look |
| La Parva (`la-parva`) | Estadio Tórtolas 1358899188: 63 m, last piece missing; an unnamed run 696792708: 62 m, needs a look |
| Mount Rose Ski Tahoe (`mount-rose-tahoe`) | High Traverse 662529028: 109 m, needs a look; Mystic 1280641270: 86 m, last piece missing |
| Attitash Mountain (`attitash-mountain`) | Blueberry Boulevard 255926723: 60 m, fine |
| Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`) | an unnamed run 779706831: 87 m, **goes on too far**; an unnamed run 1472492761: 73 m, needs a look |
| Brundage Mountain (`brundage`) | Red Fox 13719649: 82 m, last piece missing |
| Mont-Sainte-Anne (`mont-sainte-anne`) | Le Canyon 200085528: 65 m, needs a look |
| Hintertuxer Gletscher (`hintertuxer-gletscher`) | Eissattel 1459379422: 110 m, last piece missing; Höllscharte 1459379402: 20 m, last piece missing |
| Boyne Mountain (`boyne-mountain`) | Traveler's Station Park 780730254: 29 m, needs a look |
| Revelstoke Mountain (`revelstoke-mountain`) | Stihl Life Glades 172832480: 113 m, last piece missing |
| Camelback Mountain (`camelback-mountain`) | Home Again 20389556929: 139 m, fine |
| Mt. Spokane (`mt-spokane`) | Smuggler's Notch 386396282: 93 m, last piece missing |
| Mont Sutton (`mont-sutton`) | Starlet 397730095: 122 m, needs a look |
| Hirmentaz - Les Habères (`hirmentaz-les-haberes`) | an unnamed run 315497111: 96 m, last piece missing |
| Bormio Ski (`bormio`) | Stella Alpina 3 1133560990: 33 m, needs a look |
| Greek Peak Mountain (`greek-peak-mountain`) | Spartan 1465226571: 30 m, needs a look; Keres 1465226568: 19 m, **goes on too far** |
| Mont Orford (`mont-orford`) | Magnum 408436786: 145 m, last piece missing |
| Mission Ridge (`mission-ridge`) | Windy Ridge 1484808112: 130 m, last piece missing; Windy 6 1484807628: 30 m, **goes on too far** |
| Anzère (`anzere`) | Les Masques supérieur 1235839790: 53 m, needs a look |
| Skiareál Klínovec (`skiareal-klinovec`) | an unnamed run 150407531: 60 m, needs a look |
| Apex Mountain (`apex-mountain`) | Westbank 374339421: 105 m, needs a look |
| Bansko (`bansko`) | Ski Road 1A 1149307771: 85 m, needs a look; an unnamed run 945029796: 47 m, needs a look |
| Bardonecchia (`bardonecchia`) | Campo Smith 44410256: 38 m, fine |
| The Highlands (`boyne-highlands`) | Valley View 778125124: 63 m, fine; North Tournament 778125132: 58 m, fine |
| Hafjell (`hafjell`) | Bøygen 1347793202: 57 m, last piece missing |
| Aprica (`aprica`) | Collegamento Magnolta - B 1125730337: 19 m, last piece missing |
| Big Powderhorn Mountain (`big-powderhorn-mountain`) | Cannonball 181549263: 54 m, last piece missing; Reindeer 181549082: 43 m, last piece missing |
| Skigebiet Garmisch-Classic (`garmisch-classic`) | Längenfelder Abfahrt I 202429912: 33 m, needs a look |
| Kicking Horse (`kicking-horse`) | 140 1548176969: 63 m, needs a look; 141 1548176970: 45 m, needs a look; 142 1548176971: 33 m, needs a look; 143 1548176972: 25 m, needs a look |
| Holimont (`holimont`) | Corkscrew 1030813751: 91 m, fine; West Connection 1030813743: 79 m, last piece missing; Snow Bird 1030813755: 29 m, fine |
| Burke Mountain (`burke`) | Enchanted Forest 235742407: 120 m, needs a look |
| Ragged Mountain (`ragged`) | Rags to Riches 1472374194: 114 m, last piece missing; Miss Behavin' 1472374187: 92 m, last piece missing |
| Jiminy Peak (`jiminy-peak`) | Left Bank 205007454: 92 m, last piece missing; The Mogul Thing 205006649: 30 m, last piece missing |
| Janské Lázně - Černá hora (`janske-lazne-cerna-hora`) | Ford Černohorská 99006707: 116 m, last piece missing |
| Jakobshorn (`jakobshorn`) | an unnamed run 551029608: 90 m, needs a look |
| Brigels-Waltensburg-Andiast, Brigels-Waltenburg-Andiast, Breil-Vuorz-Andiast (`brigels-waltensburg-andiast-brigels-walt`) | Denter Vals 22932918: 56 m, needs a look |
| Grouse Mountain (`grouse-mountain`) | Coffin 39838257: 106 m, needs a look |
| Borovets (`borovets`) | an unnamed run 895659859: 111 m, needs a look |
| Sansicario (`sansicario`) | 25 54611718: 134 m, needs a look |
| Sörenberg (`sorenberg`) | an unnamed run 784508731: 143 m, last piece missing |
| Kelly Canyon (`kelly-canyon`) | an unnamed run 1106950887: 68 m, last piece missing |
| Sudelfeld - Bayrischzell (`sudelfeld-bayrischzell`) | Freeridecross 97412280: 53 m, last piece missing |
| Ishiuchi Maruyama (`ishiuchi-maruyama`) | an unnamed run 1364266085: 109 m, needs a look |
| Schuss Mountain (`schuss-mountain`) | Salsa 1113472304: 122 m, needs a look; Over 1113396722: 43 m, needs a look |
| Stoneham (`touristique-stoneham`) | La Laurentienne 271649889: 136 m, fine |
| Mt Seymour (`mt-seymour`) | Pete's Glades 1052533615: 67 m, last piece missing |
| Alpental (`alpental`) | High Traverse 893957292: 29 m, **goes on too far**; Homework 1357896474: 22 m, **goes on too far** |
| Madarao Kogen Mountain (`madarao-kogen-mountain`) | Adventure Aisle 995347748: 24 m, **goes on too far** |
| Mt. Brighton (`mt-brighton`) | Cheetah 1057669076: 36 m, last piece missing |
| Hochkar (`hochkar`) | an unnamed run 1347541210: 84 m, needs a look |
| Hovden Alpinsenter (`hovden-alpinsenter`) | Setesdølen 82568186: 28 m, last piece missing |
| Owl's Head (`owl-s-head`) | Panorama 355196809: 79 m, **goes on too far** |
| Thaiwoo (`resort-hebei-10ae86`) | 4B - Polka 738105358: 149 m, fine |
| Dombay (`dombay`) | Учебный склон 418460740: 124 m, needs a look |
| Lélex (`lelex`) | Anémones 1544866380: 123 m, last piece missing |
| Manning Park (`manning-park`) | an unnamed run 538424267: 123 m, needs a look |
| Jackson Creek Summit (`jackson-creek-summit`) | Torrent 997277243: 66 m, needs a look |
| Marble Mountain (`marble-mountain`) | Old Sam 1370751503: 146 m, fine |
| West Mountain (`west-mountain`) | A.O.A 256446312: 18 m, fine |
| Bluewood (`bluewood`) | an unnamed run 1282016587: 110 m, last piece missing |
| Mount Kato (`mount-kato`) | Birch Pass 1415487847: 65 m, last piece missing |
| Ancelle (`ancelle`) | an unnamed run 1174255404: 27 m, needs a look |
| Le Semnoz (`le-semnoz`) | P'tits Loups 1551981245: 56 m, needs a look |
| Boreal Mountain (`boreal-mountain`) | Halfpipe 1042765280: 133 m, needs a look; Mariposa 332415932: 45 m, last piece missing; Juniper 332415930: 39 m, **goes on too far**; Ponderosa 332415933: 35 m, **goes on too far** |
| Estació d'esquí i muntanya Vallter 2000 (`estacio-d-esqui-i-muntanya-vallter-2000`) | El Xalet 296573912: 19 m, needs a look |
| Kittelfjäll (`kittelfjall`) | Transport 1110121919: 121 m, needs a look; Transport 1110121952: 26 m, **goes on too far** |
| Ski Morin Heights (`morin-heights`) | Accès 903187921: 146 m, needs a look; Accès 1448133556: 137 m, fine; Accès 1448133557: 83 m, needs a look |
| Horseshoe Valley (`horseshoe-valley`) | Roundup 275134148: 92 m, needs a look |
| Cima Piazzi – San Colombano (`cima-piazzi-san-colombano`) | an unnamed run 116652372: 72 m, needs a look |
| Wild Mountain (`wild-mountain`) | You Asked For It 503901873: 91 m, last piece missing |
| Canyon (Ski Red Deer) (`canyon-red-deer`) | Short Lived 971533250: 147 m, needs a look |
| Christie Mountain (`christie-mountain`) | Chipmunk 1339944210: 80 m, needs a look |
| Mont Ripley (`mont-ripley`) | Certified 997586592: 81 m, last piece missing |
| Monte Pora (`monte-pora`) | Raccordo Cima Pora - Vareno 1116082738: 110 m, needs a look |
| Osorakan Snow Park (`osorakan-snow-park`) | 堀割コース 451793212: 30 m, needs a look |
| Labrador Mountain (`labrador-mountain`) | Upper Crossover 1333332806: 52 m, last piece missing |
| Leysin (`leysin`) | an unnamed run 48740074: 131 m, needs a look; an unnamed run 48740095: 85 m, needs a look |
| Beitostølen Skisenter (`beitostlen-skisenter`) | Parkløypa 1360097807: 30 m, **goes on too far** |
| Buena Vista (`buena-vista`) | South Ridge 1318025020: 109 m, needs a look |
| Beech Mountain (`beech-mountain`) | Oz Road 1249783581: 30 m, needs a look |
| Station de ski Mont-Édouard (`de-mont-edouard`) | La Cache 997221443: 40 m, last piece missing |
| Nordic Mountain (`nordic-mountain`) | Tubing Lanes 736284361: 115 m, fine |
| Song Mountain (`song-mountain`) | Old Smoothie 1333662144: 76 m, fine |
| Ski&Bike Špičák (`bike-spicak`) | an unnamed run 87365665: 118 m, needs a look |
| Les Paccots (`les-paccots`) | La Cierne intermédiaire 1473439905: 108 m, needs a look |
| Rifflsee (`rifflsee`) | Rifflsee Talabfahrt 712552152: 148 m, fine |
| Gorny Vozdukh Mountain Air (`gorny-vozdukh-mountain-air`) | Ски-кросс 568679986: 56 m, needs a look |
| Shijinglong (`shijinglong`) | 4 880068896: 131 m, fine |
| Centre Vorlage (`centre-vorlage`) | Cream Puff 30904327: 144 m, fine |
| Queyras - Arvieux (`queyras-arvieux`) | Les Grangettes 952761807: 128 m, last piece missing |
| Scopello / Alpe di Mera (`scopello-alpe-di-mera`) | Rientro Capricorno 1582412236: 43 m, needs a look |
| Detroit Mountain (`detroit-mountain`) | Thunder Road 774713498: 56 m, fine |
| Poley Mountain (`poley-mountain`) | an unnamed run 320037766: 68 m, last piece missing |
| Brantling Ski Slopes (`brantling-slopes`) | Zig Zag 1358231780: 48 m, last piece missing |
| Martinské Hole (`martinske-hole-zilina-065bb4`) | Ratračka 557535696: 148 m, last piece missing |
| Ski Sawmill Family (`sawmill-family`) | Forester Trail 392534881: 65 m, last piece missing |
| Kusatsu Onsen (`kusatsu-onsen`) | 夏道コース 487389706: 131 m, needs a look |
| Marmolada (`marmolada`) | Serrai di Sottoguda 1421584040: 63 m, needs a look |
| Novinki (`novinki`) | an unnamed run 97284755: 40 m, last piece missing |
| Severní svahy (`severni-svahy`) | Žlutá 1049126540: 48 m, needs a look |
| Varingskollen (`varingskollen`) | Terrengparken 676289909: 48 m, last piece missing |
| Prali (`prali`) | an unnamed run 298234716: 130 m, last piece missing |
| Woodward (`woodward`) | Front Line 1219604057: 125 m, last piece missing |
| Bellwald (`bellwald`) | an unnamed run 372636702: 107 m, needs a look |
| Gulmarg (`gulmarg`) | an unnamed run 1479259468: 79 m, needs a look |
| Hilltop (`hilltop`) | an unnamed run 938218283: 114 m, needs a look |
| Wispile – Gstaad (`wispile-gstaad`) | Moosfangstrasse 1488531082: 39 m, last piece missing |
| Laiyuan Qishan Ski Resort (`resort-hebei-b2201b`) | M5 1347762376: 110 m, needs a look |
| Ådneram Skitrekk (`adneram-skitrekk`) | an unnamed run 1246618033: 42 m, needs a look |
| Hohwald Beatenberg (`hohwald-beatenberg`) | an unnamed run 1081798357: 48 m, **goes on too far** |

## Not covered

- 491 more lower ends go on in the same way but stop near a lift station (342) or in a village (149); they were only counted.
- 879 upper ends start above the first junction (432 of them in the open); only counted. A start above the first junction is often real: a ridge or a traverse.
- Judged from the live maps alone. No resort map, aerial photo or OpenStreetMap was opened.

## Cut off without a rebuild, live since 2026-12-23

`tools/cut_ends.py`, each place looked at again. The run ends at the run it meets and stays joined to it; only its line,
length and lowest height change. Whole map compared before and after: no run lost, and from no place fewer lifts or runs
reached, at any level and uphill setting. All ten maps are live since 2026-12-23 with the new build below.

| Map | Run | Cut | Length | Build before | Live build |
| --- | --- | --- | --- | --- | --- |
| `juwel-alpbachtal-wildschonau` | unnamed (779706831) | 97 m | 203 to 106 m | 632f3e676afc | 9477a47f1a91 |
| `three-summits` | Milwaukee Ridge (1314733653) | 65 m | 186 to 121 m | e571ec19a4f4 | d317195f5d11 |
| `aspen-snowmass` | Cabin (1566844038) | 62 m | 469 to 407 m | fa64e2b563ce | ca5ec83a7160 |
| `hohwald-beatenberg` | unnamed (1081798357) | 55 m | 863 to 808 m | 4317e91c280d | e6e51b3e12f4 |
| `boreal-mountain` | Juniper (332415930) | 49 m | 312 to 263 m | a3b977a7cd78 | 4e4ce3d445bc |
| `boreal-mountain` | Ponderosa (332415933) | 44 m | 329 to 285 m | a3b977a7cd78 | 4e4ce3d445bc |
| `snow-space-salzburg` | starjet 2 (449713484) | 42 m | 1512 to 1470 m | fd2427f6071e | 67f6ccf9d1a8 |
| `mission-ridge` | Windy 6 (1484807628) | 41 m | 219 to 178 m | fdc3ba557335 | 085bfe1a3a6a |
| `beitostlen-skisenter` | Parkløypa (1360097807) | 38 m | 178 to 140 m | b2f71958b8e7 | 4ec99036dabb |
| `holiday-valley` | Explorer (256631106) | 33 m | 987 to 954 m | 4b2cce2257c6 | f92086a21cc3 |
| `madarao-kogen-mountain` | Adventure Aisle (995347748) | 32 m | 538 to 506 m | 074c3edb6e5a | cb569f4ea1fc |

Not cut, 14 ends:

- **Something hangs on the end:** Homework at Alpental, Panorama at Owl's Head, Toura at Les Deux Alpes (a mapped path starts
  there), Orbit and Trident at Big Sky (joined to each other and to Horseshoe Bowl), Secret Bowl at Whistler (joins to
  Purple Haze), Transport at Kittelfjäll.
- **No shared point at the junction:** Keres at Greek Peak, Ralphie's at Mammoth. They need a join made first.
- **The resort's map must be read first, the run may go on:** Peppersass at Bretton Woods, Freeriders at Winter Park,
  Montagnette at Espace Diamant (all three drawn by us).
- **May really go on:** High Traverse at Alpental and Flute Bowls Access at Whistler, both ways into open ground.
