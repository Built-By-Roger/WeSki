# Ratings shard Italy-1 (from 2026-12-15)

Instructions: `tools/bulk/ratings-shards.md` (branch `claude/ratings-shards`). Issue #497.
Typed piste lists from the resort's own site are applied as read (they are not an unclear reading), so a run there
can get easier; picture maps go through `ratings_finish.py`, which keeps the map's rating when a run reads easier.

| Mountain | Source | Result |
| --- | --- | --- |
| bormio | bormioski.eu typed piste list (name, colour) | 2 harder (Sant'Ambrogio 1, 2: red to black); Ortles red to blue as the resort lists it; 4 unnamed segments hidden |
| campiglio-dolomiti-di-brenta | campigliodolomiti.it live piste list (Feratel, colour icons), Campiglio and Pinzolo | 1 harder (Tulot: green to black); Plaza ski route to black, Campo Primi Passi green to blue, as the resort lists them; 3 unnamed segments hidden |
| civetta | skicivetta.com typed live list (name, difficulty) | 3 harder (23 Fertazza, Coldai: blue to red); 2000 and Rientro left out (red and black pieces under one name); 1 unnamed segment hidden |
| pila | Pila 2025 map (skimap 46938), numbered badges classified from the PDF and checked by eye; names from its printed list | Platta de Grevon red to black, Baby Pila green to blue; Plan de l'Eyvie and Grimod read blue (easier), kept |
| san-pellegrino-falcade | skiareasanpellegrino.it typed live list, checked against the 2026-27 map legend (skimap 47421) | 2 harder (Raccordo Ciadin, Le Coste A: blue to red); Costabella's black piece and Innamorati's red piece eased to red and blue as both the list and the map show; Col Margherita, Le Buse - Molino kept black (half-black badges); 2 unnamed segments hidden |
