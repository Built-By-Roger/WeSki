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
| Puy-Saint-Vincent | TSF Bruyères (320328225) | 160 of 1,236 | the only map found is an interactive app |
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
Puy-Saint-Vincent Puy and Exercice 1400; Roccaraso Baby Orsetto; Bad Kleinkirchheim Hirschsprunglift; Les Contamines
Télébaby; Mijoux Mont-Rond; Les Sybelles Rogemont; Sudelfeld Oswaldlift; Tignes Snow Park;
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
