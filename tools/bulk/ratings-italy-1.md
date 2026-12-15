# Ratings shard Italy-1 (from 2026-12-15)

Instructions: `tools/bulk/ratings-shards.md` (branch `claude/ratings-shards`). Issue #497.
Typed piste lists from the resort's own site are applied as read (they are not an unclear reading), so a run there
can get easier; picture maps go through `ratings_finish.py`, which keeps the map's rating when a run reads easier.

| Mountain | Source | Result |
| --- | --- | --- |
| bormio | bormioski.eu typed piste list (name, colour) | 2 harder (Sant'Ambrogio 1, 2: red to black); Ortles red to blue as the resort lists it; 4 unnamed segments hidden |
| campiglio-dolomiti-di-brenta | campigliodolomiti.it live piste list (Feratel, colour icons), Campiglio and Pinzolo | 1 harder (Tulot: green to black); Plaza ski route to black, Campo Primi Passi green to blue, as the resort lists them; 3 unnamed segments hidden |
| civetta | skicivetta.com typed live list (name, difficulty) | 2 harder (23 Fertazza, Coldai: blue to red); 2000 and Rientro left out (red and black pieces under one name); 1 unnamed segment hidden |
| pila | Pila 2025 map (skimap 46938), numbered badges classified from the PDF and checked by eye; names from its printed list | Platta de Grevon red to black, Baby Pila green to blue; Plan de l'Eyvie and Grimod read blue (easier), kept |
| san-pellegrino-falcade | skiareasanpellegrino.it typed live list, checked against the 2026-27 map legend (skimap 47421) | 2 harder (Raccordo Ciadin, Le Coste A: blue to red); Costabella's black piece and Innamorati's red piece eased to red and blue as both the list and the map show; Col Margherita, Le Buse - Molino kept black (half-black badges); 2 unnamed segments hidden |
| zoncolan-concolan | Zoncolan 2024-27 map (skimap 34392), numbered badges and its piste list | 2 harder (9 - Tamai, 2 A Variante Zoncolan 2); 2 B Laugiane read red (easier), kept; 1 unnamed segment hidden |
| aprica | Aprica 2022 winter map (skimap 40346, SITA), letter badges and key | 2 harder (C del Palabione: blue to black, half-black badge; K: blue/red badge, red); Valscesa Est read red where the map has a ski route, kept; 1 unnamed segment hidden; map is from 2022 (newest with a key) |
| bardonecchia | Bardonecchia 2025-27 map (skimap 47732), read from the image | 8 harder (Olimpica, Guglia Rossa, Seba, Bosco, Bretella, Selletta, Bucaneve, Genzianella: blue to red); Roccette read red where the map has a ski route, kept; 1 unnamed segment hidden |
| bardonecchia-jafferau | same map | no change in ratings; Plateau left off the list (listing it hid its unnamed continuation and made it a dead end); 2 unnamed segments hidden |
| paganella-sciistica-andalo-fai-della-pag | Paganella 2026-27 map (skimap 49884), its printed piste list | no change; Gaggia read blue (easier), kept; Campo Scuola Rolly Marchi left unrated (no line of its own) |
| borovets | Borovets 2026 map (skimap 46754), names printed on the lines | no change; Cherveno zname, Fonfon (ski routes on our map) read black, Suhar read green: kept; 1 unnamed segment hidden |
| pamporovo | Pamporovo - Mechi Chal map (skimap 29648, 2016 edition), numbered badges and name legend | 2 harder (Delyovo Dere: green to red, the harder of 10 and 10a; Snezhanka: blue to black); 1 unnamed segment hidden |
| malyovitsa | Malyovitsa 2026 map (skimap 49097) | no change; Rajdavitsa 1 and 3 left unrated (map names neither) |
| nassfeld-mokrine | Intermaps data behind nassfeld.at's map (typed: number, name, difficulty) | 4 harder (Garnitzen-Alm, Lärchenboden, Millennium: blue to red; Skiroute 61 black to ski route); Eggerboden green to blue; Zweikofel-Abfahrt and Bobo-Skiweg Lärchenboden left out (harder piece under the same name); 3 unnamed segments hidden |
| alpe-cermis | Val di Fiemme - Obereggen map 2024-27 by Cormar (skimap 44153), Cermis numbered list | no change in ratings; 4 unnamed segments hidden |
| roccaraso-rivisondoli | Alto Sangro Skipass 2025 map (skimap 44891), numbered piste list with colour dots | 1 harder (Valloncello); Peter read blue (easier), kept; 25 names not on the 2025 list or ambiguous (Crete Rosse, Gravare) left unrated; 1 unnamed segment hidden |
| brentonico | Brentonico 2022-25 map (skimap 34153), numbered list with names in run colours | 2 harder (San Valentino Nord, Panoramica: blue to red); Malga Vignola, Momo, Mosee read easier than our ski routes, kept; the two Momo-Montagnola links left at their map rating (the checker pairs the names) |
| jochgrimm-passo-oclini | Val di Fiemme - Obereggen map 2024-27 (skimap 44153), Oclini numbered list | no change; Corno Nero left unrated (list has only the ski school of that name); 1 unnamed segment hidden |
| gressoney-saint-jean | Monterosa Ski 2013-14 map (skimap 7632, old), W1-W7 list | no change; 5 names not printed left unrated; 1 unnamed segment hidden |
| verena-2000 | Verena 2000 map (skimap 17759, 2012-13, old), names in run-coloured boxes | 2 harder (Panoramica: blue to red; Direttissima Centrale Vipera: red to black) |
| crevacol | Crévacol 2026-27 map (skimap 50106), numbered list | no change |
| sinaia | Sinaia 2023-24 map (skimap 31813), numbered legend | 2 harder (Panoramic: blue to red; Pârtia Nouă: red to ski route); 1 unnamed segment hidden |
| poiana-brasov | Poiana Brașov map (skimap 23519, 2022), numbered legend | 2 harder (Lupului: blue to black; Sulinar: blue to red); 1 unnamed segment hidden |
| straja | Straja map (skimap 32106, 2020), numbered legend | 3 harder (Canal, Lupului: red to black; Constantinescu: blue to red, the harder of its variants); Baloo read green, kept |
| resort-bogovinje-municipality | Popova Šapka 2023 map (skimap 29186), numbered list | no change (15 runs confirmed) |
| kolasin-1450-kolasin-1450-rezort-1450 | Kolašin 1450 2025 map (skimap 32626, 574 px) | 1 harder (run 1: blue to red); only the 3 readable badges used |
| centar-ravna-planina-pale-center-ravna-p | Ravna Planina 2025 map (skimap 41397) | no change; only run 1 could be tied to our names |
| sansicario | Vialattea 2026-27 map (skimap 45162, page 2), numbered badges in this sector | 15 entries; the 'alta'/'bassa'/'bis' parts left at the map rating (see below); harder: 21 and 76 (red to black), Olimpica bassa (blue to red) |
| sestriere | same map | Kandahar Agnelli, Standard, 62 (red to black), 4 (blue to black), 32, 3 (blue to red) harder; parts left at the map rating |
| sulden | Intermaps data behind seilbahnensulden.it's map, checked against the site's piste table | 3 harder (Rosim: red to black; 6 and 11 Marlet: black to ski route); Madritsch left out (a black piece under that name) |

Two matching problems in `tools/official_ratings.py` `key()` (reported to the parent session, not changed here):
- it keeps only a-z and 0-9, so Greek, Cyrillic and Japanese names all become "" and match each other. Pelion
  (Agriolefkes) was reverted for this: its 3 Greek names re-rated a 4th, unlisted run. Bansko (Cyrillic) not applied.
- "<number> alta" names lose the number ("21 alta", "70 alta" both become "alta"), so they borrow each other's
  rating. Sansicario and Sestriere keep only entries with a unique key.

Held:
- anilio-metsovo: the 2012 map numbers runs 1-13 without names; matching P1-P7 by number read 5 of 6 easier, so the
  match is probably wrong. Not applied.
- pelion-agriolefkes-centre: Greek names (matching bug above). Read: Θέτις, Ιάσων, Πανόραμα black (red top, black lower).
- bansko: map (skimap 46753 = the resort's image) is 727 px with numbered badges only and no name list.
- riserva-bianca: the resort's 2025-26 map has numbered badges only, no names or number list.
- belvedere-col-rodella-passo-pordoi, buffaure-ciampac, marmolada: the Val di Fassa and Sellaronda maps (skimap 37720,
  47739) draw the runs with no names or numbers; 47748 is a summer bike map; dolomitisuperski.com refuses automated
  clients. Buffaure's own small map numbers runs 1a-15 with no name list.
- lagazuoi-5-torri, san-vito-di-cadore, auronzo: Cortina map (skimap 30158) has numbered badges only; 4 runs could be
  placed by position only (Armentarola, Lagazuoi red; Donariè, Ansiei blue): not applied.
- champorcher, brusson: Monterosa maps print no run names.
  kranjska-gora: runs numbered 1-20, no names (our 3 names are not on it). passo-stelvio-stilfserjoch: only a corner of
  the Alta Valtellina panorama, no run names.
- 3-5-3-5-pigadia, kartepe, scistica-zum-zeri, saint-gree-di-viola, rein-in-taufers-riva-di-tures-rein-in-ta: no named
  runs on our map, so a list cannot be matched. san-vigilio (Vigiljoch, 2 named runs): skimap has only hiking maps.
- rucaski: no skimap area found.

Summary (2026-12-15): 30 of 51 checked, 52 runs made harder; 4 made easier where the resort's own typed list says so
(Bormio Ortles, Campiglio Plaza, San Pellegrino Costabella and Innamorati pieces); 21 held (above).
Live push: `node tools/maps_r2.mjs push` was refused by this session's permission check, so none of these maps is live yet.
Push them with: `node tools/maps_r2.mjs push <ids>` for the 30 ids in the table.
