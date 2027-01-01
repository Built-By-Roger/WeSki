# Steep joins on the way to a lift (2026-12-23)

The second part of `steep-joins.md` (branch `claude/hand-check-aerial`): the 31 mountains with at least one steep made-up join on the
way to a lift, 50 joins. Coordinates of everything changed: `steep-joins-ne2.json` (longitude, latitude).

- **Sources:** no resort map of these mountains was on disk. Judged from the terrain and our own drawn runs only. Read twice, the
  second time blind from the pictures: the second reader agreed on every join taken out.
- **Taken out (33 joins on 24 maps; 30 of them from the list):** a drawn run already goes round. Directions compared with live at all four levels, up to 40 starts and
  55 ends round each join: no way is lost.
- **Own level (9 joins on 5 maps, three of them also with a join taken out):** the only way, and it falls over steep ground. Directions
  now warn there. Nothing is drawn: the join points to a run entry with one point only (aerial's form, live at Bridger Bowl), which
  carries the level. Expert from 60 % over 30 m (Eagle's Nest at Alta falls less, but crosses ground over 42°). At a lift the first
  10 m stay a plain join, so the ride up to the station is not told as hard.
- **The lift tops with a level:** at Fendels, Kittelfjäll and Branäs the last 20 m of the drag lift would climb 70 to 82 %, about twice as
  steep as the rest, and the drawn run meets the lift's line 40 to 80 m further down on level ground. The lift is probably drawn too
  far up, but nothing proves it, so the warning stays until an aerial photo or the resort's map settles it. Preimis at Wildkogel is
  steep all along its top 100 m. A gentler line from the top exists nowhere, only zigzags on the same slope.
- **Raggal** has no level: the join that stays is 59 m long and nowhere steeper than 41 %.
- **Fendels, Kittelfjäll and Branäs:** the way round the join taken out there is not a drawn run but the shorter join that carries its
  own level.
- **Runs cut off** (`tools/check_lost_runs.mjs`): none on the six maps above; ne1 checked the other 20.
- **Three more joins, not on the list,** were taken out with the worst ones, so that directions do not move to them (Folgaria, Les 7 Laux,
  Sundance). At Alpe d'Huez a walk of 12 m to the head of the run replaces the join.
- **Stevens Pass:** Big Chief Bowl is now reached by Big Chief cliffs (double black) only, on the same ground, so a black skier is warned.
- **Les 7 Laux:** the join to Coulemelle was also told uphill, 46 m of climb to the top of Grand Cerf with no lift.

Left as they are (11 of the 50): Areal Kyčerka (3), Center Lavarone, Hochficht and Zinkenlifte (2) run level or gently along a bank; Alta's Road to
Provo → Shireen is level; Alta's Baldy Chutes → East Baldy is row 460 of the rebuild queue; Taos' High Five join was told in none of
the ways compared. Open: Taos, the way from Powderhorn Gully to Lower Inferno (254 m over ground up to 43°). It is the only way on from
there; a way of about 260 m with no more than 40 % exists on the ground, so the line is wrong, not the way.

The first 20 maps are live since 2026-12-23; the last six were handed over for live the same day. In the json, "ways" holds the OpenStreetMap numbers at each end.

| map | copy (live before it) | taken out | own level |
| --- | --- | --- | --- |
| `4-vallees-verbier-la-tzoumaz-nendaz-veys` | fb57d928b043 (60c8dcf4c788) | top of Attelas → Attelas, 63 m; top of Attelas → Attelas, 63 m | none |
| `alpe-d-huez-grand-domaine` | 7aa96767c99e (44aac55bef8e) | top of Chalvet → Combe Charbonnière, 93 m | none |
| `anzere` | 36d770e88318 (9390faa61f3a) | top of Les Grillesses - Le Bâté "Malo Express" → Le Luché, 83 m | none |
| `artesina` | b1e8b4e488dc (9c73b6cea3f3) | A23 Rastello → foot of Magic carpet, 119 m | none |
| `beijing-huaibei-international` | cca101b6b295 (f0d718ad6a31) | top of Quad Chair Lift → 9, 107 m | none |
| `bromont-montagne-d-experience` | 050b3c83bb4f (788ddddbbcbd) | top of 7 (Versant du Midi) → Orlando, 69 m | none |
| `campiglio-dolomiti-di-brenta` | 08522896f622 (b9c1a29b50d3) | top of Grual - Zapel, top of Malga Cioca - Zapel → Clump, Mandrel, 100 m | none |
| `corvatsch-furtschellas` | 2b75dd0f1e67 (eb23fd5f798c) | top of Murtèl-Corvatsch → Standard, Roseg, 101 m | none |
| `diedamskopf` | 15fe76bd68fe (506257a0c18d) | top of Diedamskopfbahn II → Oberdiedams, Trainingspiste, 108 m | none |
| `folgaria-sciistica-folgaria` | 73e079fdf621 (aa5aa95126f5) | top of Coston - Monte Coston → Variante Tre Sassi, Tre Sassi, 98 m; top of Tre Sassi - Monte Coston → Variante Tre Sassi, Tre Sassi, 80 m; top of Tre Sassi - Monte Coston → Variante Tre Sassi, 60 m | none |
| `hunter-mountain` | 90bac20d9fde (d0a2b0608497) | top of F Lift → Minya Konka, 48386088, 104 m; top of F Lift → 48386088, 67 m | none |
| `la-plagne` | 32c245322845 (c88f3af9f75c) | top of Crêtes → Grande Pente, 109 m | none |
| `le-grand-massif` | 7409e2003d67 (33b8948bbdcb) | Connexion → Marmottes, 81 m | none |
| `les-7-laux` | e1be25aa2ced (b030a50326cf) | top of Gypaète → Pouta, 80 m; top of Grand Cerf → Coulemelle, 100 m; top of Gypaète → Vallons du Pra 2ème entrée, 43 m | none |
| `les-arcs` | 093854f0d773 (1074279d4e37) | top of Carreley → Arpette, 84 m; top of Arpette → Clair Blanc, 89 m | none |
| `serfaus-fiss-ladis` | e22fe7d7c849 (374bcf6f6154) | top of Lawensbahn → Arzköpflabfahrt, 109 m | none |
| `silvretta-arena-ischgl-samnaun` | 6c622a80ba03 (6d8d21120079) | top of Zeblasbahn → 80c, 83 m | none |
| `solitude` | eab6fd63762c (5b163c10d7da) | top of Apex Express → TBD, Blue Spruce, 107 m | none |
| `stevens-pass` | f9d436bc92d0 (226f8a77b2a1) | top of Double Diamond → Big Chief Bowl, 68 m; top of Southern Cross → Big Chief Bowl, 75 m | none |
| `sundance` | 96607ad099a8 (3bb8debbc566) | DiamondBack → foot of Stairway Lift, 93 m; DiamondBack → foot of Stairway Lift, 63 m | none |
| `fendels` | 26db0d406474 (bd3b6ae16450) | top of Zinggelift → 254380013, 103 m | top of Zinggelift → 254379470, 41 m: hardest (expert) |
| `kittelfjall` | 9a47c20f32d4 (f8b68af4554a) | top of Hotelliften → Transport, Efter dig, 96 m | top of Hotelliften → Transport, 79 m: hardest (expert); top of Hotelliften → Transport, 78 m: hardest (expert) |
| `wildkogel` | 45b98e2ac7e5 (eba7443c423c) | none | top of Preimis → 139014984, 139014985, 81 m: hardest (expert) |
| `branas` | 98063c88ff69 (038a203d4a1d) | top of Amundsliften → Stora Amundsbacken, Mattesstigen, 56 m | top of Amundsliften → Mattesstigen, 35 m: hardest (expert) |
| `raggal` | fbe3beab18f0 (cb8f9bf103c1) | top of Pfiffareute → 132192463, 48 m | none |
| `alta-snowbird` | 936da6ad0dd6 (722d5afceafc) | none | Eagle's Nest → North Rustler, 128 m: hardest (expert); Catherine's Area Traverse → Spiney Chutes Area, 60 m: hardest (expert); Devil's Castle → Cecret Chutes, 128 m: hardest (expert); Eddie's High Nowhere → Gunsight, 55 m: hardest (expert) |

## Second round: joins over 30° that a beginner is told without a warning (2026-12-23)

All live maps were scanned for joins with 60 m or more over ground steeper than 30°: 274 joins on 94 maps. Directions were then asked at
the green and blue level (in Europe also red, because the easiest level there covers both): 64 can be told, but 43 of them only when the
destination itself is the start of a harder run. The other 21, on 21 maps, were looked at one by one, and read again blind from pictures of
the terrain and our own runs. No resort map was on disk for them, and none was downloaded.

- **Copies made here: 11** (table below). Seven joins or groups out, because another way from the same place stays; four with their own
  level, because they are the only way. Of these, Zermatt, Le Grand Massif, Tarvisio, Shiga Kogen and Pra Loup were told to red skiers only.
- **Already made by the aerial session**, so nothing here: Peyragudes, Mountain High, Mission Ridge, Wildcat, Zao Onsen, Sölden. Wildkogel was in
  the first round.
- **Left as they are:** Hochficht, Kranjska Gora and Madarao. The line runs level or nearly level along the slope.
- **Oberwilhams:** taking the join out would leave two runs with no way in, so it warns instead.
- **Shiga Kogen (Yokoteyama):** the join was told as skiing 43 m uphill to the foot of the 3rd Sky Lift. The drawn runs go the other way.
- **Aspen:** three joins straight down from the top of Nell Bell are out; six shorter ones, down 9 to 35 m, stay.
- **Tarvisio:** a walk of 61 m along the drawn path takes the place of the join.
- **Longer ways now:** Zermatt up to 60 minutes for a green skier, Shiga Kogen up to 18, Aspen up to 6.
- **Open:** Pra Loup's Fouines, Crystal's Berry Patch Right and Zermatt's White Hare are drawn with no run leading to their start. A line from
  above is probably missing in the map data.
- **Checked:** only the named joins differ from live; no way lost at four levels (up to 40 starts and 55 ends round each join); no run cut
  off (`tools/check_lost_runs.mjs`); resort, list and connection tests pass.

Le Grand Massif is in the json twice, once for each round: both entries count.

| map | copy (live before it) | taken out | own level |
| --- | --- | --- | --- |
| `aspen-mountain` | abdb16a0b83f (0c058d866177) | top of Nell Bell → Face of Bell Cut-off, 82 m; top of Nell Bell → Face of Bell Cut-off, Hanging Tree, 100 m; top of Nell Bell → Face of Bell, 108 m | none |
| `civetta` | 4f6442e88bb5 (0458e6c5e481) | top of Pian del Crep → Campo Scuola Campetto, 921667480, 105 m | none |
| `courmayeur` | 75024cda9263 (9478fa32f60c) | Diagonale Peindent → foot of Bertolini, 103 m | none |
| `crystal-mountain` | 86b03c9e6a0a (fe52a485996c) | none | Kelly's Gap Road → Berry Patch Right, 64 m: black |
| `feldberg` | 163c1190ebe2 (b71eca8c092d) | 874634465 → 382559179, 382559182, 92 m | none |
| `le-grand-massif` | 0a604cb965d5 (7409e2003d67) | top of Bissac → Azurite, 102 m | none |
| `liftanlagen-oberwilhams` | 3883ce002c7b (98b28388a0f1) | none | top of Surface lift → 899645120, 103 m: hardest (expert) |
| `shiga-kogen-yokoteyama` | 1ec0e5ca466f (98569e096338) | 164014306, 456260155 → foot of Yokoteyama 3rd Sky Lift, 104 m | none |
| `tarvisio-tarvis` | 13ad641c0b40 (2bd668f07c26) | 940526658 → 117577831, 329017465, 144 m | none |
| `pra-loup-1600` | 4759e5597538 (f10b79e5c2cc) | none | Agneaux → Fouines, Fouines - Bas, 383 m: black |
| `zermatt` | 098ec5d15656 (b8b233786695) | none | Hohtälli → White Hare, 181 m: black |
