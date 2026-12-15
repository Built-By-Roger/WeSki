# Ratings Austria-2 (2026-12-15)

Method: where the resort's own interactive piste map (winter.intermaps.com) has typed data, `tools/bulk/intermaps_ratings.py`
writes the official list (easy = blue, medium = red, difficult = black, ski route = route; two colours on one slope:
harder taken; runs the list gives easier than our map stay at the map's rating; maps that cover several resorts drop
names listed twice with different ratings). Then `apply_official.py`, tests/resorts + connections + cards.
Maps are NOT pushed to R2 by this session (the controller uploads).

| Mountain | Source | Result |
| --- | --- | --- |
| katschberg-aineck | Intermaps katschberg | ready: 1 harder (22 Schwaigabfahrt blue to red) |
| planai-hochwurzen | Intermaps schladming_dachstein | ready: 1 harder (Rittiserhang); WM Shuttle lift hidden (OpenStreetMap: private); 3 unnamed pieces hidden |
| hauser-kaibling | Intermaps schladming_dachstein | ready: 1 harder (FIS-Talabfahrt red to black: the list gives it red and black, harder taken); 2 unnamed pieces hidden |
| reiteralm | Intermaps schladming_dachstein | ready: 2 harder (Gleiming Talabfahrt, Skiweg Finale Grande) |
| skiregion-dachstein-west | Intermaps dachstein_west | ready: 5 now ski routes (Schwarzreiter, Buckelpiste Rodeo, Freier Fall, Skiroute Edtalm, Wilde Hilde) |
| diedamskopf | Intermaps diedamskopf | ready: 5 harder (Krüzle, Sunnagehr, Waldabfahrt and Unterdiedams Talabfahrt now ski routes); Trainingspiste read easier, kept |
| sonnenkopf | Intermaps sonnenkopf | ready: 4 Skirouten (Riedkopf, Schäferhütte, Glattingrat, Klösterle Dorfmitte) now ski routes; 2 unnamed pieces hidden |
| snow-space-salzburg | Intermaps salzburger_sportwelt | ready: Buchauabfahrt, Sonntagskogel harder, Skiroute Hachau now ski route, Skiweg "Rote 8er" harder; "Rote 8er" Talabfahrt, Familienabfahrt, Hahnbaum read easier, kept; 5 unnamed pieces hidden |
| kasberg-grunau-almtal | Intermaps kasberg_gruenau | ready: Eisgrubenabfahrt, Madlries-Abfahrt harder; 1 unnamed piece hidden |
