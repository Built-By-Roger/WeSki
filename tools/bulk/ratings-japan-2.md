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
