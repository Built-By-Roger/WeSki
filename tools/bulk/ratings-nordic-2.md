# Ratings shard Nordic-2 (2026-12-15, issue #502)

**Live check, 2026-12-19.** 15 of 41 maps in Nordic-2 have a published ratings source matching the
resort file in `tools/official`. The other 26 remain unchecked. Earlier upload notes below are historical.

- Ramundberget needs a new map build. The [resort map](https://www.ramundberget.se/sv/information/pistkarta)
  shows Pucklarna in red throughout and Kejsaren in black. The live map splits each across two levels.
  Keep the resort unchecked until the new ratings have been applied and tested.

Method: `tools/bulk/ratings-shards.md` and `tools/bulk/ratings-R1.md`. The resorts' own websites cannot be reached from
the cloud session (DNS fails, also for the web-fetch agent), so the maps come from skimap.org. Numbered maps are matched
through the OpenStreetMap `ref` tags. A run whose number the map draws in two colours (upper and lower part) is put under
`confirm`: OpenStreetMap's piece-by-piece ratings already match the map there, and one rating for the whole name would
paint the easy part as hard.

Live push: `node tools/maps_r2.mjs push <id>` was refused by the session's permission check; the "live" column says
whether the map is pushed.

| Mountain | skimap map | Result | Live |
| --- | --- | --- | --- |
| romme-alpin | 23208 (2022, 1280 px, numbered) | 31 runs rated by number, 6 two-colour runs confirmed; Prästslingan's green piece made blue; 1 unnamed piece hidden | not yet |
| vemdalsskalet | 40143 (SkiStar 2025) | 21 rated, 6 two-colour runs confirmed; Sörbacken and Nääs: their green/blue pieces made red; Till Pers, Västbacken not on the map, kept as links | not yet |
| bjornrike | 49654 (SkiStar 2026) | 9 rated, 8 runs that change colour confirmed (OpenStreetMap's pieces match); no change | not yet |
| bjorkliden | 15893 (2015; the 2020 map is a plain topo map) | 22 rated; off-piste list as routes: Svarta Björn, Ängarna, Banvallen harder; Lilla Björn read red, OSM route kept; 3 unnamed pieces hidden | not yet |
| riksgransen | 22468 (2021; 2023 map 33022 the same) | 16 pistes rated, off-piste list as routes (not on our map); Kannan, Smygaren, Skimasten renamed to the map's spelling; Transporten confirmed as a link; no change | not yet |
| laajavuori | 49608 (2026, same as 2023) | 10 rated; Banaani, Pikkuri read green (our map: blue guess), kept; 4 activity pieces confirmed; 1 unnamed piece hidden; no change | not yet |
| agnasbacken | 15983 (2013) | 15 rated; Resturangränann renamed Restaurangrännan; no change | not yet |
| hiihtokeskus-himosvuori | 43724 (2024; 2023 and 2026 maps the same colours) | 13 read, 6 matched our map; no change; Länsiväylä left unchecked (its top is in the western area no lift on our map reaches) | not yet |
| trillevallen | 28751 (2015) | 21 rated by number; 3 harder (Björnbranten, Trickrännan, Ripbranten); Habbebacken, Stolsbranten, Skicross unrated | not yet |
| saariselka-laskuttelukeskus-sport-saaris | 43688 | 12 rated from the Finnish class words; 1 harder (IisakkiPark); Naali unrated; 6 unnamed pieces hidden | not yet |
| nasfjallet | 3534 (2008) | 11 rated; Örat, Tungsvängen drawn in two colours, harder taken; Näsan, Storflåset, Nyckelpigan harder | not yet |
| fulufjellet-alpinsenter | 16139 (2017) | 9 rated; 1 harder (Jan Kampi) | not yet |
| oslo-skisenter | 15936 (2015) | 5 rated; no change | not yet |
| sjusjen-skisenter | 15361 (2018) | 7 rated, Skogshenget read easier, kept; no change; 1 unnamed piece hidden | not yet |
| hornindal-skisenter | 48120 (2025) | 2 rated (no legend, colours as drawn); no change | not yet |
| martinske-hole-zilina-065bb4 | 46031 (2023) | 12 rated; 1 harder (Nový Floch, red/blue map); 1 unnamed piece hidden | not yet |
| czarna-gora | 48948 (2026) | 18 rated from the trail table; no change; Jędrusiowa Polana unrated | not yet |
| skizentrum-pfronten | 38407 (2024) | 5 rated from the text list; no change; Skiweg zum Tiroler Stadl unrated | not yet |
| hocheck-erlebnisberg-oberaudorf | 50023 (2026) | 4 rated (lift legend, runs drawn red; the Talabfahrt's black section not read); 1 harder (Idealhang) | not yet |
| liptovska-teplicka-smreciny | 22870 (2021) | 4 rated; no change | not yet |

Held:

(Paused 2026-12-15 by the controller for usage.) Held: geilo-viken-5acf20 (map 49827 numbers only, no names), sveitsin-hiihtokeskus (map 39821 photo without colours). Not started: the rest of Nordic-2 and all of Central-2 (added to this session by the controller).
Held so far: kittelfjall (943 px map), storklinten (no map on skimap.org).

## Update (end of session)
Held, Nordic-2: strandafjellet-skisenter, sirdal-skisenter, meraker-alpinsenter (readable maps but our map's runs are unnamed, nothing to match), pallas-hiihtokeskus-pallas, sogndal-skisenter, harpefossen-skisenter (numbers-only maps, unnamed runs on our map), vradal-panorama, bortelid-skisenter (cross-country maps), sauda-skisenter, rldal-skisenter (no names on the map), geilo-viken-5acf20, sveitsin-hiihtokeskus, kittelfjall, storklinten; skalafell, gala-alpinsenter, blafjoll, tarmaby, blasjons-fjallanlaggning, dalirnir-tveir, olos, grong-skisenter, klimpfjallsbackarna, stafdalur, sunnmrsalpane-skiarena-fjellseter, nasfjallet done above; ones not named here were not reached (no skimap area found or no time).
Held, Central-2: 18 mountains whose runs on our map are all unnamed (areal-premyslov, buron, cienkow, familienparadies-kranzberg, hochlitten-riefensberg, immenstadt, javorinka, kampenwand, kouty, litmanova, master-lesser-poland-voivodeship-eec299, nowa-osada, skalanka, skiareal-plesivec, skiwelt-schoneck, stacja-narciarska-laskowa-kamionna, strbske-pleso, tylicz); zavazna-poruba-opalisko (map without legend or names); szczyrk-mountain (summer map, R1); groer-arber-velky-javor (tiny map, R1). Not reached (skimap areas exist but maps not read): jasna-low-tatras (1955), skiareal-klinovec (4310), garmisch-classic (16618/16619), ofterschwang-gunzesried (2767), grasgehren (4574), paseky-nad-jizerou (14197), skiarena-karlov (16488), bolsterlang/hornerbahn (2151), tanvaldsky-spicak (14195), bublava (14152), figura-praded (16085), malenovice (16128), tegelbergbahn (4213), milzkalns (17687); the rest had no skimap area found.

## Update 2 (Central-2 rest, 2026-12-15)

Checked (not yet pushed live; the controller uploads): jasna-low-tatras (47892, 2026, numbered table with colour dots; 40 rated, Zjazdárska drawn red and black so confirmed, OpenStreetMap kept; 16 unnamed pieces hidden), garmisch-classic (50691, 2026, numbers only: names matched to numbers by position; Standard-Tonihütten made a route, Olympia, Horn harder), grasgehren (38520 resort PDF; Uisar Piste harder), bachledova-dolina (47999, legend table; no change), liepkalnis-lipowka (29664; no change; number 4 unrated), slavske-zahar-berkut (17955; two-level legend; 1C, 3A read easier, kept; D unrated).
Held: ofterschwang-gunzesried and hornerbahn-bolsterlang (Hörnerdörfer panorama has no names; matched by position only), tegelbergbahn (lift-labelled runs, inference only), janske-lazne-cerna-hora (only 4 of 35 runs readable, 799 px), skiareal-klinovec (painted panorama, no colours), paseky-nad-jizerou, skiarena-karlov, bublava, figura-praded, bournak, skiareal-kuncice, geikopf (numbers only, no name table), tanvaldsky-spicak (photo of a sign), malenovice (colours are not levels), milzkalns (letters only), malino-brdo (summer map), nagyvillam-sipalya-visegrad (no match), zinkenlifte-durrnberg-hallein (skimap has only Dachstein West panoramas). No skimap area found: siarena-vibe-park, ifen, engstingen, bike-spicak, sachty, skiareal-horni-domky-lysa-hora, skiarena-fackovske-sedlo, sonnenbuhl.

## Ramundberget, 2026-12-19

The [resort's piste map](https://www.ramundberget.se/sv/information/pistkarta) names the runs and gives
separate symbols for groomed and ungroomed pistes. The local rebuild raises one section each of Pucklarna
(21, blue to red), Kejsaren (38, red to black) and Solliftsbacken (22, green to blue). It keeps the two
ratings on Helags and the harder rating on Pelikanen, where a single mapped line covers both colours.
No section gets easier. All 36 named runs and ten lifts stay visible.

The picker stays unchecked pending preview and live publication. Rebuild the index after the map goes live.
