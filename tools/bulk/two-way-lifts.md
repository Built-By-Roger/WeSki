# Gondolas and cable cars that also carry people down (#801)

Scan of all 1,349 live maps on 2026-12-24: 1,179 gondolas and cable cars, 696 of them only go up in our directions, 318
of those have a village at the bottom (20 or more houses within 300 m). Staying within the level, a green skier has no way from top to
bottom at 169 of the 318, a blue skier at 39, and nobody at 8.

A lift becomes two-way (`two_way_lifts`, with `two_way_lifts_note`: page and date) only when the resort's or lift
operator's own page says people ride down in winter. One page is enough.

## Settled: 21 of the 39, plus upper sections (copies of 2026-12-24)

The lifts and their pages are in the configs of: adelboden-tschentenalp, aletsch-arena,
belvedere-col-rodella-passo-pordoi, brixen-plose, courmayeur (Skyway), goldeck, hakuba-iwatake, hochoetz-kuhtai,
hochzillertal-hochfugen, kristberg-silbertal, kronplatz (Ried), mayrhofen-hippach, murren-schilthorn, rangger-kopfl,
saas-fee, wispile-gstaad, yuzawa-kogen, zillertal-arena (Rosenalmbahn). Palisades Tahoe (Aerial Tram, Funitel) came with its full
check, copy 06878038b9bd, and Mammoth (Panorama Gondola, both sections) with its own, copy 8175c7eea2c9, and Copper (American Eagle), copy c61335075944; their trips are below.

## Still one way: no page found that says it

| Mountain | Lift | What we know |
| --- | --- | --- |
| 4 Vallées | unnamed cable car by Champsec 1357862813 | not the resort's; Le Châble - Verbier and both Médran gondolas already run both ways on the live map |
| Aletsch Arena | Fiescheralp - Eggishorn 23384640 | the timetable pages read name only the valley lifts |
| Disentis | Disentis-Caischavedra 27771237, Salins - Cuolm da Vi 639767947 | the operator's pages read do not say it |
| Rotenflue | Rotenfluebahn 286067653 | hours and ticket pages do not say it |
| Kopaonik | Brzeće - Mali karaman 828223514 | not looked up yet |
| Grindelwald | Firstbahn 25076686 | the pages read do not say it |
| Grindelwald | Pfingsteggbahn 25076711 | timetable from May to October only; perhaps not running in winter at all |
| Jackson Hole | Aerial Tram 15778675 | with the full check |
| Kasprowy Wierch | cable car, lower section 32130859 | the operator's site refuses us |
| Leukerbad | Leukerbad - Rinderhütte 23105983 | the resort's site refuses us |
| Paganella | Baby Express 1252971902 | site not reachable from here |
| Stowe | Gondola Skyride 19699989 | the tourist office sells sightseeing rides, but gives summer and autumn hours only; the resort's site refuses us |
| Planai | Planai West II 326893907 | the ticket page names only the main gondola and Hochwurzen |
| Ponte di Legno | gondola, lower section 52302203 | site not reachable from here |
| Sulden | cable car, lower section 10695802 | the page came back empty |
| Tarvisio | Monte Lussari 196797673 | only summer prices found; site not reachable from here |
| Vercorin | Chalais - Vercorin 48517321 | the resort's site refuses us |
| Zillertal Arena | Karspitzbahn I 1495249505 | "No transport of pedestrians": stays one way |

## Trips that become more than 5 minutes longer (accepted, 2026-12-24)

The rule that skiers able to ski down stay on snow is issue #803 (Mayrhofen: 650 black and expert trips).

Every one of them has less ground above the skier's level than before: that is worth the minutes. Trips from lift top to
lift bottom, today's router and v1.3.0.

| Mountain | Level | To the lift | Trips | Minutes longer | Less ground above the level | Longest one, from |
| --- | --- | --- | --- | --- | --- | --- |
| brixen-plose-plose-di-bressanone-brixen | blue | Randötsch | 2 | 5 to 5 | 3748 to 3748 m | Plosebahn II |
| brixen-plose-plose-di-bressanone-brixen | green | Randötsch | 1 | 5 to 5 | 3748 to 3748 m | Palmschoß - Plancios |
| hakuba-iwatake | blue | Chuou Kousoku | 5 | 5.4 to 5.4 | 284 to 284 m | View 2 |
| hakuba-iwatake | blue | Kamo 1 | 5 | 5.7 to 5.7 | 284 to 284 m | View 2 |
| hakuba-iwatake | blue | Rai Pair | 5 | 5.4 to 5.4 | 284 to 284 m | View 2 |
| hakuba-iwatake | green | Chuou Kousoku | 1 | 15.6 to 15.6 | 1572 to 1572 m | Chuou Kousoku |
| hakuba-iwatake | green | Kamo 1 | 1 | 16.8 to 16.8 | 1572 to 1572 m | Chuou Kousoku |
| hakuba-iwatake | green | Noah | 1 | 11.7 to 11.7 | 1572 to 1572 m | Chuou Kousoku |
| hakuba-iwatake | green | Rai Pair | 1 | 15.6 to 15.6 | 1572 to 1572 m | Chuou Kousoku |
| hochzillertal-hochfugen | blue | Hochzillertal II | 1 | 5.4 to 5.4 | 2052 to 2052 m | Hochzillertal III |
| hochzillertal-hochfugen | blue (v1.3.0 only) | Hochzillertal II | 5 | 5.1 to 5.1 | 2144 to 2144 m | Telecorde III |
| hochzillertal-hochfugen | green | Hochzillertal II | 1 | 5.4 to 5.4 | 2052 to 2052 m | Hochzillertal III |
| hochzillertal-hochfugen | green (v1.3.0 only) | Hochzillertal II | 5 | 5.1 to 5.1 | 2144 to 2144 m | Telecorde III |
| kronplatz-plan-de-corones-kronplatz-plan | green (v1.3.0 only) | Ried | 5 | 5 to 14.2 | 5621 to 5621 m | Alpen Connecting |
| murren-schilthorn | blue | Allmendhubel | 7 | 5.6 to 28.8 | 1014 to 2522 m | Kandahar |
| murren-schilthorn | blue | Allmendhubelbahn | 2 | 14.6 to 14.6 | 1014 to 1014 m | Muttleren |
| murren-schilthorn | blue | Bergbahn Grütschalp - Mürren (BLM) | 2 | 12.8 to 12.8 | 1014 to 1014 m | Muttleren |
| murren-schilthorn | blue | Gimmeln | 2 | 13 to 13.1 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Gimmelwald – Mürren | 2 | 9.1 to 9.2 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Kandahar | 1 | 5.2 to 5.2 | 1508 to 1508 m | Birg - Schilthorn |
| murren-schilthorn | blue | Magic carpet | 4 | 16.1 to 17.3 | 1014 to 1014 m | Muttleren |
| murren-schilthorn | blue | Maulerhubel | 5 | 5.6 to 28.8 | 1014 to 2522 m | Kandahar |
| murren-schilthorn | blue | Muttleren | 1 | 5.2 to 5.2 | 1508 to 1508 m | Birg - Schilthorn |
| murren-schilthorn | blue | Mürren - Birg | 2 | 8.9 to 9 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Mürrenbahn | 5 | 5.6 to 28.8 | 1014 to 2522 m | Kandahar |
| murren-schilthorn | blue | Riggli | 1 | 5.2 to 5.2 | 1508 to 1508 m | Birg - Schilthorn |
| murren-schilthorn | blue | Schiltgrat | 2 | 13 to 13.1 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Stechelberg - Mürren | 2 | 9.1 to 9.2 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Stechelberg – Gimmelwald | 2 | 9.1 to 9.2 | 1014 to 1014 m | Kandahar |
| murren-schilthorn | blue | Winteregg | 5 | 5.6 to 28.8 | 1014 to 2522 m | Kandahar |
| murren-schilthorn | green | Allmendhubel | 6 | 5.8 to 27.7 | 1853 to 3380 m | Muttleren |
| murren-schilthorn | green | Allmendhubelbahn | 2 | 13.5 to 13.6 | 1853 to 1853 m | Kandahar |
| murren-schilthorn | green | Bergbahn Grütschalp - Mürren (BLM) | 2 | 7.9 to 7.9 | 1853 to 1853 m | Muttleren |
| murren-schilthorn | green | Gimmeln | 2 | 13.2 to 13.2 | 1908 to 1908 m | Muttleren |
| murren-schilthorn | green | Gimmelwald – Mürren | 2 | 8.1 to 8.1 | 1853 to 1853 m | Muttleren |
| murren-schilthorn | green | Kandahar | 1 | 5.2 to 5.2 | 1527 to 1527 m | Birg - Schilthorn |
| murren-schilthorn | green | Magic carpet | 4 | 13.5 to 13.6 | 1853 to 1853 m | Kandahar |
| murren-schilthorn | green | Maulerhubel | 4 | 5.8 to 27.7 | 1853 to 3380 m | Muttleren |
| murren-schilthorn | green | Muttleren | 1 | 5.2 to 5.2 | 1527 to 1527 m | Birg - Schilthorn |
| murren-schilthorn | green | Mürren - Birg | 2 | 7.9 to 7.9 | 1853 to 1853 m | Muttleren |
| murren-schilthorn | green | Mürrenbahn | 4 | 5.8 to 27.7 | 1853 to 3380 m | Muttleren |
| murren-schilthorn | green | Riggli | 1 | 5.2 to 5.2 | 1527 to 1527 m | Birg - Schilthorn |
| murren-schilthorn | green | Schiltgrat | 2 | 13.2 to 13.2 | 1908 to 1908 m | Muttleren |
| murren-schilthorn | green | Stechelberg - Mürren | 2 | 8.1 to 8.1 | 1853 to 1853 m | Muttleren |
| murren-schilthorn | green | Stechelberg – Gimmelwald | 2 | 8.1 to 8.1 | 1853 to 1853 m | Muttleren |
| murren-schilthorn | green | Winteregg | 4 | 5.8 to 27.7 | 1853 to 3380 m | Muttleren |
| saas-fee | black | Bifig/Kalbermatten 1 | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Bifig/Kalbermatten 2 | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Felskinn | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Hannig | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Leeboden | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Längfluh | 1 | 7.3 to 7.3 | 215 to 215 m | Plattjen |
| saas-fee | black | Längfluh Sessel | 1 | 7.3 to 7.3 | 215 to 215 m | Plattjen |
| saas-fee | black | Magic carpet | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Metro Alpin | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Mittelallalin 2 | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Mittelallalin 3 | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Mittelallalin 4 | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Mittelallalin 5 | 1 | 8.1 to 8.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Panoramalift | 1 | 7.3 to 7.3 | 215 to 215 m | Plattjen |
| saas-fee | black | Spielbodenbahn | 1 | 7.3 to 7.3 | 215 to 215 m | Plattjen |
| saas-fee | black | Stafelwald 1 | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |
| saas-fee | black | Stafelwald 2 | 1 | 5.1 to 5.1 | 215 to 215 m | Plattjen |

## For green skiers only (the round of 130)

Confirmed by the same pages but left one way for now, because some trips for a green skier become more than 5 minutes
longer: Ochsengartenbahn 30816450 (Hochoetz), Wimbachexpress 660926940 (Hochzillertal), Felskinn 30724108 and
Spielbodenbahn 438186992 (Saas-Fee).

## Palisades Tahoe: Aerial Tram and Funitel (copy 06878038b9bd, base 6de6609efb9c)

All 7,310 trips between lift ends at each level, the two lifts alone, today's router and v1.3.0:

- Blue, black and expert: no trip gets longer or has more ground above the level. Skiers who can ski down are sent into the tram on
  12 (blue) and 13 (black, expert) trips, all of them to the tram's own bottom station, 0.7 to 3 minutes sooner than on snow.
- Green: 25 trips more than 5 minutes longer. 24 of them take 5.0 to 5.5 minutes more and have 1,489 to 1,670 m less ground above the
  level: 19 start at the top of Wa She Shu and 5 at the foot of the Broken Arrow lift. The other, from the top of Headwall Express to the
  top of Wa She Shu, takes 45 minutes instead of 4: it leaves out 623 m of black runs (Bullet, Headwall Face) for 1,029 m of blue, so its
  metres above the level grow while its hardest run falls from black to blue. It is the only trip with more metres above the level.

The other changes in that copy make one green trip longer in metres above the level: foot of Olympic Lady to the top of Alpine Bowl, 808 m
before and 1,648 m now. Black falls from 669 to 450 m, blue grows from 103 to 954 m, and joins over harder ground from 36 to 244 m. Accepted
for the same reason. For blue skiers the trip is the same as before (477 m of black).

## Mammoth: Panorama Gondola, both sections (copy 8175c7eea2c9, base 2c1619b3b7e2)

All 3,080 trips between lift ends at each level, the gondola alone:

- Green: skiers ride down on 253 trips, always to leave out harder ground. 181 trips take more than 5 minutes longer, 5.5 to 33 minutes,
  and all but two of them have 302 to 2,128 m less ground above the level. The two go from the top of Face Lift Express to High Five
  Express: 60 minutes instead of 4, without the 614 m of black runs (Christmas Bowl, China Bowl) but with about 1,140 m of blue
  instead of 305 m (1,410 instead of 1,024 m above the level in all, joins included), so the metres grow while the hardest run falls from black to blue.
- Blue: 47 trips more than 5 minutes longer, 8.3 to 13.7 minutes, all from the summit and all with 739 to 779 m less black (Cornice Bowl).
  On 83 of the 138 trips with a ride down the skier could have skied inside the level; the ride is the faster way there.
- Black and expert: no trip more than 5 minutes longer. 52 and 19 trips ride down though a run is inside the level, because it is faster.
  One black trip, summit to the top of Chair 20, is 8 minutes shorter and ends on 127 m of South Park (a guess, one level harder), as on
  the live map before.

## Copper Mountain: American Eagle (copy c61335075944, base 6cd7f3c30bf3)

All 2,070 trips between lift ends at each level: none longer by more than a minute, none with more ground above the level. Green: 20 trips
ride down, on 10 of them a run is inside the level but the ride is faster. Blue, black and expert: nobody is sent down in the lift. v1.3.0
gives the same. The copy also gives the carpet Stinger the resort's name "Stinger/Tubing Hill", so that directions no longer ride it (rule of #662,
not in v1.3.0): only trips that start or end at that carpet change.
