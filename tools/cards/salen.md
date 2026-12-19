# Sälen (salen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**175 runs (92 named, 98.1 km), 100 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 79 of 176 run pieces  
  not reachable: ['Albacken', 'Barnbacken', 'Barnens fjäll', 'Barnområde', 'Blixten', 'Branten', 'Familjebacken', 'Femåbacken', 'Fjällfen', 'Flatfjällsbacken', 'Granbacken', 'Gusjöbacken', 'Göstabacken', 'Hanget', 'Kalvåsbacken', 'Killybacken', 'Kometen', 'Kröken (Funslope)', 'Källbacken', 'Ljungbacken', 'Lätta nedfarten', 'Lätta nedfarten (Funslope)', 'Långbacken 1', 'Långbacken 2', 'Långbacken 3', 'Långbacken 4', 'Myrbacken', 'Myrstigen', 'Näsbacken', 'Puckeln', 'Pulsen', 'Ravinbacke 1', 'Ravinbacke 2', 'Sixte
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 49 m; None bottom ski 85 m; Skidväg top ski 39 m; Funride top ski 96 m; Trollskogen ski 2 m; Lärkan (bottom) ski 123 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1498304076, 442 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: stub: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Barnliften, Barnliften Östra, Bredas lift, East Express, Förbindelseliften, Glidarn, Grytan, Kalvenliften, Kotten, Kvarten 1, Kvarten 2, Kvilliften, Lavenliften, Lines Lift, Långliftarna, Magic carpet, Norrliften 1, Norrliften 2, Parliften 1, Parliften 2, Pulsen Express, Ravinliften, Skidskoleliften, Solliften, Stockenliften, Tandådalen Express, Teknikliften 1, Teknikliften 2, Toppliften, Topplänken, Transportliften Östra, Trolliften, Tunnelliften, Vinkelliften, Väggenbanan, West Express, Östliften 1, Östliften 2
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (salen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs salen
