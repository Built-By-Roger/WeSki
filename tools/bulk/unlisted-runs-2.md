# Runs we show although the resort's file does not mention them (#736)

Counted again and read by hand on 2026-12-30. **12 runs are hidden in the configs** since the owner's yes of
2026-12-30, and one is renamed. The live maps change only with a corrected copy (`rebuild-queue.md`, rows 1564 to 1575).

## The count

`python3 tools/unlisted_names.py --maps=<folder with each live resort.json>` counts the named runs on rating-checked
mountains that `tools/official/<id>.json` does not mention, after today's configs and hides.

| | names | mountains with such a name |
| --- | --- | --- |
| 2026-12-24, in the issue | 2,521 | out of 1,006 rating-checked |
| 2026-12-30, before this page | 2,011 | 430 of 1,086 |
| 2026-12-30, with the rename below | 2,010 | 430 of 1,086 |
| 2026-12-30, with the rename and the 12 runs hidden | 1,997 | 429 of 1,086 |

The two dates were not counted by the same script, so the difference is a direction, not a measured gain.
Of the 1,997: **168** have no way back to a lift, **84** end over 800 m from a lift, **1,745** are the rest. A candidate
is not a mistake: links, parts of runs and other spellings are normal.

**Order:** no way back to a lift, then far from a lift, then the rest; inside each, hardest level first, then longest.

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

## Renamed

| Mountain | From | To | Why |
| --- | --- | --- | --- |
| Mont Ste. Marie | Chemin du Radar (1026263249) | **Rue Radar** | the map prints "rue Radar", blue, on this line (montstemarie.com/pages/trail-map); the list has "Rue Radar Vanier" (montstemarie.com/pages/conditions). In the config; shows after the next rebuild |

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

**Could not be read:**

- **The resort refuses automated readers:** Whistler Blackcomb, Breckenridge, Stevens Pass, Sestriere, Stowe, Crested
  Butte, Wildcat.
- **robots.txt closes the map or could not be read:** Les Grands Montets, Beidahu, Crystal Mountain, Fox Peak,
  Arapahoe Basin, Mt. Hood Meadows, Thredbo, Showdown, Tschiertschen (its list is on another host).
- **Mont-Edouard** (Vallée des Bouleaux): its robots.txt names Claude, so it is no source. Its map was fetched by
  mistake on 2026-12-30, before `robots.mjs` had been run for it, and deleted; nothing here rests on it.
- **skimap.org** names Claude too, so no copy there was used.

**Settled earlier, not read again** (`not-on-map-ne2.md`): Banff Sunshine, Cherry Peak, Marmot Basin, Big Sky, Mount
Washington Alpine, Loveland, Mt. Rose Playground, Palisades Rabbit Runs and Tiegel Chutes, Mammoth Gretel and Waterfall,
Feldberg, Apex.

## What is left

- The router check of the 12 hidden runs, on each corrected copy before it goes live.
- The rest of the list, from number 47 on, except the runs named above. Zermatt (51, 116, 125) and Sillian (53) have
  pages that open, but no result yet.
- The 84 far from a lift: only Vallée Perdue was read.
