# Skiresort Černá Hora-Pec (skiresort-cerna-hora-pec)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**97 runs (40 named, 38.1 km), 63 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 39 of 98 run pieces  
  not reachable: ['13a', '5c', 'Anděl', 'Ford Černohorská', 'Freeride', 'Hofmanky', 'Idyla', 'Pod kabinou', 'Pomezky 1', 'Protěž', 'Přejezdová', 'SKiMU Park Provázek', 'Sagasserovy boudy', 'Sjezdovka Chata Hajenka', 'Spojka', 'Sport 1', 'Sport 2', 'Sport 3', 'Trautenberk', 'U Kostela 1000', 'U Kostela 300', 'U Kostela 400', 'Zalomená', 'unnamed#42', 'unnamed#62', 'unnamed#65', 'unnamed#69', 'unnamed#70', 'unnamed#71', 'unnamed#72', 'unnamed#73', 'unnamed#74', 'unnamed#77', 'unnamed#78', 'unnamed#79', 'unnamed#80
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Vlek chata Hajenka (nefunkcni) (base): not reachable: no way back; Vlek chata Hajenka (nefunkcni) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 7 joins made automatically (look at the longest ones on the map)  
  Ford Černohorská top ski 60 m; Ford Černohorská bottom ski 59 m; Idyla bottom ski 75 m; Horizont (bottom) ski 140 m; Sport Formánek 1 (bottom) ski 125 m; Sport Formánek 3 (bottom) ski 134 m; Magic carpet (bottom) ski 144 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (954695878, 190 m): OpenStreetMap: private
- info: audit: stub: 1
- info: the resort's outline relation/17566471 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Anděl, Black Mountain Express, Bönischovy Boudy, Duncan, Family Express, Formánek 2 - pojízdný pás, Hofer, Hofmanky Express, Idyla, Kladenka, Kolbenka, Kolínská bouda, Koštálka 1, Koštálka 2, Lanová dráha Portášky, Lesní hřeben, Lučiny, Magic carpet, Protěž, Rennerovka, SKiMU Park Provázek, Sagasserovy boudy, Saxner, Severka, Sport 1, Sport 2, Sport Formánek 1, Sport Formánek 3, Surface lift, Trautenberk, U Kostela 1000, U Kostela 400, U Lesa 1, U Lesa 2, Vebrovy boudy, Veronika, Vlek Modřín, Vlek chata Hajenka, chata Dakota
- pass: 0 shown runs rated by guess
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiresort-cerna-hora-pec
