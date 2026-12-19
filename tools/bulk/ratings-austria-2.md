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
| schlick-2000 | skimap map 30626 (printed run list with colours) | ready: no change (40 runs listed, all matched); 2 unnamed pieces hidden |
| niederalpl | skimap map 47776 (printed run list) | ready: no change |
| weinebene | Intermaps weinebene (pistes named after lifts, matched to Schneeloch, Weinofen, Göslerlift, Babylift) | ready: Schneeloch I, II harder (red to black); Göslerlift I read easier, kept |
| st-johann-in-tirol | skimap map 43957, numbered badges read by colour | ready: no change; only numbers that appear once were used (13 runs) |
| schetteregg | skimap map 46865 (colour lines, numbered badges) | ready: no change |
| kasberg-grunau-almtal | Intermaps kasberg_gruenau | (see above) |

## Held

| Mountain | Reason |
| --- | --- |
| ankogel-mallnitz, hochkossen-unterberghorn, monichkirchen-mariensee, hagenberg, postalm, weisee-gletscherwelt, brunnalm-st-jakob | runs on our map are unnamed (0 to 2 named): nothing to match |
| kreischberg, pitztaler-gletscher, juwel-reith-im-alpbachtal, sonntag-stein, biberwier-marienberg, zoblen-schattwald, groeck-speiereck | nearly all runs on our map are unnamed (3 to 9 named of 17 to 72); Intermaps lists "Piste N" or numbers only |
| raurisertal, filzmoos-neuberg, radstadt-altenmarkt, brandnertal-brand-burserberg, fageralm | resort list names (lift-based or numbered descriptions) do not match our map's names (3 to 9 matched); would count as checked without checking most runs |
| heuberg-arena-walmendingerhorn, graukogel, fendels | no resort map found (skimap.org has none, Intermaps data empty) |
