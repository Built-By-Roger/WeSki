# Lifts we show that are not on the resort's own lift list (2026-12-23)

Compared offline: every lift on the live maps against the lift list in `tools/official/<id>.json`, for the 449
mountains whose file holds one (7,041 lifts). 1,130 names did not match, nearly all other spellings, carpets and short
practice lifts. The 147 lifts of 250 m or more without a match were judged one by one, by place.

**A list alone proves nothing.** At La Clusaz and Alpe d'Huez lifts missing from our copy of the daily report are drawn
on the resort's 2026-27 map. So a lift is hidden only when a second resort source (its trail map) lacks it too.

"Routes" = routes that ride the lift, out of the routes tried on that map (large maps: an even sample). The routes were
worked out with the app's own router. Nothing here was tried on a real phone.

## Hidden: two resort sources (all live since 2026-12-23)

| Mountain | Lift | Routes that used it | Live -> corrected build |
|---|---|---|---|
| Engelberg-Titlis (`engelberg-titlis`) | cable car Gerschnialp-Trübsee (330855836) and chair Trübsee-Rindertitlis (968150754) | 862 of 2,415 | 843ecbebc020 -> 6baf48df9d59 |
| Val d'Allos Le Seignus (`val-d-allos-le-seignus`) | chair Gros Tapy (123742602) and drag Honoré Caire (320254856), with the runs that start only there | 78 of 270 (Gros Tapy, counted by name with its run) | f43b393d9c13 -> 9ba3f56763ea |
| Hintertux (`hintertuxer-gletscher`) | old gondola 4er Fernerhaus | 778 of 2,921 | b2c17230696b -> 1c5fbd975123 |
| Boí Taüll (`boi-taull`) | drag Transfer (197863355) | 24 of 488 | 5d36427c55f0 -> bf69c3c04611 |
| Roccaraso (`roccaraso-rivisondoli`) | chair Pino Solitario (94132516) and drag Lago d'Avoli - Orso (238165597) | 34 of 1,206 | 5859e6e95f57 -> 7e84ebbab176 |
| Grand Massif (`le-grand-massif`) | drag Bois at Flaine (55792198) | 16 of 677 | 6806b2f092af -> 33b8948bbdcb |
| Kiroro (`kiroro`) | Asari No1 Lift (278755624) | 8 of 450 | e52f77d155f5 -> 13ed461f2915 |
| Ratschings (`ratschings-jaufen`) | chair Blosegg - Maso Blasegger | 2 of 576 | 82e8bd967a48 -> 34647832cf44 |
| Sugar Mountain (`sugar-mountain`) | Handle Tow (256771703) | 0 of 231 | ae9de773a561 -> bab49977cf9a |
| Nordic Valley (`nordic-valley-wolf-mountain`) | unnamed surface lift of 169 m (1110626199) | 0 of 180 | ec2c46c27d1a -> e09baf29c7ae |

Boí Taüll's second source is FGC's winter piste map 2025 (`planol-hivern-boi-taull-2025_print_AAFF.jpg` on
pirineu365.cat). It draws ten lifts, the same ten as the live report. Where Transfer runs, from Pla de la Carlina to near
the top of Mulleres, it draws only runs (17, 4 and 18). The one unnamed drag it draws, at Pla de les Bassetes beside the
top of Junior, is Edelweis (259954684), which stays.

No place that could be reached before is lost on any of them.

## Open: missing from one resort source only, so left as on live

| Mountain | Lift | Routes | What is missing |
|---|---|---|---|
| Vars | Chabrières V4 | 52 of 1,265 | the map pictures are on a host that refuses us |
| Les Deux Alpes | Champamé | 27 of 1,340 | the resort's site refuses us |
| Le Sauze | 3 Mélèzes | 12 of 716 | second source |
| Serfaus-Fiss-Ladis | Alpkopf (22329131), drawn beside the Alpkopfbahn | 14 of 1,368 | second source |
| Sundance | Electric Horseman Express | 10 of 1,030 | may be new: the resort speaks of a new area from 2027-28; its site refuses us |
| Zermatt | Furgg - Sandiger Boden | 0 | second source |
| China Peak | Firebowl (258020271) | 0 of 1,089 | the map is on a host that refuses us |
| Sestriere | Combetta | 0 of 1,210 | not on the 2026-27 map or its lift table, but that is one document |
| La Clusaz | Côte 2000 (30244334) | 2 of 1,969 | on the map without a name |

Not ridden by any route tried, or not counted, also one source only: Les Deux Alpes Muretouse (0), Alpette and Gentianes;
Roccaraso Baby Orsetto; Bad Kleinkirchheim Hirschsprunglift; Les Contamines
Télébaby; Sudelfeld Oswaldlift; Tignes Snow Park;
La Féclaz Gust (205417829); Obersaxen practice lifts; White Pine Wrangler Rope Tow; Horseshoe C1;
Homewood Madden (row 426 of `rebuild-queue.md`).

## Checked on the resort's own map: they exist

- La Clusaz: Transval, Étale, Combe des Juments, Grands Laquais, Belvédère, Étrivaz.
- Alpe d'Huez: Vallonnets, L'Alpette, Montfrais, École.
- Grandvalira: Valira, Seig, la Font, Pic Negre, Els Pioners. Pal Arinsal: els Coms, la Capa, els Planels.
- Aprica: Stella Alpina is now 5 Quadrifoglio. Galibier-Thabor: Crêt de la Brive is Brive 1.
- Le Lioran: Slalom. Summit at Snoqualmie: Hidden Valley. Telluride: Oak Street (lift 8).

Race or training lifts, or not for skiing, left as they are: Killington Alpine Training Poma, Sugarbush GMVS T-Bar and
Poma, Vail Black Forest, Okemo The Pull, Grindelwald Pfingstegg.

## Lifts the resort names as closed for the whole season

| Mountain | Lift | State |
|---|---|---|
| Brigels | Cauma | done earlier |
| Gala Yuzawa | the southern lifts | done earlier |
| Engelberg-Titlis | Titlis Rotair (14968171), 64 of 897 routes | shown closed on engelberg.ch on 2026-12-22 and 23. Not hidden: a web search shows titlis.ch announcing maintenance from 17 August to 11 December 2026 (titlis.ch refuses us, so only the search result was read), and no source says it is closed for the season. TITLIS Connect (1387051174, 2,424 to 2,983 m) is on our map, so the top can still be reached |
| Imajo | the upper two lifts | closed on the 2025 map; no source for this winter |
| Cannon | Aerial Tramway | the resort says no tram this season; our map does not show it, so nothing to do |

## Found on the way

Roccaraso's gondola B2 Vallone - Crete Rosse is on the resort's list and map but seems missing from ours: row 445 of
`rebuild-queue.md`.

## Second look, mountains a to l (2026-12-24)

234 mountains with a lift list, 3,821 lifts. Neither on the resort's own lift list nor on its own map, so hidden in its
`tools/resorts/<id>.json` (`drop_ways`):

| Mountain | Lift | With it | Trips lost |
|---|---|---|---|
| Brentonico (`brentonico`) | drag Ancora (67883209), 920 m | a walk of 97 m, flat, from the pass to Diretta Bucaneve: the drag was our only way on from there. At a rebuild `links` makes it 139 m, from the unnamed piece at the pass (tried in a build made from our own map, not from a fresh extract) | 0 |
| Homewood (`homewood`) | Happy Platter (258140910), 155 m, and Alpine Platter (258140911), 166 m | nothing | 0 |
| Hakuba Happo-One (`hakuba-happo-one`) | chair of the ski-jump stadium (820099808), 198 m | nothing | 0 |
| Kranjska Gora (`kranjska-gora`) | drag Slatna (451561255), 234 m | its two slopes, 451561254 and 451561256, reached by nothing else | only those to and from the lift itself |

They exist after all: Formiguères Calmazeille (on the bulletin again on 2026-12-24); Espace Cambre d'Aze, every lift over
100 m is on the 2026-27 map (our "Sapinière" is printed "Orée"); Les Sybelles Rogemont is named by a ski guide as running in
2025-26 and stays.

Still one source: La Féclaz Gust (not on the map, no lift list found); Bad Kleinkirchheim Hirschsprunglift (not on the list, the
map is from Intermaps); Les Contamines Télébaby (the bulletin's host refuses us by name, the site closes its PDFs); China Peak
Firebowl (the map is on a host that refuses us); Le Sauze 3 Mélèzes (no map found); Janské Lázně Lučiny and Černá bouda (list
and map are one file).

## Mountains m to z, second look (2026-12-24)

692 mountains have names from m to z. The websites of 261 of them were searched for our lift names. Where names were
missing, the resort's list or map was read by eye. A lift that shares its name with a run can slip through such a search.
For about 65 of the 261 no lift list was found at first; most were settled later from their maps (above). Still not settled:
no usable list or map found for Stoos, Shymbulak, Muntele Mic, Serre-Eyraud, Oberholz-Farner, Pippu, Snow Valley and Resort
Leningrad (its page only counts five drag lifts); the sites of Storlien, Yuzawa Kogen, Niederalpl, Sunne, Togakushi and
White World Oze Iwakura refuse us or do not answer.

**Not shown any more in the saved copy** (`preview/saved/snow-ridge-exist/`): Snow Ridge, Snowy Meadows Chair
(256605901, 202 m). The resort's map draws and names five lifts without it, and its lift-ticket page says "31 trails and
5 lifts". Snowy Meadows is a run. No trip between the other lifts is lost.

Val Gardena, gondola Langkofel / Forcella Sassolungo (172645946, 1,408 m; `preview/saved/val-gardena-groden-gherdeina-exist/`).
The resort's summer list has it as no. 90, 30 May to 11 October 2026; its winter 2026/27 list, with dates for every lift,
does not. It is not on the Belvedere map. No trip between the other lifts is lost.

**From the unsettled mountains, by reading their maps** (each lift is on neither the resort's list nor its map; a second
reader read the maps; copies in `preview/saved/<id>-exist/`; no trip between the other lifts is lost):

- Saskadena Six: Double Chair 2 (141914145) and Beginners' J-Bar (255800296). The map says "1 Quad Chair and 1 Covered Conveyor".
- Palcall Tsumagoi: 第2デュオ (92183475). The others have the resort's names. The lower chair 第5カルテット (92183478) is gone
  too, but stays until a rebuild (row 1843 of `rebuild-queue.md`): two runs would end at its old foot.
- Tateyama Sanroku: the gondola (503448987, 1,710 m) and a chair at the foot of Gokurakuzaka (627383015). The others have names now.
- Sapporo Teine: the second chair at Seikadai (506729440).
- Voss: the tow Vetlebakken at Bavallen (262461713) and the two short runs from its top (374559284, 374559285).
- Okushiga Kogen: lift 6 (92190497), and the 66 m link to its foot (781604538). The resort's page says it does not run this
  winter, so look again next autumn.

**Renamed in the saved copies:** Säfsen Parkenliften; Sugar Mountain Big Birch Lift; Tänndalen Stormlift 1, Stormlift 2,
Parkliften, Fäbodknappen; Malyovitsa Mecha Polyana - Rajdavitsa. Tänndalen runs its storm lifts only in bad weather.

**One source only, left as on live:**

| Mountain | Lift | What is known |
|---|---|---|
| Montcalm | C. Poma (785744422), D. T-Bar (785744423) | not on the live lift list of December 2026; the map of 2024 still draws both |
| Portillo | Cumbre (258948041) | not on the resort's map of September 2024; the pages have no lift list |
| Selwyn | Home Run Poma (258825574) | not on the trail map of 2025; no lift list on the pages |
| Val Gardena | Piz Seteur 2 (688639145) | the lists have only Piz Seteur 1 |
| Mount Abram | Skyline Chairlift (242120695), T-Bar (11460462), Sawicki carpet (242120697) | the mountain report says "Closed for the season", before opening day and without a date; the December 2025 map draws them. Skyline is the only lift on the beginners' side |
| Sapporo Bankei | West Single (264880747), Green Pair (264880750) | not on the live lift list of 24 December 2026; the live map still draws both lines |
| Sudelfeld | Oswaldlift (31484018) and its runs | not on the map; no separate lift list |
| Roccaraso | Baby Orsetto (297367841) and its run Orsetto | not on the November 2026 sheet, one document |
| Todtnauberg | Gipfellift (93507700) | the map is on a host that refuses us |
| Soda Springs | Lion's Head (144931286) | lists and pictures are on hosts that refuse us |
| Straja | Telescaun Baloo (1034707171), Platoul Soarelui (75839794, 307502146) | the resort's text is from 2018; no lift map |

**Settled, they exist:** Puy-Saint-Vincent Bruyères, Puy and Exercice 1400 and Mijoux Mont-Rond (listed as Montrond) are in
the resorts' daily bulletins. Schwarzsee (all), Schetteregg Kopach, Zillertal Arena Almdorflift, Söllereck Ochsenhöfle and
Wannenkopf, Superbagnères and Plešivec are on the resorts' maps or lists.

**From the unsettled mountains, all our lifts exist:** Mt Hutt, Sjusjøen, Marbachegg, Sauda, Karlov, Sunburst, McCauley,
Mijanès, Nara, Tromsø, Szczyrk, Pass Powderkeg, Malinô Brdo, Sulden, Visperterminen, Vivaldi Park, Novinki, Závažná Poruba,
Thaler Höhe, Skimore Oslo. Also Timber Ridge, Pine Mountain,
Yabuhara, Steibis, Štrbské Pleso (Mostíky is not on the map, but in the timetable of 2026), Megahira, Hummelfjell,
Strandafjellet, Myrkdalen, Nowa Osada, Mt. T, Bjelašnica, Sogndal, Morin Heights, Wiriehorn, Rangger Köpfl and Vigo di Fassa.
At Skeikampen, Rauris, Vichères, Arvieux and Molines - Saint-Véran only the number of lifts was compared: it is the same as ours.
At Mount Cain and Skimore Oslo only children's lifts are left off; they stay.

**The resort has it, our map lacks it** (for a rebuild, once OpenStreetMap downloads are open again): Tänndalen Stormlift 3
and carpets R2 and R3; Val Gardena Strega, Marinzen gondola and Kastelruth village lift; Roccaraso B2 Vallone - Crete Rosse;
San Sicario 13 Colò, 14 Rio Nero and 42 Campo Scuola; Piancavallo Collalto 113 and 114; Meiringen Seemad; Sinaia Telegondola
Cota 1400; Straja Teleschiul 4, 6 and 7; Winterplace Lift 12; Yunding Lift 6; Verena Buco della Neve; Benecko Sychrov; Sky
Tavern Webster; Saskadena Six conveyor; Tateyama second pair line A; Karlov J (Klobouk) and K; Montcalm tubing lift; Selwyn
Wes' Wonderful Carpet; Szczyrk B3, B4, B6 and C10 to C12 (Skrzyczne); Malyovitsa's new chairlift; Palisades Ahsoka; Megahira Sky Lift and Family Lift; two of Myrkdalen's 11 lifts. Also practice lifts and carpets at about 20 more.

## Tubing or ski lift: three checked

Pointed out by the session that places runs from aerial pictures, checked on the resorts' own sites 2026-12-24, the maps also by a
second reader.

| Mountain | Lift | What the resort shows | Result |
| --- | --- | --- | --- |
| mont-du-lac | 1364134675 "Magic carpet" (92 m) | its map has "Outta Bounds Conveyor" there, inside the tubing park; its tubing page lists the conveyor | hidden |
| du-mont-gleason | 397636237 "Surface lift" (245 m) | "Tapis-magique Le Tube", number 4 on its map; its fact sheet has one carpet for the ski school and one for tubing | hidden |
| du-mont-gleason | 258775868 "3-Double" (967 m) | found on the way: neither the map nor the fact sheet has a double chair, both have two quads and two carpets | hidden |
| willard-mountain | 256617628 "Tube Lift" (172 m) | its map (2017) draws two handle tows side by side from the same foot, "Learning Center Lift" beside the run Large Learning Center and "Tubing Lift" just beyond; our one line lies 24 to 33 m from that run and could be either | stays hidden: nothing on the site says which one it is, and our name for it is the tubing lift |

Missing on our map: at Willard one of those two handle tows (the site counts two chairs and four surface lifts, we have two and three).
