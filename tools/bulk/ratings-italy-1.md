# Ratings shard Italy-1 (from 2026-12-15)

Instructions: `tools/bulk/ratings-shards.md` (branch `claude/ratings-shards`). Issue #497.
Typed piste lists from the resort's own site are applied as read (they are not an unclear reading), so a run there
can get easier; picture maps go through `ratings_finish.py`, which keeps the map's rating when a run reads easier.

| Mountain | Source | Result |
| --- | --- | --- |
| bormio | bormioski.eu typed piste list (name, colour) | 2 harder (Sant'Ambrogio 1, 2: red to black); Ortles red to blue as the resort lists it; 4 unnamed segments hidden |
| campiglio-dolomiti-di-brenta | campigliodolomiti.it live piste list (Feratel, colour icons), Campiglio and Pinzolo | 1 harder (Tulot: green to black); Plaza ski route to black, Campo Primi Passi green to blue, as the resort lists them; 3 unnamed segments hidden |
| civetta | skicivetta.com typed live list (name, difficulty) | 3 harder (23 Fertazza, Coldai: blue to red); 2000 and Rientro left out (red and black pieces under one name); 1 unnamed segment hidden |
