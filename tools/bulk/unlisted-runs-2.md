# Runs we show although the resort's file does not mention them (#736)

Counted again and read by hand on 2026-12-30, and the next part on 2027-01-01. **12 runs are hidden in the configs** since the owner's yes of
2026-12-30, eight more since the one of 2027-01-01, and two names are changed. The live maps change only with a corrected copy (`rebuild-queue.md`, rows 1564 to 1575).

## The count

`python3 tools/unlisted_names.py --maps=<folder with each live resort.json>` counts the named runs on rating-checked
mountains that `tools/official/<id>.json` does not mention, after today's configs and hides.

| | names | mountains with such a name |
| --- | --- | --- |
| 2026-12-24, in the issue | 2,521 | out of 1,006 rating-checked |
| 2026-12-30, before this page | 2,011 | 430 of 1,086 |
| 2026-12-30, with the rename below | 2,010 | 430 of 1,086 |
| 2026-12-30, with the rename and the 12 runs hidden | 1,997 | 429 of 1,086 |
| 2027-01-01, before that day's work (the same live copies) | 1,996 | 429 of 1,086 |
| 2027-01-01, with the Zermatt entries below | 1,981 | 429 of 1,086 |
| 2027-01-01, with that day's hides as well | 1,974 | 429 of 1,086 |

The two dates were not counted by the same script, so the difference is a direction, not a measured gain.
Of the 1,974: **166** have no way back to a lift, **72** end over 800 m from a lift, **1,736** are the rest. A candidate
is not a mistake: links, parts of runs and other spellings are normal.

**Order:** no way back to a lift, then far from a lift, then the rest; inside each, hardest level first, then longest.

**The numbers (#) on this page are the places in the list of 2026-12-30 with 2,011 names.** A new count moves them up (old 47 is
42 on 2027-01-01), so look a run up by its name.

**Limit of "no way back" and "nothing is cut off".** Both come from the drawn lines of the live map (ends that meet
within 30 m, lift stations within 100 m), not from the app's router: the live route data needs a pass, and none of the
mountains with a hidden run was on this computer with its route data. **Check each one with the router on its corrected copy.**

## Hidden: approved by an owner on 2026-12-30

The first 11 are missing from both the resort's current map and its own run list, and an independent second reader agreed.
Mt. Baker's run is hidden by the owner's decision. `--without` cuts off no other run, with two exceptions: Leisse (its unnamed pieces, below),
and Upper Prophecy Glades, which alone cuts off the way into Lower Prophecy Glades, so both are hidden or neither.

| # | Mountain | Run (way) | Level, length | Why |
| --- | --- | --- | --- | --- |
| 6 | Tignes - Val d'Isère | **Leisse** (236562466, 1390576817) | ski route, 1.2 km | no way back, not faded. Leaves the Grande Motte towards the Leisse valley, where there is no lift. The map draws nothing there. Its unnamed pieces: see below |
| 1 | Tignes - Val d'Isère | **Col Pers** (148902875, 1013289307) | ski route, 9.1 km | faded. Leaves the Pisaillas glacier; the map draws nothing beyond the glacier's own runs |
| 39 | Tignes - Val d'Isère | **Couloir de petite balme** (1382225842) | ski route, 190 m | faded. A gully in the rock face between Pramecou and the Grande Motte runs; no line on the map |
| 45 | Tignes - Val d'Isère | **couloir de grande balme** (1382225843) | ski route, 49 m | faded. As above |
| 69 | Mt. Rose | **Comstock Glade** (662529033) | black, 204 m | faded. Between Bruce's and Washoe Zephyr the map draws only forest; it does name other glades |
| rest | Tignes - Val d'Isère | **Vallons de la Sache** (256863936) | ski route, 3.7 km | "Vallon de la Sache" is a place name on the map; the only line there is the black run Sache, which we have |
| rest | Tignes - Val d'Isère | **Les Grands Vallons** (52876754) | ski route, 2.5 km | a place name on the map, without a line |
| rest | Tignes - Val d'Isère | **Couloir de la Table d'orientation** (228825819) | ski route, 1.5 km | faded. Nothing is drawn between the Olympique and Funival lifts |
| rest | Tignes - Val d'Isère | **Pylônes** (238067705) | ski route, 1.3 km | nothing is drawn under the Tommeuses lift |
| rest | Canaan Valley | **Lower Prophecy Glades** (1154483625) | black, 461 m | between Prosperity and Dark Side of the Moon the map draws only forest |
| rest | Canaan Valley | **Upper Prophecy Glades** (1237430318) | black, 218 m | as above |
| 10 | Mt. Baker | **Inside Cliff Boundary Run** (386883616, 386883683, 386883712) | double black, 965 m | **the owner's decision, not two sources.** The 2026-27 map (www.mtbaker.us) draws no run there: the line lies between North Face and The Chute, in the "extreme danger zone", beside "danger cliffs". The map prints two black diamonds without a name in that zone, and the resort has no typed run list |

**The unnamed pieces at Leisse** (heights and ends from the live map):

- **1390576818** (83 m) starts on Leisse and ends on 89751998. Without Leisse nothing leads to it: **left out too**.
- **89751998** (red, 534 m) **stays**: it leaves the red run Glacier and is the way to 1390576819, which leads on to Dahu and
  Génépy. Its last 85 m or so, past that junction, went only to Leisse and now stop in the open at 3,005 m: cut them on the
  corrected copy (`tools/cut_ends.py`).
- **713694660** (43 m, level) **stays**: it joins the foot of the Grande Motte cable car to the start of Rabotch. On the drawn
  lines only Leisse led onto it, so check on the corrected copy that directions still join the cable car and Rabotch.

After this no drawn line leads into the Leisse valley. At Mt. Baker no unnamed piece is left near the hidden run.

"rest" (and "far" below) are lower in the order; they were read because the same map was open. "Faded" runs are drawn pale and
directions avoid them already; the others look like any run of the resort, so they matter more.

Sources, all read 2026-12-30:

- **Tignes - Val d'Isère.** Map 2026-2027: https://public.tignes.net/TIGNES.NET/BROCHURES/PLAN_DES_PISTES.pdf. Run list,
  both villages: https://www.valdisere.com/live/plan-des-pistes/.
- **Canaan Valley.** Map 2026: `2026-Canaan-Valley-Trail-Map-Final-2.pdf` on www.canaanresort.com. Run list:
  https://www.canaanresort.com/trail-report.
- **Mt. Rose.** Map: https://skirose.com/wp-content/uploads/2025/08/MtROSE-frontside-1.jpg (August 2025, the one its
  trail map page shows). Run list: https://skirose.com/snow-report/.

## Hidden: approved by an owner on 2027-01-01

Each is missing from both the resort's current map and its own run list, and an independent second reader agreed. They are in
`drop_ways` in the configs; the live maps change only with a corrected copy. `--without`, all of a mountain together: no run, no
lift and no unnamed piece is cut off. **The router check on each corrected copy is still to do.**

| # | Mountain | Run (way) | Level, length | Why |
| --- | --- | --- | --- | --- |
| 175 | Jackson Hole | **Rock Springs Bowl** (318672230, 1293309745, 1293309746, 1297464829) | double black, 6.5 km | faded. Outside the ski area boundary: the map prints "Rock Springs Bowl (exit through gates only)" beyond the boundary line and draws no run |
| 177 | Jackson Hole | **Cody Bowl** (1297464831, 1297464832) | double black, 2.0 km | faded. As above: "Cody Bowl (exit through gates only)" |
| 200 | Jackson Hole | **Powder 8** (1297466410) | double black, 253 m | faded. Beyond the same boundary, not named and not drawn |
| 202 | Jackson Hole | **Pucker Face** (1297466408) | double black, 234 m | faded. As above |
| 204 | Jackson Hole | **Four Shadows** (1297466409) | double black, 176 m | faded. As above |
| 206 | Jackson Hole | **No Shadows** (1297466411) | double black, 119 m | faded. As above |
| 108 | Courchevel – Méribel | **Chandon** (1550497830) | red, 232 m | faded. Leaves Villages for the hamlet of Chandon and stops there. The map prints the place name and a bus stop, but no line |
| none | Mitterdorf | **Abfahrt beim Förderband** (444872463) | blue, 270 m | the toboggan run, number 6 on the map. The live map hides it already; now a rebuild does too |

No drawn line touches the ten lines at Jackson Hole. The nearest piste, South Hoback, passes within 40 m of Rock Springs Bowl, but its top and foot lie 290 m
or more away. Near Chandon only Villages is drawn, and it stays.

**Open, still shown: Jockeys** (688, Courchevel – Méribel, 1158270521, black, 213 m, not faded). It leaves L'Éclipse above Le Praz and ends on
Murettes. It is not on the list, and the map draws no line between those two there, but the second reader was less sure and
directions use it today. The router check comes first: what do skiers get in its place?

Sources, all read 2027-01-01:

- **Jackson Hole.** Map 2026-27: https://www.datocms-assets.com/50871/1795798329-jackson-hole-trail-map-website-4800x3180.webp,
  linked from https://www.jacksonhole.com/maps/mountain-winter. Run list: https://jacksonhole-prod.zaneray.com/api/trail-lift.json.
- **Courchevel – Méribel.** Maps: https://www.les3vallees.com/media/download/plan-courchevel.pdf and `plan-meribel.pdf` beside it
  (no season printed in the text). Run list: https://www.les3vallees.com/fr/live/ouverture-des-pistes-et-remontees.
- **Mitterdorf.** https://www.mitterdorf.info/uebersichtsplan/.

## Renamed

| Mountain | From | To | Why |
| --- | --- | --- | --- |
| Mont Ste. Marie | Chemin du Radar (1026263249) | **Rue Radar** | the map prints "rue Radar", blue, on this line (montstemarie.com/pages/trail-map); the list has "Rue Radar Vanier" (montstemarie.com/pages/conditions). In the config; shows after the next rebuild |
| Zermatt – Cervinia | Gran Pista di Valtournenche (93486891, 95750691, 32151638, 32151643, 32151652, 32151659, 1590425068, 1590425069) and Reine Bianche | **Reine Blanche** | 2027-01-01: number 1 on the 2026-27 map; the resort's list has it in three parts, Reine Blanche Alta, Media and Bassa, all red. In the config; shows after the next rebuild |

## Found on the way: ski routes shown as red runs at Zermatt

The 2026-27 map gives eight numbers the yellow of its ski routes ("Abfahrtsroute", "Freeride"): 10 Paradise, 16 Chamois, 17 Marmotte,
18 Arbzug, 30 Mittelritz, 31 Platte, 32 Grieschumme, 33 Triftji. Our ratings file had all eight red; it now has them as ski routes.
**The live map still shows five of them red** (Chamois 55083674, Marmotte 55083670, Arbzug 55083672, Grieschumme 1390418644,
Triftji 245285065) until a corrected copy goes live. **Paradise, Mittelritz and Platte are missing from our map**, although the resort lists and draws
them (`missing-runs.md`).

**Gobba di Rollin** (44334079, 803858804; number 86) has no level from the resort. Our blue is OpenStreetMap's, so the ratings file now marks it
as a guess (`unconfirmed`); its level stays.

## Kept

| # | Mountain | Run | Why |
| --- | --- | --- | --- |
| 41 | Mammoth | Baby Gravy | a 145 m side of Gravy Chute, which the 2026-27 map names |
| 46 | Powder Mountain | Powder Country Boundary | the 2026-27 map draws this boundary; without it Baldy Face and Eden View, both on the map, have no way in |
| 55 | Revelstoke | "Stop at the Road" Glades | printed on the 2026-27 map, same place |
| 56 | Tignes - Val d'Isère | Stade de slalom Palafour | drawn on the map as "stade de slalom" |
| 60 | Palisades Tahoe | Lower 40 Gully South | second line of the Lower 40 Gully, which the map names as an area |
| 70, 98 | Aspen Mountain | Hanging Tree, Face of Bell Cut-off | inside the area the 2026-27 map names Face of Bell |
| 71, 76 | Mt. Rose | Climax Bowl, Hollywood | on the open slope below the printed name Macho Bowl; the map does not separate them |
| 86 | Fairmont Hot Springs | Ski Out | drawn on the map, purple, with an arrow out of the picture |
| 87 | Timberline Lodge | Mile Canyon | on the resort's conditions list, blue square |
| 88 | Les Arcs | Stade de Slalom | drawn at Arc 1800 as "Stade slalom" (Paradiski map 2026) |
| 95 | Mammoth | Powder Bowl | not named by the resort, but the way to Ralphie's, Andy's Double Gold, Blue Ox and others |
| 101 | Mount Hotham | Roadrunner to Loch | by its name a link from Road Runner, which the resort lists; its map was not read |
| 103 | Mont Ste. Marie | Serpent | printed on the map, blue |
| rest | Les Arcs | Stade Slalom Peisey | printed on the map |
| 116, 125, 180 to 182, 232, 235, 243, 274, 278, 299, 327, 500, 830, 841, 1095, 1199, 1290, 1956 and 51 | Zermatt – Cervinia | all 20 names, one of them renamed above | On the map's printed list: Stockhorn, Bielti, Bardoney, Gobba di Rollin (these four not drawn), Momatt, Tiefbach, Hermetje, Tumigu, Garten Buckelpiste, Gran Roc, Fornet 1. Drawn: Canestrini bis (as 5a), Easy Run via Paradies (the red 6), Weisse Perle Traverse (second line of 51). Parts and links: two pieces of Gran Sometta, Grenzpiste (63 m), Zen Steckenstrasse (88 m). Bordercross Cervinia lies where the map draws a snowpark, red; ours stays black |
| 113, 178, 233, 354, 788, 880, 955, 1341, 1348, 1358, 1515, 1575 | 4 Vallées (Verbier) | all 12 names | Drawn: Vallon d'Arbi / Col des Mines (shared top of two listed routes), Gentianes - La Chaux, Petite Combe, Saxon, Chassoure - Lacs, Mix, Route des Ruinettes, Altiport, Route des Planards. Short links: Medran, Esserts-Le Rouge, Chemin de Daboné. Read 2027-01-01 on the resort's interactive map (https://infosnow.ch/~apgmontagne/?id=45&lang=fr&tab=map-wi) and its piste report (https://www.infosnow.ch/~apgmontagne/?lang=fr&id=36&tab=web-wi) |
| 577 | Courchevel – Méribel | Turcs | the map draws a black line without a name from Park City down to Suisses, which is its lower part. Its upper part is red on the map (Park City); ours stays black |
| 479, 526, 892 | Courchevel – Méribel | Stade Courchevel 1850, Stade de compétition, Stade Epicea | race slopes the map draws: the Emile Allais stadium, "Stade de compétition", Slalom Park |
| 953, 1003, 1006, 975, 991, 1104, 1602 | Courchevel – Méribel | the two Chemin Vizelle-Combe, Marmottons, Boulevard des Coqs, Chemin Facile, Forêt-Dou, Boulevard du Hameau | all drawn: Vizelle-Combe is on the list too; Marmottons as the foot of Park City, Coqs as the head of Pouillard, Chemin Facile as the second loop of Roc Mugnier, Hameau as the green Easy Way at Mottaret (not renamed: Courchevel has a blue Easy Way) |
| rest | Mont Ste. Marie | Crescendo, Carrousel Haut, Carrousel Bas | on the map; both Carrousels are on the list too |
| rest | Mount Hotham | Twirligig, Wood Run | listed in parts: Twirligig 1 and 2, Wood Run Left, Middle and Right |

## Looked at and not settled: nothing changes

| # | Mountain | Run | What is missing |
| --- | --- | --- | --- |
| 66 | Canaan Valley | Meadow Glades (1154483617) | black, 266 m, not faded. On neither the list nor by name on the 2026 map, but the map draws a wide clearing without a name between Meadow 3 and Prosperity, so it may be this run. An earlier version of this page said "only forest" there; the independent reader found that wrong |
| 2 | Sonnenkopf | Kuhtäli | not in the resort's printed table; its map may not be read |
| 14, 27 | Saalbach | Zum Kendlhof, Zum Stererhof | the site lists pistes by number; its map may not be read |
| 32, rest | Jay Peak | Face Ridge, Pumphouse Chute | on neither the 2025-26 map nor the list, but the map draws pale strips without a name on that face. Both are faded |
| 42 | Mt. Rose | Divine Line | on neither, but the map draws a pale strip without a name beside the lift |
| 92 | La Rosière | Stade de Slalom Joël Chenal | the page opened gives no run names |
| 97 | Palisades Tahoe | Squealer | may be the foot of the loop the map draws as Valley View |
| far, rest | Tignes - Val d'Isère | Vallée Perdue, Triffollet | on neither, but the map draws its ski touring route Brinzeï beside them |
| 53 | Sillian | the one run in the first part of the list | its map lies only on a host that is closed to us (queue rows 1252, 1497) |
| 100 | La Parva | 58 | already in the queue, row 1092 |
| 133, 170, 1423, 1465, 1553, 1656, 1757 | Courchevel – Méribel | two Rassemblement cours de ski, Easy Way Lac de la Chambre, Sainte-Agathe, Piou Piou, Troïka, Variante | green and blue, mostly meeting places and short pieces; not on the list by these names and not compared with the map line by line |

**Could not be read:**

- **The resort refuses automated readers:** Whistler Blackcomb, Breckenridge, Stevens Pass, Sestriere, Stowe, Crested
  Butte, Wildcat.
- **robots.txt closes the map or could not be read:** Les Grands Montets, Beidahu, Crystal Mountain, Fox Peak,
  Arapahoe Basin, Mt. Hood Meadows, Thredbo, Showdown, Tschiertschen (its list is on another host).
- **Mont-Edouard** (Vallée des Bouleaux): its robots.txt names Claude, so it is no source. Its map was fetched by
  mistake on 2026-12-30, before `robots.mjs` had been run for it, and deleted; nothing here rests on it.
- **Tried on 2027-01-01:** narvikfjellet.no closes everything (96, 128, 824). www.elysian.co.kr (93, 333, 887, 963, 980, 1052, 1064) and
  www.tremblant.ca (115, 250) answer with a web page in place of robots.txt, and the robots.txt of www.sugarbowl.com
  (160, 1040, 1126, 1190, 1696, 1760) cannot be read as rules: not read.
- **skimap.org** names Claude too, so no copy there was used.

**Settled earlier, not read again** (`not-on-map-ne2.md`): Banff Sunshine, Cherry Peak, Marmot Basin, Big Sky, Mount
Washington Alpine, Loveland, Mt. Rose Playground, Palisades Rabbit Runs and Tiegel Chutes, Mammoth Gretel and Waterfall,
Feldberg, Apex.

## What is left

- The router check of the 12 hidden runs, on each corrected copy before it goes live.
- Corrected copies, each with the router check: Jackson Hole and Courchevel – Méribel (the hides of 2027-01-01) and Zermatt (five ski
  routes shown red).
- Jockeys at Courchevel – Méribel: the router check, then decide.
- **Plan Fontaine (103060525) at Courchevel – Méribel:** `correct_live.py` would turn these 282 m from green to red on a corrected copy, because
  they are shared with the red Bouc Blanc. The ratings file's entry of 2026-12-24 says green by name and place. Decide before the copy goes up.
- The rest of the list. **Covered on 2027-01-01: every name at Jackson Hole's boundary, Zermatt, 4 Vallées and Courchevel – Méribel**, 51 settled, Jockeys still to decide
  among them, and 7 left open. From number 47 on the mountains not named on this page have not been looked at.
- Next, with a robots.txt that is open: Andermatt 99, Les Arcs 111, 126, 129, 237, La Plagne 110, 159, 231, 477, Ischgl 118, 127, 139, 146,
  Mont Ripley 117, 144, 145, Wildkogel 120, Sun Peaks 131, 155, 174, 239, Mount Timothy 187, 283, Boyne 78, Beech Mountain 112. Les Arcs' own list
  (www.lesarcs.com) and La Plagne's (https://ouvertures.la-plagne.com/datas_statics.json) give every run by name.
- The 72 far from a lift: Vallée Perdue and those at Jackson Hole and Zermatt were read.
