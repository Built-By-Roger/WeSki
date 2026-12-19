# Ratings for mountains whose trail maps number their runs (issue #492, from 2026-12-15)

**Live check, 2026-12-19.** 14 of 14 maps in numbered have a published ratings source matching the
resort file in `tools/official`. Earlier upload notes below are historical.

This count covers the 14 rows in the table, including jarvsobacken. For later checks of mountains in
the held list, see `ratings-R1.md` (Trysil) and `ratings-held-2.md` (Obertauern).

Method: "Numbered runs" in `docs/TRAIL_RATINGS.md`. Source first: the resort's own piste list (Intermaps data behind
its interactive map, `official_ratings.py fetch intermaps`, or its website); then names OpenStreetMap spells
differently (`map_names`, each checked by hand); numbers by position only when sure (`ways`).

| Mountain | Source | Result |
| --- | --- | --- |
| arosa-lenzerheide | Intermaps arosa_lenzerheide | live: 269 runs listed, 9 harder, none easier; 11 unnamed pieces hidden |
| aletsch-arena | Intermaps aletsch_arena | live: 3 harder; Scheene Bodu, Tunnelpiste (2 pieces) easier on exact names; 4 unnamed pieces hidden; OSM runs named only by number (31, 48, ...) stay unmatched (the list has no numbers) |
| mayrhofen-hippach | Intermaps mayrhofen (zillertal.intermaps.com) | live: 10 harder; 24 area-prefixed names matched by hand; one unnamed piece kept (keep_ways) so Hasenmuldenabfahrt stays reachable |
| bad-kleinkirchheim | Intermaps bad_kleinkirchheim | live: 34 harder (many ski routes) |
| turracher-hohe | Intermaps turracher_hoehe | live: 3 harder; 6 Übungswiesenabfahrt rechts left as mapped (number and name disagree) |
| wildkogel | Intermaps wildkogel_arena | live: 8 harder |
| hochkar | Intermaps hochkar | live: 7 harder; Carvingstrecke easier (exact name) |
| lachtal | Intermaps lachtal | live: 6 harder; Windkanal easier (exact name) |
| feldberg | Intermaps feldberg | live: 3 harder; Fahler Loch I and II left unmatched |
| riesneralm-donnersbachwald | Intermaps riesneralm | live: 1 harder |
| malbun | Intermaps malbun | live: 3 harder |
| glungezer | Intermaps glungezer | live: no change |
| sillian-hochpustertal | Intermaps sillian | live: 3 harder |
| jarvsobacken | jarvsobacken.se/pistkarta | no change; map push to live blocked by a permission check, pending |

Held:
- obertauern: OpenStreetMap names only the lift areas ("Schaidberg"); 61 of the resort's 83 lettered pieces have
  no number on the map, and position matching is not sure there (drawing off by 180 m median). Notes kept out.
- patscherkofel, rangger-kopfl: Innsbruck's regional Intermaps list (ids 142122-142142 and 142151-142160) matches
  only 2 and 3 runs; OpenStreetMap uses other names. Not applied.
- adelboden-lenk: the resort's opening-hours page lists numbered pistes without colours; infosnow has no piste data.
- trysil: SkiStar publishes the map as an image only, no list; OSM runs are bare numbers.
- hafjell, kvitfjell (Alpinco piste pages gone), yllas-akaslompolo (map app only), zauchensee-flachauwinkl (no
  Intermaps map found): no published list.
- fanningberg, vassfjellet-skisenter, mont-orignal, unterberg, salla, valdres-alpinsenter, prali,
  gerlosstein-hainzenberg, makov-kasarne, cerkno, svanstein, tyin-filefjell, trafoi, juwel-alpbachtal-wildschonau,
  niederau-wildschonau, buchensteinwand-pillersee: no published list found (Intermaps probed); their maps number
  runs without a name list (see ratings-R1.md), so nothing can be matched with certainty.
