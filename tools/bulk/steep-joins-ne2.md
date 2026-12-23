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

The first 20 maps are live since 2026-12-23; the last six wait on the preview. In the json, "ways" holds the OpenStreetMap numbers at each end.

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
