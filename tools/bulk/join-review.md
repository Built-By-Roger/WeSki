# Where runs join: what the allow-lists hold

Made 2026-12-23 from the live maps of the 150 busiest mountains (the 120 of `hand-check-priority.md` and the next 30 by runs + 3 x lifts). **No map and no fixture was changed.** Offline: no resort map was opened, so a fix that needs one says so.

How it was judged: `tools/check_connections.py` on the live copies, then the app's own directions (`src/routing.js`) with the terrain, from every lift top to every lift base and to every run the skier's limit allows, at all four limits. A made-up join is wrong when it is steeper than the harder of the two runs it links calls for (over 14 degrees on green, 22 blue, 35 black, 45 expert) or climbs more than 15 m while the directions say "ski". Heights are from the map's own terrain; nothing was tried on snow.

Repeat it with `tools/bulk/join_review.mjs` (how, at its top).

## Totals

| What | Items | A skier is led wrong or sees something wrong | True on the mountain, but the app says nothing, or needs a look | Harmless |
| --- | --- | --- | --- | --- |
| Dead ends | 146 | 29 | 94 | 23 |
| Runs no lift reaches | 37 | 0 | 34 | 3 |
| Lift ends with no run | 13 | 0 | 0 | 13 |
| Doubled runs | 70 | 6 | 0 | 64 |
| Runs on past the last junction | 18 | 0 | 2 | 16 |
| Long made-up joins | 454 | 53 | 43 | 358 |
| **All** | **738** | **88** | **173** | **477** |

- Overshoots and made-up joins are in **no** allow-list the test guards: `tests/connection-maps.js` guards only runs no lift reaches, dead ends, lift ends, lifts outside the network, climbing "ski" joins and doubles. A new one would pass unseen.
- 4,588 further long "joins" are real walking paths from OpenStreetMap: harmless, not counted.
- Loose ends close to a run ("near"), lifts outside the network and climbing joins: none on these maps.
- 81 fixture lines are for problems the live maps no longer have (34 unreached runs, 24 dead ends, 19 doubles, 2 lift ends, 2 lifts outside). They can go when the fixtures are next touched.
- The third column for made-up joins holds those that are too steep or climb, but that no route from a lift used in this test.

## First of all: two walks of over 700 m that are the only way (controller, 2026-12-23)

Both are straight lines nobody confirmed. With #657 directions use them only when nothing else leads there, only for a
skier whose limit covers them, and say "way not confirmed". The real way has to be drawn from the resort's own map.

| Mountain | Line | What hangs on it |
| --- | --- | --- |
| Crystal Mountain (`crystal-mountain`) | Silver Basin to Easy Street, 1,218 m, climbs 34 m, black ground, made by the build | the only way from the top of Chair 6 to every other lift; green and blue skiers get "no route" there. No permitted source yet: the resort's site answers with a bot-protection page |
| Mount Washington Alpine (`mount-washington-alpine`) | Eagle Express to Gold Digger and Paydirt, 1,014 m, climbs 57 m, double black ground, config `links` | the only way into 17 runs, for double black skiers. The resort's 2024-25 map draws nothing from Eagle Express: the way goes along the ridge from the top of the Boomerang chair (a hike of 346 m, 18 m of climb). Rows 411 and 456 of `rebuild-queue.md` (aerial's branch) say what to change at the rebuild |

Measure a join's climb on the way over the ground that climbs least before removing it for its climb: aerial found
Deer Valley's 50 m to be 9 m, Alta's 18 m to be 2 m and Wolf Creek's 18 to 28 m to be 8 to 11 m; Montgenèvre's 34 m stays.
The Palisades Tahoe joins are judged in rows 465 to 469 of the same queue. Two of them are the only way in today, so
neither is simply taken out: Lone Pine to Knob Hill is replaced by the way over 906204551, as a walk (Knob Hill is
reached from Lake View), and Keyhole Slopes to South Face by the High Traverse, which is in the config now.

## The worst twenty

| No. | Mountain | What happens to the skier |
| --- | --- | --- |
| 1 | Crystal Mountain | From Silver Basin the directions "ski" 859 to 920 m straight to Queens. The line climbs 92 to 98 m over a ridge, with ground up to 45 degrees. The config notes say "check on the trail map"; that was not done. Two more such joins there (Boxcar 1,089 m, Silver Basin 1,218 m). |
| 2 | Kronplatz | Everyone who takes the Ried run is told to ski 251 m to the Ried lift over ground up to 33 degrees with 23 m of climb. The run is blue, and it is the only way on. |
| 3 | Mount Washington Alpine | Eagle Express to Paydirt: 1,014 m straight, up to 39 degrees, 57 m of climb, counted as skiing. |
| 4 | Mount Washington Alpine | Boomerang chair to Copper Glades: 955 m straight with 139 m of climb, counted as skiing. |
| 5 | Keystone | Nine listed runs in Independence Bowl and the Outback bowls: the app leads in, and there is no way out on the map and no warning. |
| 6 | Val Gardena | A made-up join of 204 m, up to 35 degrees, leads to an unnamed green run (way 1479527780), offered to green skiers. |
| 7 | Zermatt | Hohtälli to White Hare: 181 m across open ground up to 24 degrees between blue runs; the only way onto White Hare, used on 129 lift-to-lift trips at the blue limit. |
| 8 | Pra Loup | Agneaux to Fouines: 383 m over ground up to 25 degrees with 33 m of climb, between blue runs, used at the green limit. |
| 9 | Mt. Bachelor | From the summit chair 1,002 to 1,063 m straight down the open cone to three catch lines, 434 m lower, up to 36 degrees; the directions do not name it. |
| 10 | Planai | An unnamed green piece lies on the black Skiweg zur Jagerabfahrt: an easier sign on a black run. Also in the build that waits. |
| 11 | Palisades Tahoe | Alpine Bowl chair to D7: 394 m with 33 m of climb, counted as skiing. **Entry written** (a walk). |
| 12 | Palisades Tahoe | Lone Pine to Knob Hill: 272 m with 23 m of climb, counted as skiing, used on 86 trips at the green limit. |
| 13 | Palisades Tahoe | Keyhole Slopes to South Face: 280 m across a face up to 43 degrees with 32 m of climb. |
| 14 | Peyragudes | Vallée Blanche and Petite Vallée, both blue, end 195 m below the nearest lift base with no warning. |
| 15 | Serfaus-Fiss-Ladis | Südabfahrt, a listed green run, stops 610 to 930 m from the village lifts; no directions from its end. |
| 16 | Whistler Blackcomb | Cafe Chute, The Bite, Playland and Bad Attitude stop 89 to 130 m short of the run below: no directions from their ends. **Entries written.** |
| 17 | Powder Mountain | Friend Zone to Energizer: 280 m with 33 m of climb, counted as skiing; the only way on. |
| 18 | Big Sky | Big Couloir to Upper A-Z Chutes (74 m of climb) and Trident to Horseshoe Bowl (up to 48 degrees), expert ground, not named in the directions. |
| 19 | Taos | A path to Lower Inferno: 255 m with 23 m of climb and up to 29 degrees, used at the green and blue limits. |
| 20 | Kronplatz | 2d Weiden, 0 Lumen and 0, two of them listed, end at 1,480 m with no lift and no warning. |

## What the code should do (four causes behind most rows)

Not changed here: each needs its own issue.

1. **The build measures a join's climb only between its two ends** (`build_data.py`, "uphill ski joins"). A straight line over a ridge passes. It should measure along the line.
2. **Directions never check a made-up ski join** (`routing.js`, `leg`): it costs almost nothing, is not compared with the skier's limit, and its metres are folded into the step before it with no word (`_describe`). The short cut-across rule already refuses more than 25% on unmapped ground; made-up joins skip it.
3. **No notice that a run has no lift back.** The app leads into a dead end like into any other run.
4. **No config key removes a join the build made itself.** `links` only adds. A key such as `no_join` would let the hand checks fix the rows marked "made by the build".

## The table

90 rows. "Extract" = needs a rebuild from a new OpenStreetMap extract. **written** = the entry is in `tools/resorts/<id>.json`, with a `rebuild_note`; the map is not rebuilt. A branch in brackets has changed that mountain's files: merge first.

| Mountain | Run or lift | What is wrong | Config entry that fixes it | Extract |
| --- | --- | --- | --- | --- |
| Alta – Snowbird (`alta-snowbird`) (ne2 ratings) | Greeley Hill | dead end: no way on; Home Run is 112 m away, 4 m higher, 11 m of climb between | not clear: `["trail:Greeley Hill (bottom)", "trail:Home Run"]` (becomes a walk) | yes |
| Bad Kleinkirchheim (`bad-kleinkirchheim`) (aerial ratings) | FIS K70 | dead end: listed race run; ends in the valley with no lift nearer than 1.2 km on the map | resort map: where the way out goes | yes |
| Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) (aerial ratings) | McCoy's Skiway | dead end: listed; ends 330 m from and 48 m below the nearest run | resort map: where the way out goes | yes |
| Keystone (`keystone`) | Revolution | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Midnight Ride | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Patriot | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Liberty Trees | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Liberty | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Two If By Sea | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Indy Face | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | Independence Bowl | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Keystone (`keystone`) | The Windows | dead end: listed bowl run; the app leads in, and there is no way out: the nearest run is over 400 m away and 130 to 180 m higher | resort map: where the way out goes (a drawn run-out in `extra_trails`, or a "no lift back" notice) | yes |
| Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) (ne2 ratings) | 2d Weiden | dead end: listed runs that end at 1,480 m with no lift; the ground falls on another 218 m to Sylvester | resort map: where the way out goes | yes |
| Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) (ne2 ratings) | 0 Lumen | dead end: listed runs that end at 1,480 m with no lift; the ground falls on another 218 m to Sylvester | resort map: where the way out goes | yes |
| Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) (ne2 ratings) | 0 | dead end: listed runs that end at 1,480 m with no lift; the ground falls on another 218 m to Sylvester | resort map: where the way out goes | yes |
| Mount Bohemia (`mount-bohemia`) | Wild Bill | dead end: no way on; an unlisted track passes 104 m away, level, along a 21 degree side slope | not clear: `["trail:Wild Bill (bottom)", "trail:#517748940"]` if the resort map shows it | yes |
| Mount Washington Alpine (`mount-washington-alpine`) | Billabong | dead end: stops 125 m short of Boomerang, no way on | **written**: `["trail:Billabong (bottom)", "trail:Boomerang"]` | yes |
| Mount Washington Alpine (`mount-washington-alpine`) | (unnamed run 83) | dead end: green cat track that ends 219 m above double black Copper Glades | not joined on purpose (green onto double black); resort map: where the way out goes | yes |
| Peyragudes (`peyragudes`) (aerial ratings) | Vallée Blanche | dead end: blue; ends 514 m from and 195 m below the nearest lift base | resort map: where the way out goes (a lift or shuttle at the bottom?) | yes |
| Peyragudes (`peyragudes`) (aerial ratings) | Petite Vallée | dead end: blue; ends 514 m from and 195 m below the nearest lift base | resort map: where the way out goes (a lift or shuttle at the bottom?) | yes |
| Serfaus Fiss Ladis (`serfaus-fiss-ladis`) | Südabfahrt | dead end: listed green run; two of its ends stop 610 to 930 m from the village lifts | resort map: where the way out goes; then `["trail:Südabfahrt (bottom)", "<lift> (base)"]` | yes |
| Telluride (`telluride`) (aerial ratings) | Marmot | dead end: no way on: the way down to Meadows (728 m) is missing on the live map | already in the config: `["trail:Lower Galloping Goose (bottom)", "trail:Meadows"]`; check Marmot and Bridges after the rebuild | yes |
| Telluride (`telluride`) (aerial ratings) | Lower Galloping Goose | dead end: no way on: the way down to Meadows (728 m) is missing on the live map | already in the config: `["trail:Lower Galloping Goose (bottom)", "trail:Meadows"]`; check Marmot and Bridges after the rebuild | yes |
| Telluride (`telluride`) (aerial ratings) | Bridges | dead end: no way on: the way down to Meadows (728 m) is missing on the live map | already in the config: `["trail:Lower Galloping Goose (bottom)", "trail:Meadows"]`; check Marmot and Bridges after the rebuild | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | The Bite | dead end: stops 89 m short of Jersey Cream, no way on | **written**: `["trail:The Bite (bottom)", "trail:Jersey Cream"]` | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Sapphire Chutes | dead end: no way on; Glacier Road is 190 m away with a 13 m climb between | not clear: resort map: where the way out goes | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Bad Attitude | dead end: stops 130 m short of Ruby Bowl, no way on | **written**: `["trail:Bad Attitude (bottom)", "trail:Ruby Bowl"]` | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Playland | dead end: stops 129 m short of Glacier Road, no way on | **written**: `["trail:Playland (bottom)", "trail:Glacier Road"]` | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Cafe Chute | dead end: stops 93 m short of Tree Fall, no way on | **written**: `["trail:Cafe Chute (bottom)", "trail:Tree Fall"]` | yes |
| Adelboden - Lenk (`adelboden-lenk`) | Chatzenhubel - Bergläger ~ Sillerenbühl - Bergläger | drawn twice: unlisted blue (easier) line on the ground of the listed red run | `drop_ways` or `way_names` once the resort map says which it is | yes |
| Le Grand Domaine (`le-grand-domaine`) | Combe du Mottet ~ Pierrafort | drawn twice: unlisted green piece "Pierrafort" (1463898332, 243 m) on the red Combe du Mottet | `drop_ways`: 1463898332, after checking its links | yes |
| Park City (`park-city`) | Lite's Out bottom | runs on 76 m past its last junction, more than the build trims (45 m) | resort map: does the run really go on? If not, `split_ways` at the junction and `drop_ways` for the rest | yes |
| Planai & Hochwurzen (`planai-hochwurzen`) | (unnamed run 45) ~ Skiweg zur Jagerabfahrt | drawn twice: an unnamed, unlisted **green** piece (way 172672379) drawn over the black Skiweg zur Jagerabfahrt: a skier sees an easier sign on a black run. The waiting build still has it (as run 44) | `drop_ways`: 172672379, after checking that no other run needs it as a link | yes |
| Snowbasin (`snowbasin`) | Middle Bowl Cirque top | runs on 103 m past its last junction, more than the build trims (45 m) | resort map: does the run really go on? If not, `split_ways` at the junction and `drop_ways` for the rest | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Zudrell's ~ Zurdell's Glades | drawn twice: the same glade twice, neither listed, the second copy one level easier | `drop_ways`: the easier copy | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Wolverine Trees ~ Wolverine Trees Glades | drawn twice: the same glade twice, neither listed, the second copy one level easier | `drop_ways`: the easier copy | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Coyote Trees ~ Coyote Trees Glades Area | drawn twice: the same glade twice, neither listed, the second copy one level easier | `drop_ways`: the easier copy | yes |
| Big Sky (`big-sky`) | Big Couloir → Upper A-Z Chutes | made-up 327 m "ski" join climbs 74 m on the way; up to 44 degrees; used between lifts at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Big Sky (`big-sky`) | Trident → Horseshoe Bowl | made-up 157 m "ski" join up to 48 degrees; used between lifts at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Copper Mountain (`copper-mountain`) | Mountain Chief → Buzzard's Alley | made-up 273 m "ski" join climbs 17 m on the way; used between lifts at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Crystal Mountain (`crystal-mountain`) | Powder 8s → Queens | made-up 920 m "ski" join climbs 98 m on the way; up to 45 degrees; used between lifts at limit green, blue, black | `links`: replace `["trail:Powder 8s (bottom)", "trail:Queens"]`, once the resort map shows the real way | yes |
| Crystal Mountain (`crystal-mountain`) | SE Right → Queens | made-up 859 m "ski" join climbs 92 m on the way; up to 42 degrees; used between lifts at limit expert | `links`: replace `["trail:SE Right (bottom)", "trail:Queens"]`, once the resort map shows the real way | yes |
| Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) (ne2 ratings) | Ried → Ried | made-up 251 m "ski" join climbs 23 m on the way; up to 33 degrees; used between lifts at limit green, blue, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Mount Washington Alpine (`mount-washington-alpine`) | way 1357135028 → Paydirt | made-up 1014 m "ski" join climbs 57 m on the way; up to 39 degrees; used between lifts at limit green | `links`: replace `["Eagle Express (top)", "trail:Paydirt"]`, once the resort map shows the real way | yes |
| Mount Washington Alpine (`mount-washington-alpine`) | Boomerang → Copper Glades | made-up 955 m "ski" join climbs 139 m on the way; up to 34 degrees; used between lifts at limit expert | `links`: replace `["Boomerang (top)", "trail:Copper Glades"]`, once the resort map shows the real way | yes |
| Palisades Tahoe (`palisades-tahoe`) | Barn Road → D7 | made-up 394 m "ski" join climbs 33 m on the way; used between lifts at limit green, blue | **written**: `["Alpine Bowl (top)", "trail:D7", "hike"]` (shown as a walk) | yes |
| Palisades Tahoe (`palisades-tahoe`) | Keyhole Slopes → South Face | made-up 280 m "ski" join climbs 32 m on the way; up to 43 degrees; used between lifts at limit green, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Palisades Tahoe (`palisades-tahoe`) | Lone Pine → Knob Hill | made-up 272 m "ski" join climbs 23 m on the way; used between lifts at limit green | made by the build: no config key removes it (see "What the code should do") | yes |
| Powder Mountain (`powder-mountain`) | Friend Zone → Energizer | made-up 280 m "ski" join climbs 33 m on the way; used between lifts at limit green, blue | made by the build: no config key removes it (see "What the code should do") | yes |
| Pra-Loup 1600 (`pra-loup-1600`) | Agneaux → Fouines | made-up 383 m "ski" join climbs 33 m on the way; up to 25 degrees; used between lifts at limit green | made by the build: no config key removes it (see "What the code should do") | yes |
| Taos Ski Valley (`taos-valley`) (aerial ratings) | path → Lower Inferno | made-up 255 m "ski" join climbs 23 m on the way; used between lifts at limit green, blue | made by the build: no config key removes it (see "What the code should do") | yes |
| Zermatt – Cervinia (`zermatt`) | Hohtälli → White Hare | made-up 181 m "ski" join up to 24 degrees; used between lifts at limit green, blue, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Alta – Snowbird (`alta-snowbird`) (ne2 ratings) | Baldy Chutes → East Baldy | made-up 184 m "ski" join climbs 18 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Arapahoe Basin (`arapahoe-basin`) | path → North Pole | made-up 184 m "ski" join climbs 18 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) (aerial ratings) | Bedstraw → Rihubarb Skiway | made-up 288 m "ski" join climbs 22 m on the way; up to 19 degrees; used to reach the run at limit green, blue, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Big Sky (`big-sky`) | way 1461982321 → Kircher's Cliffs | made-up 216 m "ski" join climbs 18 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Big Sky (`big-sky`) | Dirtbag Wall → Bonecrusher Hiking Area | made-up 254 m "ski" join climbs 24 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Big Sky (`big-sky`) | Upper A-Z Chutes → Headwaters Hiking Area | made-up 250 m "ski" join climbs 27 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Breckenridge (`breckenridge`) | Felicity → E.S.P. | made-up 332 m "ski" join climbs 40 m on the way; used to reach the run at limit blue, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Breckenridge (`breckenridge`) | Serenity Bowl → Rapture | made-up 220 m "ski" join climbs 16 m on the way; used to reach the run at limit blue, black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Crested Butte Mountain (`crested-butte-mountain`) | North Face Cliffs → High Life | made-up 187 m "ski" join climbs 26 m on the way; up to 39 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Crested Butte Mountain (`crested-butte-mountain`) | The Peak → Hall of Fame | made-up 191 m "ski" join climbs 21 m on the way; up to 44 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Crystal Mountain (`crystal-mountain`) | Otto Bahn → O-Meadows | made-up 190 m "ski" join up to 52 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Deer Valley (`deer-valley`) | Daly Chute 6 → X-Files | made-up 357 m "ski" join climbs 50 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Kirkwood Mountain (`kirkwood-mountain`) | Notch chute → Sisters' Chute | made-up 222 m "ski" join climbs 47 m on the way; up to 52 degrees; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Kirkwood Mountain (`kirkwood-mountain`) | The Wall → Notch chute | made-up 375 m "ski" join climbs 26 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Montgenèvre (`montgenevre`) | Montquitaine → 99 tris | made-up 338 m "ski" join climbs 37 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Mount Washington Alpine (`mount-washington-alpine`) | way 1357135028 → D1 Trees | made-up 493 m "ski" join climbs 22 m on the way; up to 41 degrees; used to reach the run at limit black, expert | `links`: replace `["Eagle Express (top)", "trail:D1 Trees"]`, once the resort map shows the real way | yes |
| Mt. Bachelor (`mt-bachelor`) | Cirque Bowl → The Moraine | made-up 183 m "ski" join climbs 22 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Mt. Bachelor (`mt-bachelor`) | Summit Express → East Catchline | made-up 1002 m "ski" join up to 36 degrees; used to reach the run at limit black, expert | `links`: replace `["Summit Express (top)", "trail:East Catchline"]`, once the resort map shows the real way | yes |
| Mt. Hood Meadows (`mt-hood-meadows`) (aerial ratings) | Super Bowl → Highlands | made-up 274 m "ski" join climbs 34 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Palisades Tahoe (`palisades-tahoe`) | Barn Road → Sun Bowl | made-up 334 m "ski" join climbs 50 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Palisades Tahoe (`palisades-tahoe`) | Granite Chief Peak → Granite Glades | made-up 182 m "ski" join climbs 22 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Palisades Tahoe (`palisades-tahoe`) | Sun Bowl → West Gully | made-up 406 m "ski" join climbs 38 m on the way; used to reach the run at limit black, expert | `links`: replace `["trail:Sun Bowl (bottom)", "trail:West Gully"]`, once the resort map shows the real way | yes |
| Park City (`park-city`) | Rhino → Scott's Bowl | made-up 346 m "ski" join climbs 28 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Powder Mountain (`powder-mountain`) | Carpe Diem → Y Chute | made-up 375 m "ski" join climbs 37 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Powder Mountain (`powder-mountain`) | James Face → Carpe Diem | made-up 332 m "ski" join climbs 27 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Powder Mountain (`powder-mountain`) | Once In A Lifetime → South | made-up 392 m "ski" join climbs 26 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Powder Mountain (`powder-mountain`) | Y Chute → K2 | made-up 389 m "ski" join climbs 18 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Snowbasin (`snowbasin`) | path → Mt. Ogden Bowl | made-up 193 m "ski" join up to 51 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Solitude (`solitude`) | Honeycomb Chutes → Boundary Chutes | made-up 233 m "ski" join climbs 24 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Solitude (`solitude`) | No Man's Land → Crystal Point | made-up 260 m "ski" join climbs 35 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Sugarloaf (`sugarloaf`) | Timberline → High Rigger (Back Side) | made-up 254 m "ski" join climbs 22 m on the way; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Val Gardena (`val-gardena-groden-gherdeina`) | path → way 1479527780 | made-up 204 m "ski" join up to 35 degrees; used to reach the run at limit green | made by the build: no config key removes it (see "What the code should do") | yes |
| Whistler Blackcomb (`whistler-blackcomb`) (aerial ratings) | Ruby Bowl → Grey Zone | made-up 363 m "ski" join climbs 56 m on the way; up to 31 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Whiteface (`whiteface`) | The Slides → The Slides | made-up 180 m "ski" join climbs 26 m on the way; up to 32 degrees; used to reach the run at limit expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Wolf Creek (`wolf-creek`) (aerial ratings) | Keith's Glade → Voodoo Bowl | made-up 357 m "ski" join climbs 28 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Wolf Creek (`wolf-creek`) (aerial ratings) | Peak Chutes → Step Bowl | made-up 298 m "ski" join climbs 18 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Wolf Creek (`wolf-creek`) (aerial ratings) | Prospector Traverse → Boundary Bowl | made-up 293 m "ski" join climbs 22 m on the way; used to reach the run at limit black, expert | made by the build: no config key removes it (see "What the code should do") | yes |
| Роза Хутор, Rosa Khutor (`rosa-khutor`) (aerial ratings) | Ozernaya → Kaskad | made-up 295 m "ski" join climbs 37 m on the way; used to reach the run at limit green | made by the build: no config key removes it (see "What the code should do") | yes |

## Dead ends that are true on the mountain

The run ends in a village, at a car park, a bus stop or off the edge of the map, or is a freeride line, as its fixture, its name or its terrain says. The map is right; only the notice (cause 3) is missing. Those whose fixture says "not looked at by a person" are judged from name and terrain only. Not explained by anything: Rosa Khutor's four, the unnamed glacier pieces at Tignes, and the Tressdorfer Alm practice meadow at Nassfeld (its lift is probably not mapped): look at those with the resort map.

- Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`): Itinéraire Bruson, L'Eteygeon
- Aletsch Arena (`aletsch-arena`): 79, Abfahrtsroute Lax ab Galvera Tal, 79 Abfahrtsroute Lax ab Galvera Tal
- Arosa Lenzerheide (`arosa-lenzerheide`): Bossi Hang, Heimfahrtpiste Robinson
- Bear Valley (`bear-valley`): Lunch Run, Home Run, Inner Space, Wild Wild West, Single Tree Slot, West Finger, Greg's Way, Patty's Way, East Ridge, School House Ridge, Sea of Holes, Mayan Ruins, Bruc's Run, Applebonkers East, Applebonkers West, Sea Hunt, Outer Space, Sunrise, Schimke's
- Brighton (`brighton`): Solbright
- Courchevel – Méribel (`courchevel-meribel`): Verdet, Jérusalem, Cherferie, Saint-Bon
- Crystal Mountain (`crystal-mountain`): Lower Employee Housing, Lower Spook (To H Lot), Lower North
- Hemsedal skisenter (`hemsedal-skisenter`): Sentrumsløypa
- Hochzillertal-Hochfügen (`hochzillertal-hochfugen`): Skiroute Aschau, Skiroute 17 - Talabfahrt Aschau
- Kitzbühel (KitzSki) (`kitzski`): Obwiesen, Pengelstein Süd, Giggling, Skiroute Alte Wacht, Golf
- La Rosière (`la-rosiere`): Retour Seez et Villard-Dessus, Liaison
- Chamonix: Grands Montets (`les-grands-montets`): Couloir de Poubelle, Italian Bowl
- Mount Buller (`mount-buller`): Frenchmans
- Nassfeld, Mokrine (`nassfeld-mokrine`): Tressdorfer-Alm-Übungswiese, Tressdorfer-Alm-Übungsgelände, ehemalige rote Piste
- Okemo (`okemo`): Snow Trak
- Planai & Hochwurzen (`planai-hochwurzen`): Skiroute, Skiroute 43
- Powder Mountain (`powder-mountain`): Powder Country Boundary, Pumphouse, Freeride, Dakine, Sounder Ridge, Baldy Face, Eden View, Cut Run, Moose Hollow, Faceshot, Southface, Powder Hog, Dead Horse Point
- Pra-Loup 1600 (`pra-loup-1600`): Sources du Verdon
- Роза Хутор, Rosa Khutor (`rosa-khutor`): Crazy Khutor, Gorizont, Ober Khutor, (unnamed run 203)
- Saalbach Hinterglemm (`saalbach`): Skiroute zum Wallegghof, Zum Kendlhof, Eibingabfahrt, Skiroute Eibing
- Silver Star Mountain (`silver-star-mountain`): Criss Cross
- Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`): Skiweg Laret-West, Skiweg Compatsch, 60 Alp Trida-Samnaun Laret, 61, (unnamed run 300)
- SkiWelt (`skiwelt`): Skiroute Schrandl, Tanzer Abfahrt
- Stratton (`stratton`): Tree Top Way
- Tignes – Val d'Isère (`tignes-val-disere`): Leisse, (unnamed run 20), (unnamed run 21), (unnamed run 28), Couloir de petite balme, couloir de grande balme, Col Pers
- Val Thorens (`val-thorens`): Boulevard Cumin, Boulevard de la Lance
- Whiteface (`whiteface`): The Slides

## Runs the app cannot lead to

Ground reached on foot, through a gate or from a neighbouring resort. The app says it finds no way, which is on the safe side. Wolf Creek's four need a `"hike"` link once the resort map is read; Surprise and North Face at Whistler are cut off on purpose (#485).

- Bad Kleinkirchheim (`bad-kleinkirchheim`): Ski- und Rodelweg Wöllaner Nock
- Cerro Catedral (`cerro-catedral`): La laguna
- Jackson Hole (`jackson-hole`): Cody Bowl, Pucker Face, Four Shadows, Powder 8, No Shadows, Rock Springs Bowl, (unnamed run 79)
- Montgenèvre (`montgenevre`): 99 bis bassa, 99 tris
- Powder Mountain (`powder-mountain`): 8899, East, Not 8900
- Pra-Loup 1600 (`pra-loup-1600`): Fouines
- Snow Space Salzburg (`snow-space-salzburg`): Familienabfahrt
- Tignes – Val d'Isère (`tignes-val-disere`): Couloir de petite balme, couloir de grande balme
- Val Thorens (`val-thorens`): Le Lac de Lou par la Masse, Mont de la Chambre
- Whistler Blackcomb (`whistler-blackcomb`): Surprise, North Face, DOA (Down, Over, and Around), Poop Chutes, Husume, Corona Bowl, Asian Pussy (AP)
- Wolf Creek (`wolf-creek`): Horseshoe Bowl, Camino Del Monte Sol, Sleeping Beauty Glades, Alberta Peak
- Zermatt – Cervinia (`zermatt`): (unnamed run 58), (unnamed run 116), (unnamed run 142)

## Listed as problems, but directions do get through

The checker counts a climb of more than 25 m as no way out; the app takes the short climb and says so.

- Alpe d'Huez (`alpe-d-huez-grand-domaine`): (unnamed run 27), Le Gua
- Alta – Snowbird (`alta-snowbird`): Condo & Bypass Rd. Parking Access, Who Cares, Blackjack Gully, Lightning Tree Gully, Blackjack Snowbird Return, Who Dunnit, Cliff Access, Westward Ho
- Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`): Tall Timber, Home Fire
- Mammoth Mountain (`mammoth`): St. Anton, Andy's Double Gold, Blue Ox, Terry's Run, Fascination, Agee's Run
- Montgenèvre (`montgenevre`): 99 Golf, 99
- Mt. Hood Meadows (`mt-hood-meadows`): Sunrise Parking Runout
- Saalbach Hinterglemm (`saalbach`): Skiweg Wallegghof
- Stowe (`stowe`): Home Run
- Trysil (`trysil`): 67
- Val Thorens (`val-thorens`): Alpage, Boulevard des Echauds

Lift ends (13): village links, railway stops and mid-stations. The other doubles: side-by-side runs, race pistes and short linking pieces on one run, mostly with the same rating. In eleven pairs the ratings differ: two listed runs share the ground, or the unlisted copy is the harder one, so nothing looks easier than it is because of the copy.

## Rebuild queue: joins to check once directions judge them (#657)

With #657 directions measure a made-up join on the ground. These runs then lose their only way in or out, so each needs the resort's own map (or list) looked at next: where the map shows a run, draw the run; otherwise a link in the config with a written confirmation (`links_confirmed`: date and map); with no way on the map it stays closed.

- **Kronplatz**: Ried to the lift Ried (251 m, up to 33 degrees, climbs 23 m). Green and blue skiers get no route; black and expert skiers get a walk. First in the queue.
- **Mount Washington**: 20 runs behind Eagle Express to Paydirt (1,014 m, climbs 57 m). Closed for everyone but experts. Looked up on 2026-12-23 on the resort's own 2024-25 trail map (mountwashington.ca, alpine-2025-trail-map.pdf): that join is in the wrong place. The Gold Rush Glades (Paydirt, Gold Digger, The Miner, Midas, Bonanza) start on the ridge at the top of the Boomerang chair, which the map puts at 1,495 m. Our chair runs on over the ridge to its far station by Sunset (1,359 m) with no place to get off on top. At the next rebuild: a stop where the chair crosses the ridge (75% of the way from the Outback base, 1,482 m on our terrain; Dingo, Gateway Glades and Boomerang start within 40 m of it), a link from there to Paydirt as a hike (346 m, climbs 18 m), and `Eagle Express (top)` to Paydirt and to Gold Digger taken out. Still to confirm from the resort: that skiers get off on the ridge, from both sides. A hand-corrected copy was made on 2026-12-23 (build 703681be4233); a rebuild before `claude/drop-joins` is merged must repeat it: no 955 m join from Boomerang to Copper Glades, the 493 m and 145 m joins in parts with their own levels, no cut-across at the cliff, and a link from the cat track (way 1376658296) to Copper Glades.
- **Zermatt**: Hohtälli to White Hare (181 m, up to 24 degrees). Closed for green and blue. Looked up on 2026-12-23 on the 2026-27 Cervino Ski Paradise map (cervinia.it): a real way. One red piste comes down from the Hohtälli station and splits into 44 and 28 with no gap; 28 fits White Hare in place and colour, but the map does not print the name. At the next rebuild: draw the missing top of White Hare up to the split, as part of the run, instead of a straight join. Until then, a hand-corrected copy (2026-12-23, build 87b33f95cffb) keeps the join and gives it the level of a red piste, and marks the footpath tunnel at Klein Matterhorn (4 pieces, 194 m) as a tunnel. A rebuild loses both unless the settings carry them: White Hare's join in `join_levels` at level 1 (setting on `claude/drop-joins`), and the footpath's way number in `tunnels` (setting on `claude/safe-joins`).
- **Big Sky**: in: Horseshoe Bowl, Headwaters Hiking Area, Upper A-Z Chutes, Orbit, Trident, 0-3 Cache Trees, 1-3 Little Gullies; out: Deepwater Bowl, Orbit, Trident, Double Direct, Summit Direct, Tears.
- **Kirkwood**: in: Cliff, Saddle, Sisters', One Man and False Peak Chutes, way 249138285.
- **One run each**: Mammoth (Starr Chute, in), Crested Butte (Tropicana, in), Snowbasin (Mt. Ogden Bowl, in), Solitude (Prince Of Wales, in), Crystal Mountain (O-Meadows, in), Wolf Creek (Alberta Peak, out).
- **For the easier limits only**: Pra Loup (Fouines - Bas and way 330678997, in, green and blue), Mammoth (Spring Canyon, Round Robin, Ginger Bread, out, green: the link from Round Robin to Canyon Express is 309 m, the limit for a blue link is 300 m).
- **Aprica** (a rating, not a join): way 1464579325, 48 m, is shared by the red B and the black C del Palabione. The live map shows it red, its record black. Black at the next rebuild.

All 1,346 mountains were compared on 2026-12-23 (live maps copied at 08:23 to 08:48 UTC). Outside the 150 above these come on top, all likely a missing real way:

- **For everyone**: Alyeska (Max's Traverse, High Traverse, out: High Traverse to Corkscrew, 219 m, over 45 degrees in places), Arizona Snowbowl (Rustler, Upper Sundance, Ship Rocks, in: Big Bowl to Ship Rocks, 354 m across a gully 66 m deep), Mission Ridge (Windy Ridge/Microwave Traverse, out: to Otto's Outback, 219 m, falls 160 m). With "runs not on the resort's own map" turned on also Mount Rose (Cutthroat, in: from Divine Line, 39 m, falls 32 m).
- **Up to black**: Sierra-at-Tahoe (Rerun, in: the link from Castle in our config, 599 m, climbs 45 m; OpenStreetMap starts Rerun 600 m short of its real start, so draw the missing part).
- **Green and blue**: Leysin (way 98297884, in, 167 m), Obersaxen (Surcuolm - Valata, in, 330 m), Kampenwand (way 29384170, in: from the lift Steinlinglift, 193 m).
- **Longer or harder trips, no run lost**: Les 7 Laux (La biche to Coulemelle was skied uphill, 46 m of climb in 100 m; green skiers now get 1.3 km above their level instead) and Saint-Léger-les-Mélèzes (Les Champets to Noire de Tanchit, 28 m of climb in 78 m; 92 m above the level). Look for the real way back.

### Looked up on the resorts' own maps (2026-12-23)

Rating-checked mountains only. Wolf Creek, Leysin and Kampenwand are not checked yet and wait; Kirkwood, Crested Butte and Big Sky refuse us. Read by eye once, except Mission Ridge and Mammoth (two readers each).

| Mountain | Map read | A real way? | At the next rebuild |
| --- | --- | --- | --- |
| Kronplatz | 2026-27, kronplatz.com | Yes: run 16 (Ried) is printed right up to lift 112 (Ried) at Percha | Draw the last 250 m of Ried to the lift at Ried's own level (red). If it cannot be traced, a confirmed link from Ried to the lift. The 23 m climb is probably the ground model at the road or railway: check it |
| Solitude | 2026-27, solitudemountain.com | Yes: a marked traverse, "access to expert terrain only, no hiking above traverse", from the gate by the Summit Express top to Prince of Wales and on to Boundary Chutes | Draw the traverse, double black, marked approximate |
| Pra Loup | 2026-27, praloup.ski | Yes: the red Perdrix runs from the top of the Ubaguets chair to Les Agneliers, in two branches low down. Our Fouines starts in mid-slope, 280 m below that lift top | Draw the missing upper part, red. The Pra Loup map says Perdrix where OpenStreetMap says Fouines: settle the name first |
| Alyeska | 2020, alyeskaresort.com | Partly: High Traverse goes through a gate into Max's Traverse, with open double black slopes below (The Fan, Marshall's Meadows, Hourglass) and no printed line down | Draw The Fan as an approximate double black run from Max's Traverse. Not the straight join to Corkscrew. Until then the end stays closed |
| Les 7 Laux | 2022 file, les7laux.com | Yes, and already on our map: blue Coulemelle from the top of the Grand Cerf lift | Nothing. The closed join only led uphill |
| Obersaxen | the resort's live map (infosnow.ch) | No: run 34 (Surcuolm - Valata) starts at Surcuolm village, joined to no other run | Nothing. Really cut off, right as it is |
| Snowbasin | 2025-26, snowbasin.com | No: Mt. Ogden Bowl is expert terrain entered through gates from Mt. Ogden Bowl Road; nothing is printed into its top 164 m | Nothing. The rest of the bowl is still reached from the road |
| Arizona Snowbowl | 2025-26, snowbowl.ski | No: only a dotted hiking route up the ridge | Nothing. Rustler, Upper Sundance and Ship Rocks stay closed |
| Mission Ridge | 2022, missionridge.com | No: the ridge is a hiking route from the Windy Ridge gate to the mast on Microwave and ends there | Cut Windy Ridge/Microwave Traverse back to the top of Bowl 4 (the last 1,040 m go). Level raised from black to double black, see its file in `tools/official` |
| Sierra-at-Tahoe | 2024, sierraattahoe.com | No: Rerun starts alone below Huckleberry Bowl, which is unpatrolled, double black and entered through gates | Take the link from Castle to Rerun out of the config |
| Crystal Mountain | none | Not known: the site answers with a bot-protection page | No permitted source. Stays closed |
| Saint-Léger-les-Mélèzes | none | Not known: one site refuses automated readers in robots.txt, the other two could not be reached | No permitted source. Stays closed |
| Mammoth | confirmed for the green way, not shown for the chute | 2026-27 brochure, page 2, from mammothmountain.com; two readers | The map has labels, not lines. Below Ginger Bread it paints open snow all the way into the slow area where Canyon Express and Schoolyard Express start, with no harder run, closed area or boundary between; Round Robin and Spring Canyon come out at Ginger Bread. **At the rebuild:** `links_confirmed` for Round Robin and Ginger Bread to Canyon Express. Starr Chutes: printed below Kiwi Flats on the same rocks, but no way in is drawn, so the join stays closed |

As far as the eye can tell, no run of ours is drawn inside an area these maps mark as closed. At Alyeska, Solitude, Mission Ridge and Mammoth they mark some (at Mammoth cliff bands beside Dry Creek and Hangman's Hollow); Solitude's closure by Cathedral Cirque is already hidden.

With "runs not on the resort's own map" turned on, more runs are cut off, because their only way in was such a join: Telluride (Westlake, Lakeview, Dihedral Face, Dihedral Chute, Pee-Wee's Big Adventure, Mountain Quail), Crystal Mountain (A-Basin) and about 20 more at Big Sky.

## Mountains covered (150)

`vail`, `breckenridge`, `park-city`, `keystone`, `palisades-tahoe`, `mammoth`, `heavenly`, `killington`, `steamboat`, `winter-park`, `copper-mountain`, `jackson-hole`, `big-sky`, `alta-snowbird`, `deer-valley`, `aspen-snowmass`, `beaver-creek-arrowhead-mountain`, `telluride`, `stowe`, `zermatt`, `courchevel-meribel`, `val-thorens`, `tignes-val-disere`, `st-anton-st-christoph-stuben`, `4-vallees-verbier-la-tzoumaz-nendaz-veys`, `brevent-flegere-chamonix`, `les-grands-montets`, `kitzski`, `silvretta-arena-ischgl-samnaun`, `niseko-united`, `sunday-river`, `sugarloaf`, `okemo`, `sugarbush`, `stratton`, `mount-snow`, `loon`, `arapahoe-basin`, `crested-butte-mountain`, `sun-valley-bald-mountain`, `snowbasin`, `solitude`, `brighton`, `crystal-mountain`, `mt-bachelor`, `taos-valley`, `mont-tremblant-mont-tremblant`, `lake-louise`, `revelstoke-mountain`, `big-white`, `sun-peaks`, `kicking-horse`, `fernie-alpine`, `northstar-at-tahoe`, `kirkwood-mountain`, `sugar-bowl`, `whiteface`, `gore-mountain`, `hunter-mountain`, `windham-mountain`, `aspen-mountain`, `aspen-highlands`, `saalbach`, `skiwelt`, `la-plagne`, `les-arcs`, `alpe-d-huez-grand-domaine`, `val-gardena-groden-gherdeina`, `alta-badia`, `solden`, `mt-hood-meadows`, `whitefish-mountain`, `powder-mountain`, `bretton-woods`, `cannon-mountain`, `jay-peak`, `smugglers-notch`, `waterville-valley`, `espace-diamant`, `grandvalira`, `les-sybelles`, `le-grand-massif`, `serre-chevalier`, `arosa-lenzerheide`, `le-grand-domaine`, `serfaus-fiss-ladis`, `zillertal-arena`, `perisher`, `estacio-d-esqui-baqueira-beret`, `la-clusaz`, `mayrhofen-hippach`, `snow-space-salzburg`, `foret-blanche-vars-risoul`, `les-deux-alpes`, `lindvallen`, `estacion-de-esqui-y-montana-de-sierra-ne`, `trysil`, `aletsch-arena`, `galibier-thabor`, `pra-loup-1600`, `silver-star-mountain`, `super-besse`, `castle-mountain`, `campiglio-dolomiti-di-brenta`, `panorama-mountain`, `val-cenis`, `cerro-catedral`, `mount-buller`, `bukowina`, `mount-hotham`, `branas`, `roccaraso-rivisondoli`, `bromont-montagne-d-experience`, `great-divide`, `bogus-basin-mountain-recreation`, `purgatory`, `stoten-i-salen`, `civetta`, `folgaria-sciistica-folgaria`, `la-rosiere`, `whistler-blackcomb`, `banff-sunshine-village`, `wolf-creek`, `rosa-khutor`, `mount-bohemia`, `aramon-cerler`, `pal-arinsal`, `damuls-mellau`, `three-summits`, `mount-washington-alpine`, `hochzillertal-hochfugen`, `nassfeld-mokrine`, `valberg`, `kronplatz-plan-de-corones-kronplatz-plan`, `le-grand-bornand`, `red-mountain`, `bad-kleinkirchheim`, `planai-hochwurzen`, `bear-valley`, `ponte-di-legno-passo-tonale`, `adelboden-lenk`, `center-kopaonik`, `les-contamines`, `montgenevre`, `schweitzer-mountain`, `angel-fire`, `hemsedal-skisenter`, `praz-de-lys-sommand`, `peyragudes`, `zieleniec`
