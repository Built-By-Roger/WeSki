# Ratings batch R1: unchecked North American mountains, biggest first (from 2026-12-14)

## How to run a batch cheaply (owner's request, 2026-12-14: do not burn the usage limit)

Run this in a FRESH, short conversation, not a long one: every turn re-reads the whole conversation.
1. Pick 4 mountains: `python3 tools/bulk/ratings_pick.py <ids>` (finds the skimap area and newest likely winter map;
   check captions, it is wrong for some Quebec names). Write "<id> <map>" lines to a list file.
2. `RATINGS_WORK=/tmp/weski-ratings tools/bulk/ratings_prep.sh < list` (no Claude usage).
3. ONE reader agent (model sonnet) for the whole batch, reading the 4 maps one after another and replying with one
   short line per mountain. Never one agent per map in parallel: that spent a quarter of a 5-hour limit at once.
   Reader rules: legend first, open every tile, "Name | level" lines, `?` when unsure, no inline comments after the
   level, "# not a winter trail map" and stop if it is a bike/summer map.
4. One shell call: `python3 tools/bulk/ratings_finish.py <id> "<source>"` for each (runs read easier than the map
   become `?`), `python3 tools/bulk/apply_official.py <root> <out> <ids>`, tests/resorts + connections + cards, then
   the live push, `build_index.py public/data`, commit and push. Review only the summary lines (easier must be
   empty; named runs or lifts hidden need a look).
5. At most 2 batches per 5-hour window unless the owner says otherwise; one short report per batch.

| Mountain | skimap map | Result |
| --- | --- | --- |
| lookout-pass | 37853 | live: 3 harder; Buffalo Gulch kept double (low-res map) |
| hoodoo | 32787 | live: 3 harder; Blue Valley, Chuck's Backside read easier, kept |
| bluewood | 40831 | live: no change in ratings, 2 unnamed spurs hidden |
| antelope-butte | 45575 | live: 3 harder; Boomerang, Wild Bill read easier, kept |
| beaver-mountain | 32608 | live: 2 harder (colour-only map); Canyon View, Sour Grapes kept |
| buttermilk | 49177 | live: 3 harder (label-colour map); Teaser kept |
| apache | 30554 | live: 1 harder (low-res map) |
| sipapu-and-summer | 49284 | live: 12 harder; Wormwood kept |
| powderhorn | 27918 | live: no change |
| nordic-valley-wolf-mountain | 44193 | live: 2 harder |
| cherry-peak | 47640 | live: no change; Chimney left unrated (reader unsure, would have eased Upper Chimney); Upper Chimney, Yard Sale kept |
| kelly-canyon | 39235 | live: no change; Stoney Mountain Ridge read easier, kept |
| arctic-valley | 29886 | live: 1 harder (Champagne); T-bar runs read easier, kept |
| huff-hills | 31889 | live: no change |
| perisher | 47241 | live: 3 harder; 10 runs read easier, kept; 7 unnamed segments hidden |
| mount-hotham | 47243 | live: 2 harder; Drift Return read easier, kept |
| falls-creek | 47242 | live: 1 harder; Village read easier, kept |
| branas | 49649 | live (colour scheme, names matched the map text): harder: Mattesgapet, Säterbacken, Ekorrbacken (drawn in two colours, harder taken) |
| bydalsfjallen | 47728 | live (colour scheme): 1 harder (Topphanget) |
| lindvallen | 40139 | live (colour scheme): 2 harder; Funride read blue though its legend marker is green |
| rauland-skisenter-2 | 48111 | live (colour scheme): 5 harder; Kattepina read easier, kept; 1 unnamed segment hidden |
| oppdal-skisenter | 49630 | live (colour scheme): no change; Elvekanten read easier, kept |
| auron | 49435 | live (colour scheme): 2 harder (Vallons, La Croix); Colombier read easier, kept |
| superbagneres | 49917 | live (colour scheme): no change (small text, 24 of 37 names rated) |
| hemavan | 22273 | live (colour scheme): 3 harder (Snobben, Mortsen); Hotellstråket read easier, kept |
| courmayeur | 46908 | live (colour scheme): 1 harder (Diretta); 3 unnamed segments hidden |
| gargellen | 36119 | live (colour scheme): no change; 1 unnamed segment hidden |
| hovden-alpinsenter | 32838 | live (colour scheme): no change; Bukkerittet - Blåparken, Jasebakken read easier, kept |
| tandadalen | 40141 | live (colour scheme): no change; Snösvängen read easier, kept |
| goldeck | 41584 | live (colour scheme): 2 harder (5b Glocknerblick, Skiroute); 3a Mostweg read easier, kept |
| lofsdalen | 49653 | live (colour scheme): no change; 1 unnamed segment hidden |
| storlien | 46844 | live (colour scheme): no change |
| kungsberget | 39559 | live (colour scheme): 3 harder (Norens, Sara Hector-backen, Kungens kurva: two colours drawn, harder taken); Solsvängen, Vesslan read easier, kept |
| hintertuxer-gletscher | 47643 | live (colour scheme): 26 harder (glacier ski routes Gletscherzunge, Sonnenhang, Unterm Eisbruch read as routes) |
| greolieres-les-neiges | 41046 | live (colour scheme): 1 harder (Le Loup) |
| zieleniec | 47279 | live (colour scheme): 3 harder (G1, G3, G4 Prawa); lift Jodla hidden (OpenStreetMap: private) |
| boi-taull | 30831 | live (colour scheme): 2 harder (Marmotes, Bassada); 6 itinerary routes read black, kept as routes |
| chabanon | 41659 | live (colour scheme): 2 harder (Chabane vieille rouge, Le Jas du Sanglier); 1 unnamed segment hidden |
| bergeralm | 47140 | live (colour scheme): no change |
| elm | 44999 | live (colour scheme): several Piste Pleus / Brustplangge pieces harder (green to blue); 3 unnamed segments hidden |
| myrkdalen | 41507 | live (colour scheme): 1 harder (Bygardsloypo); Fessarholeloypo, Myrkdalsloypo read easier, kept |
| monte-pora | 21287 | live (colour scheme): 1 harder (Raccordo Cima Pora) |
| hassela | 15975 | live (colour scheme): no change |
| crevoux | 41658 | live (colour scheme): no change; 1 unnamed segment hidden |
| monte-bondone | 46923 | live (colour scheme): 1 harder (Topolino) |
| soda-springs | 20042 | live: no change (map without legend, standard colours used) |
| voss-fjellheisar | 42460 | live (colour scheme): no change; 3 runs read easier, kept; the Transporten link left unrated; 1 unnamed segment hidden |
| rifflsee | 35820 | live (colour scheme): no change |
| valfjallet-skicenter | 22526 | live (colour scheme): 2 harder (Huggormen, Mats Olsson Backen); Raven read easier, kept |
| tschiertschen | 31099 | live (colour scheme, map on page 2 of the PDF): no change; 3 unnamed segments hidden |
| wildhaus | 46296 | live (colour scheme): no change; 1 unnamed segment hidden |
| cima-piazzi-san-colombano | 48696 | live (colour scheme): 2 harder (Fochin, Masucco) |
| colere | 32185 | live (colour scheme): no change; 2 unnamed segments hidden |
| les-monts-d-olmes | 30692 | live (colour scheme): no change; 2 unnamed segments hidden |
| bernex | 42941 | live (colour scheme): no change |
| domobianca | 49893 | live (colour scheme): no change; Slalom Bis read easier, kept |
| dundret-gallivare | 33074 | live (colour scheme): 1 harder (Fjallbranten); Soldalen, Storslalombacken read easier, kept; 1 unnamed segment hidden |
| pejo-3000 | 50019 | live (colour scheme): 1 harder (Scoiattolo); 1 unnamed segment hidden |
| riihivuori | 23583 | live (colour scheme): no change |
| camurac | 49437 | live (colour scheme): no change |
| confin-san-bernardino | 37166 | live (colour scheme, matched by number through the legend): no change |
| feuerkogel | 41529 | live (colour scheme): no change |
| gstaad-saanen-rougemont | 48760 | live (colour scheme): no change |
| hochwang | 47390 | live (colour scheme): no change |
| lemelette | 34535 | live (colour scheme): no change |
| sorenberg | 50119 | live (colour scheme): no change |
| zuoz | 48479 | live (colour scheme): 2 harder (Buera, Spih) |
| bjorli-skisenter | 22134 | live (colour scheme): 1 harder (piste 4) |
| fjatervalen | 15897 | live (colour scheme): 2 harder (Ripan, Ornen); Pingvinen read easier, kept |
| grovelfjall | 22433 | live (colour scheme): 1 harder (Sparven); Vardshusslingan read easier, kept |
| isaberg-hestra | 46828 | live (colour scheme): 2 harder (Slalombacken, Lassebacken) |
| orava-snow | 22838 | live (colour scheme): no change |
| telgart | 47987 | live (colour scheme): no change |
| torgnon | 47128 | live (colour scheme): 1 harder (Larici); Chantorne-Mongnod read easier, kept; 1 unnamed segment hidden |
| rabbit-hill-snow | 45430 | live: 2 harder (Bunny Hop, Easter Bowl) |
| snow-snake | 23169 | live: no change |
| axalp | 47335 | 7 read, no change |
| sogn-skisenter | 16275 | 1 rated; 8 read easier than map, left unrated |
| sotwiny-arena | 50026 | 5 read, no change |
| annaboda-storstenshojde | 15815 | 9 read, no change |
| lackenhof-otscher | 32081 | 8 read, no change |
| sunne | - | 8 read, no change |
| kongsberg | - | 7 read, Slalomen made harder; one unnamed piece hidden |
| nesfjellet-alpinsenter | 21815 | 1 read, Natten made harder |
| ulricehamn-skicenter | 15800 | 4 read, no change |
| rotarun | 23166 | 6 read, no change |
| ancelle | - | 4 read, no change; one unnamed piece hidden |
| valcianska-dolina | - | 4 read, no change |
| varingskollen | - | 3 read, no change |
| stoten-i-salen | 46845 | live (colour scheme, names matched the map text): 4 harder; Solvägen read easier, kept |
| les-sybelles | 49820 | live (colour scheme): 2 harder; Combe du Coin, Coq, Techette, Vachers read easier, kept |
| serfaus-fiss-ladis | 47888 | live (colour scheme): 25 harder (mostly ski routes); 5 read easier, kept; 8 unnamed segments hidden |
| foret-blanche-vars-risoul | 49444 | R2 (colour scheme): 4 harder (Ecureuil, Ecureuils, Mélèzes, Les Cembros); Chemin des Cassettes, Pré du Bois, Gentiane read easier, kept; 2 unnamed segments hidden |
| les-deux-alpes | 49448 | R2 (colour scheme): 6 harder (L'Y, Fée, Lavanche, Côte Borel: ski routes); Petites Crêtes read easier, kept; 1 unnamed segment hidden |

| pomerelle-mountain, snowy-range, horseshoe-valley, diamond-peak, pine-creek, willamette-pass, white-pine, whitecap-mountain, blacktail-mountain, sky-tavern, showdown, mont-ripley, boreal-mountain, mt-baldy, blue-knob | see official json | live: 13 runs harder; runs read easier kept |

Held:
(2026-12-15) vals, kiental (summer maps), alpe-devero (regional panorama), gerlosstein-hainzenberg (bare numbers). Remaining candidates have maps too small to read reliably; list exhausted.

(2026-12-15) valdres-alpinsenter, cerkno, makov-kasarne (numbers only), antagnod (no run names), sillian-hochpustertal, trafoi (bare numbers may not match the map's numbers).

(2026-12-15) malino-brdo (summer bike map), prali (numbers only).

(2026-12-15) rangger-kopfl, salla (numbered maps), la-forclaz, les-paccots (no run names).

(2026-12-15) vallasen-hallandsas, brusson, les-pleiades, nax-mont-noble (no run names or touring map), goulier-neige (low-resolution panorama), hiihtokeskus-himosvuori (no colour coding).

- patscherkofel (numbered pistes), passo-stelvio-stilfserjoch and sveitsin-hiihtokeskus (tiny maps): not applied.
- grusch-danusa (no legend, colours by convention only), macugnaga-belvedere (lettered markers, no names), niederau-wildschonau (same lines-only map as juwel), las-araucarias, los-puquios, little-hill, niederalpl (other scheme, tiny or no names): not applied.
- vassfjellet-skisenter, glungezer (numbered pistes, no name list), verena-2000, betelberg (shares the Adelboden-Lenk map), badger-pass and divisadero (other scheme): not applied.
- le-chazelet (no piste names on the map), unterberg (numbers only), groer-arber-velky-javor, maple-ridge, peuramaa (tiny maps): not applied.
- la-fouly (painting, lift names only), malbun (numbered pistes), saint-leger-les-melezes (map of Ax 3 Domaines), bergbahnen-werfenweng (map of another resort): not applied.
- fanningberg, mont-orignal (numbered pistes, no name list), saariselka-laskuttelukeskus-sport-saaris (map of another resort), loup-loup-bowl (summer trail map), geilo-viken, hiihtokeskus-ukkohalla, sainte-anne-la-condamine, snowland (tiny maps): not applied.
- svanstein (sheet names are bare numbers, no legend), weinebene (no names or legend), saint-bruno, tahko, agnasbacken, ascou (tiny maps): not applied.
- tyin-filefjell (coded labels only), riesneralm-donnersbachwald (numbers only), szczyrk-mountain (summer map), detroit-mountain (Nordic map): not applied. Transport links are never rated as routes (trysil, voss-fjellheisar): set them to ? in the notes.
- park-snow-donovaly (map of a different resort), shuttleberg-flachauwinkl-kleinarl (lifts only, no piste names), fageralm, hillberg, nalovardo, piani-di-bobbio-valtorta-skiarea (tiny maps): not applied.
- buchensteinwand-pillersee, champorcher, arolla (no names or numbers only), alpe-cermis (map of a different resort), trillevallen (640 px map): not applied.
- sulden (regional panorama), jarvsobacken (numbers only), hochzeiger and krvavec (summer maps), du-col-de-rousset (cross-country): not applied.
- espot (30055), piancavallo (48845), balderschwang-hochschelpen-riedberger-ho (37959): read again 2026-12-15 (#493), Espot and Piancavallo checked against the maps' printed piste lists: done; Balderschwang 8 Wellenabfahrt and 13 Autobahn harder, 15 to 17 left unrated (the map's 15 to 17 are other runs). brentonico (summer bike map), gerardmer (cross-country map), sudelfeld-bayrischzell (different area), feldberg (numbers only): not applied.
- artesina (34394: map is the Mondole legend, runs numbered differently), zauchensee-flachauwinkl (30063: whole Ski amade panorama, no names). Low-res or old maps skipped: ponte-di-legno-passo-tonale, romme-alpin, schlick-2000, st-johann-in-tirol, le-collet-d-allevard, espace-cambre-d-aze.
- lachtal (41601: numbered markers only), hundfjallet (40141: map is Tandadalen), hirmentaz-les-haberes (49871: summer brochure), sonnenkopf (47167: 800 px map).
- obertauern, hochkar, hafjell (pistes numbered, no name list), bjorkliden (plain topo map): not applied.
- orcieres-merlette (49440) and areches-beaufort (48686): done 2026-12-15 (#493). Orcières: the two unnamed pieces in the middle of Les Provençaux are named in the config (`way_names`); Rochasson read easier, kept. Arêches: OpenStreetMap draws the Forclaz drag lift as a loop, so its top was at its base and Grand Rognoux, Forclaz and Perdrix had no lift; redrawn under `extra_lifts`; Le Grand Rognoux harder (black). juwel-alpbachtal-wildschonau (41547): lines only, no names; scuol-motta-naluns (42773): summer map; kittelfjall (18044): 943 px map. Rule for next time: when only the hidden unnamed segments fail the tests, keep those segments instead of dropping the whole mountain.
- wildkogel (41569) and bad-kleinkirchheim (28952): pistes numbered or uncoloured, nothing readable. turracher-hohe (47499): 1079 px map matched by numbers, too small to trust.
- yllas-akaslompolo (48264): numbered runs, no name legend.
- idre-fjall (49651): done 2026-12-15 (#493): rebuilt from fresh OpenStreetMap (the kids' area under Askeliften is now mapped as Askestigen and Askes skidområde; new lift Nordtransporten), rated from the map's printed slope list: Dalsbranten green to black, Västbacken and Pernillabacken to red, Askestigen, Dalarnas längsta, Dalen 1 and 2, Fäbodsvängen blue to green (the list is clear); Chocken kept as a ski route.
- kvitfjell (49829): numbered markers only.
- hemsedal-skisenter: done 2026-12-15 (#493) from SkiStar's own slope status list (skistar.com, weather and slopes: name, number, colour), not the 1920 px map: Dortheløypa harder (blue); Superbreidalen is blue there. Hjallerløypa and Tottenløypa (black on the list) kept as ski routes, Ski cross arena (blue on the list) kept black. la-thuile (40345) and valberg (41637): skimap area matched the wrong resort (maps of Val d'Ala and Ax 3 Domaines).
- cardrona-alpine: still held (2026-12-15): the resort's new 2026 map (cardrona-treblecone.com, 2500 px) and skimap 33403 are paintings without a legend, and they colour some runs differently (Snow Farmer red on one, blue on the other); the resort's snow report page lists no runs. Triage (tools/bulk/ratings_triage.py, 2026-12-14): most European maps match under 25% of run names by text (numbered pistes), so they are not read; image-only maps are read by eye.
- trysil: done 2026-12-15 (#493) from SkiStar's slope status list (four area pages: number, colour); 66 of 73 numbered runs already agreed, so the numbers match: 1, 22, 30 green to black, 44 to red, 6 and 18 to blue. Ekspert'n (black on the list) kept as a ski route; Transport is not on the list and keeps its rating. aletsch-arena (45265, brochure map, 57 of 74 unreadable), mayrhofen-hippach (49179, too low-res), adelboden-lenk (44969, pistes numbered only): reader could not match names, not applied.
- Europe: skimap.py find now searches Europe/Asia/Oceania; ratings_finish.py takes --colour. espace-diamant (46133 is a summer bike map), arosa-lenzerheide (50239: pistes numbered only), le-grand-massif (matched the wrong area), grandvalira, baqueira-beret, pra-loup-1600 (no skimap area).
- mccauley-mountain (24063: Nordic map), mount-kato (30524: numbered runs, no names): reader got no names; bald-mountain only a 2010 map; porcupine-mountains no skimap area.
- wolf-creek (45863): painted map, 55 of ~185 names without a readable symbol.
- whitecap-mountain (23071): reader used the overview only; read the tiles again.
- No winter map on skimap for the last two years: snowbasin, mont-sainte-anne (resort PDFs: North side over 10 MB),
  deer-mountain-village, eaglecrest; teton-pass only 2010. Try the resort's own site.
- whistler-blackcomb, banff-sunshine-village: see ratings-apply-2026-12-14.md.

- mont-blanc (98) and montcalm (2212): newest skimap maps are summer bike maps; pick an older winter map.
- snow-king-mountain: map 29931 shows one area only; find the full map.
- No skimap area found: schuss-mountain, mount-lemmon-valley, centre-de-le-relais, sun-valley-dollar-mountain
  (matched the wrong area). teton-pass (2010) and brimacombe (2018) maps too old.

(R2, 2026-12-15) serre-chevalier (44511 is the bike park summer map; other maps 1024 px), galibier-thabor (48899: 1500 px panorama, names illegible).

Next: the North American mountains under 21 runs (porcupine-mountains... down), then extend tools/skimap.py to
Europe (skimap region ids) for R2.
