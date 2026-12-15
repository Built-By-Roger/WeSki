# Ratings shard Italy-1 (from 2026-12-15)

Instructions: `tools/bulk/ratings-shards.md` (branch `claude/ratings-shards`). Issue #497.
Typed piste lists from the resort's own site are applied as read (they are not an unclear reading), so a run there
can get easier; picture maps go through `ratings_finish.py`, which keeps the map's rating when a run reads easier.

| Mountain | Source | Result |
| --- | --- | --- |
| bormio | bormioski.eu typed piste list (name, colour) | 2 harder (Sant'Ambrogio 1, 2: red to black); Ortles red to blue as the resort lists it; 4 unnamed segments hidden |
| campiglio-dolomiti-di-brenta | campigliodolomiti.it live piste list (Feratel, colour icons), Campiglio and Pinzolo | 1 harder (Tulot: green to black); Plaza ski route to black, Campo Primi Passi green to blue, as the resort lists them; 3 unnamed segments hidden |
| civetta | skicivetta.com typed live list (name, difficulty) | 3 harder (23 Fertazza, Coldai: blue to red); 2000 and Rientro left out (red and black pieces under one name); 1 unnamed segment hidden |
| pila | Pila 2025 map (skimap 46938), numbered badges classified from the PDF and checked by eye; names from its printed list | Platta de Grevon red to black, Baby Pila green to blue; Plan de l'Eyvie and Grimod read blue (easier), kept |
| san-pellegrino-falcade | skiareasanpellegrino.it typed live list, checked against the 2026-27 map legend (skimap 47421) | 2 harder (Raccordo Ciadin, Le Coste A: blue to red); Costabella's black piece and Innamorati's red piece eased to red and blue as both the list and the map show; Col Margherita, Le Buse - Molino kept black (half-black badges); 2 unnamed segments hidden |
| zoncolan-concolan | Zoncolan 2024-27 map (skimap 34392), numbered badges and its piste list | 2 harder (9 - Tamai, 2 A Variante Zoncolan 2); 2 B Laugiane read red (easier), kept; 1 unnamed segment hidden |
| aprica | Aprica 2022 winter map (skimap 40346, SITA), letter badges and key | 2 harder (C del Palabione: blue to black, half-black badge; K: blue/red badge, red); Valscesa Est read red where the map has a ski route, kept; 1 unnamed segment hidden; map is from 2022 (newest with a key) |
| bardonecchia | Bardonecchia 2025-27 map (skimap 47732), read from the image | 9 harder (Olimpica, Guglia Rossa, Seba, Bosco, Bretella, Selletta, Bucaneve, Genzianella: blue to red); Roccette read red where the map has a ski route, kept; 1 unnamed segment hidden |
| bardonecchia-jafferau | same map | no change in ratings; Plateau left off the list (listing it hid its unnamed continuation and made it a dead end); 2 unnamed segments hidden |
| paganella-sciistica-andalo-fai-della-pag | Paganella 2026-27 map (skimap 49884), its printed piste list | no change; Gaggia read blue (easier), kept; Campo Scuola Rolly Marchi left unrated (no line of its own) |
| borovets | Borovets 2026 map (skimap 46754), names printed on the lines | no change; Cherveno zname, Fonfon (ski routes on our map) read black, Suhar read green: kept; 1 unnamed segment hidden |
| pamporovo | Pamporovo - Mechi Chal map (skimap 29648, 2016 edition), numbered badges and name legend | 3 harder (Delyovo Dere: green to red, the harder of 10 and 10a; Snezhanka: blue to black); 1 unnamed segment hidden |
| malyovitsa | Malyovitsa 2026 map (skimap 49097) | no change; Rajdavitsa 1 and 3 left unrated (map names neither) |
| nassfeld-mokrine | Intermaps data behind nassfeld.at's map (typed: number, name, difficulty) | 4 harder (Garnitzen-Alm, Lärchenboden, Millennium: blue to red; Skiroute 61 black to ski route); Eggerboden green to blue; Zweikofel-Abfahrt and Bobo-Skiweg Lärchenboden left out (harder piece under the same name); 3 unnamed segments hidden |
| alpe-cermis | Val di Fiemme - Obereggen map 2024-27 by Cormar (skimap 44153), Cermis numbered list | no change in ratings; 4 unnamed segments hidden |
| roccaraso-rivisondoli | Alto Sangro Skipass 2025 map (skimap 44891), numbered piste list with colour dots | 1 harder (Valloncello); Peter read blue (easier), kept; 25 names not on the 2025 list or ambiguous (Crete Rosse, Gravare) left unrated; 1 unnamed segment hidden |
| brentonico | Brentonico 2022-25 map (skimap 34153), numbered list with names in run colours | 3 harder (San Valentino Nord, Panoramica: blue to red); Malga Vignola, Momo, Mosee read easier than our ski routes, kept; the two Momo-Montagnola links left at their map rating (the checker pairs the names) |
| jochgrimm-passo-oclini | Val di Fiemme - Obereggen map 2024-27 (skimap 44153), Oclini numbered list | no change; Corno Nero left unrated (list has only the ski school of that name); 1 unnamed segment hidden |
