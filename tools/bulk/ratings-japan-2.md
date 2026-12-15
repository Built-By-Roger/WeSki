# Ratings shard Japan-2 (2026-12-15)

Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`. Issue #501, branch `claude/ratings-japan-2`.

Method notes:
- Japanese PDF maps need the `poppler-data` package (`apt-get install -y poppler-data`), or pdftoppm leaves every
  Japanese label blank. `build_zones.py` needs shapely (`pip install shapely`).
- Fixed in `tools/official_ratings.py`: run names were compared by Latin letters only, so every Japanese name
  became empty and matched every other one (all runs took the hardest rating on the list). Kana, kanji, Hangul,
  Greek and Cyrillic now count; full-width letters are folded. Checked against every existing list: only Togakushi
  changed.
- Legend tiers: 初心者/初級 green, 初中級 blue, 中級 red, 中上級/上級/超上級 black.
- Mountains whose built map has no named runs cannot be matched by name (the official list goes by name or number).

| Mountain | Map | Result |
| --- | --- | --- |
| togakushi | skimap 32324 (2022-26) | live: 18 runs checked, no change; 中社中央バーン (base area, no colour) left unrated |
| zao-onsen | skimap 41344 (2025-26) | live: 4 harder, green to red (大森ジャイアント, ザンゲ坂・樹氷原, 黒姫スーパージャイアント, ハーネンカムC: upper parts red); 高鳥コース read green, kept red; チューブスライダー (sled run), 竜山ゲレンデ (two colours) unrated; one unnamed piece kept with the new `keep_ways` (hiding it cut lifts off) |
| meiho | skimap 41102 (2025) | live: 12 runs checked (α green, β red, γ black), no change |
| gransnow-okuibuki | skimap 46713 (2026, English edition; the Japanese 49611 is a base-area inset) | live: 2 harder (スカイビュー green to red, 天狗岩 red to black: upper part black); Heavenly46° left unrated (map black, OpenStreetMap expert, kept expert) |
| grandeco-snow | skimap 22394 (2021-22 brochure, printed course list with levels; the 2026 map renamed runs in English with no legend, the 2024 map is a bare painting) | live: 7 runs harder (メリッサ, ミントA, ラベンダーA, センター33 black; ミントB, ミントC, バジル, センター red); アカデコC, モーグルC, 迂回路C not on the list, unrated and still shown. The list is five seasons old: recheck when a newer map with levels appears |
| takasu-snow-park | skimap 46658, 41105 | not yet: both are area guide maps with every run in one colour; try older maps |
