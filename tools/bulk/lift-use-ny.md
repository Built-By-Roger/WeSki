# Lifts that directions may use wrongly (hand-check NY, 2026-12-23)

A list only: no map, setting or code was changed.

**What was looked at.** The lifts of 326 maps on this machine (some only as a lift list), the OpenStreetMap tags of the
lifts whose extract is on disk (357 of 2,541 lifts), and the resort pages and PDFs already on disk. No website and no
map server was opened. Suspicious lifts were then tried in the app's own routing (`src/routing.js`): up to 9,240 routes
per map, for a green, a blue and an expert limit, never starting or ending at the tubing lift itself. The terrain file
was not loaded, so short cuts across open snow between runs were not part of the test. "Not seen" means not in these
routes; it is not proof that it cannot happen.

## Used wrongly

### 1. Tubing lifts: five maps send skiers up them

The build marks a lift named "tubing", "tube" or "sled" as `isolated` ("rule: tubing or sledding lift"), but
`src/routing.js` never reads `isolated`. The mark only silences checks. 59 mountains in `index.json` carry it.

| Map | Lift (way) | Routes using it | Example |
| --- | --- | --- | --- |
| brule | Whitewater Tube Tow (756340753) | 190 | Maple Syrup > Whitewater Tube Tow > Whitewater |
| west-mountain | Tubing Carpet (256443056) | 130 | North Face > Tubing Carpet > Race Face |
| mount-washington-alpine | Tube Carpet (66339693) | 98 | Big Easy > Tube Carpet > walk > Silhouette |
| roundtop-mountain | Snow Tubing Lift (256717306) | 46 | Fanny Hill > walk > Snow Tubing Lift > Susquehanna |
| selwyn-snow | Snowflake Tube Lift (258825570) | 21 | Easy Street > Snowflake Tube Lift > Beginner Bliss |

Marked, but not seen in a route: mt-seymour Enquist Tube Park Lift (397372366; the resort lists it under "Snowplay"),
trollhaugen Snow Tubing Lift (256898650), kayseri-erciyes YB-4 (472416960; its name says beginners and sledges, so
skiers may be allowed), canaan-valley's two unnamed carpets (1149328146, 1149328147; the resort lists two tubing lifts,
which are probably these). The other 50 or so marked mountains were not tried.

Suggested fix: directions skip lifts marked as tubing or sledding. Not simply everything `isolated`: that also holds real
ski lifts of separate areas (Gaisberg and Bichlalm at KitzSki).

### 2. Kappl: Alblittbahn (137310223) counts as two-way, but is one-way in winter

OpenStreetMap: `oneway=no` with `oneway:conditional=yes @ winter`. `tools/build_data.py` reads only `oneway=no`, so the
map says it can be ridden down. No tested route rode it down (0 of 8,910), but directions allow it. No resort page on
disk says anything about it. Of the 357 lifts whose tags are on disk, it is the only one with this.
Suggested fix: the build treats `oneway:conditional=yes @ winter` as one-way.

## Possibly wrong: to check with the resort

### 3. Chairlifts that directions ride down for easier limits

The map takes these as two-way. No page on disk confirms that skiers may ride down, and none denies it.

| Map | Chairlift (way) | Ridden down for |
| --- | --- | --- |
| mount-washington-alpine | Boomerang (66339704) | green and blue |
| latemar-dolomites | La Residenza - Passo Feudo (25626086), Gardonè - Passo Feudo (25916965) | green |
| shymbulak | Combi-1 (173568370), Combi-2 (167106523), KKD-4 (255904920) | green |
| shiga-kogen-yokoteyama | Yokoteyama 3rd Sky Lift (310082420) | green |
| voss-fjellheisar | Bavallsekspressheisen (30743028) | green, 5 routes in a first test only |
| bristol-mountain | Galaxy Express Quad (143024816) | green, 1 route |

If a resort does not allow it, someone is sent to a lift they cannot take down, with only harder runs from there.
All five chairlifts at Bristol Mountain are marked two-way, which looks like a mapping habit rather than a rule.

### 4. Drag lifts marked two-way

Nobody rides a drag lift down. No tested route did, but directions allow it: schonried-saanenmoser-zweisimmen Birrmoos
(95409407), saalbach Zillstattlift (31990057), katschberg-aineck Bärenwiesenlift (29188403), skiwelt Poldangerlift
(155865306), pitztaler-gletscher Brunnenkogellift (23511343). Suggested fix: the build never makes a drag lift two-way
unless the config says so (the flat conveyor Sonnenband at SkiWelt does).

### 5. Summer lifts on winter maps

- **Summer toboggan runs drawn as ski lifts:** tegelbergbahn Sommerrodelbahn (30159694, 262898270) and
  hundle-thalkirchdorf Sommerrodelbahn Hündle (26821856; the resort's page lists the Sommerrodelbahn as its own
  attraction). Not seen in a route, but they show as lifts. The tubing rule (`TUBING` in `tools/pipeline.py`) knows no
  German word; add "rodel".
- **shiga-kogen-yokoteyama Maeyama Summer Lift (538112900):** summer in its name, shown as a two-way chairlift. Not seen
  in a route. Whether it runs in winter is not known here.

### 6. deer-mountain-village: unnamed surface lift (1214112227)

The resort's page names one chairlift and a "Tubing Tow" as running. The map has an unnamed 327 m surface lift that 698
tested routes use. It may be the tubing tow; the page does not say where that is. The same page says the west lift was
being rebuilt, ready "by the fall of 2026".

### 7. glungezer: Schartenkogel-Express (54302055) is not running yet

The resort's opening-hours page (season 2026-27) says the new Schartenkogel-Express "ist noch nicht in Betrieb" and lists
it as closed. The map has it as a normal 1,721 m chairlift, so directions can use it. Temporary, and the page may have
changed since it was saved.

## Nothing found

- **Foot passengers only:** no page on disk names such a lift. The pages that mention walkers (Ischgl, Gurgl, Cima
  Piazzi) list lifts that carry skiers and also take walkers.
- **Night only:** no lift. Furano's night skiing in the Kitanomine zone, Sapporo Teine's Olympia zone until 20:00 and
  Bruce Mound's night session use lifts that, as far as the pages say, also run by
  day. The other way round matters more: Bruce Mound's chairlifts
  do not run in the night session, and directions do not know the hour.
