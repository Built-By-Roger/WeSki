# Runs our maps show although the resort does not (#736): working files

Shared between the two sessions doing the work, and removed before the pull request.

`list.tsv`: one row per piece, in the order to work through them: files that cover at least 60 % of our names first, then
the hardest level, then no similar listed name (`near` empty), then ends with no way on. `d` level 0 to 3, `len`, `top`,
`bot`, `lift` (from the low end to the nearest lift) in metres, `unof` drawn faint, `unl` shown as a link, `share` part of our names the file covers,
`build` the live map when counted (2026-12-24); compare it again before a hand-over.

The scripts are as used, with the paths of one session's scratch folder; change those. `count` and `near` find the rows,
`ends` marks ends with no way on, `fpc_l1` compares a corrected copy with the live map: lift trips lost and run ends left
without a way on. It does not notice a listed run that nothing leads INTO any more: run the connection tests on the copy
as well (`tests/connections-part*.test.js`). At Brundage that is how Backbreaker Rocks was kept.

Settled: Beaver Mountain, Brundage, Fellhorn-Kanzelwand, Las Leñas, Mt. Baldy (Oliver), Kamui Ski Links. Second group: Alta-Snowbird, Aspen Mountain, Banff Sunshine, Bormio, Courchevel-Méribel, Fairview Hill, Kvitfjell, Les Arcs, Lutsen, Christie (list only). On the resort's own list or map after all: Dagmar, Crabbe, Okuibuki, Bergeralm, Buck Hill, Aspen Snowmass, Caberfae, Crystal Ridge, Devil's Head, Björkliden, Vars-Risoul.
Only one source, not hidden: White Pass (image host refuses), Hoch-Imst (lift company shows only a consent page). Jackson Hole, Tschentenalp, Cerro Bayo, Bogus Basin, 4 Vallées, Black Mountain, Great Divide, Cherry Peak, Laurel, Breckenridge, Heavenly, Axalp, Hirmentaz, Arêches-Beaufort, Elysian, Les Grands Montets, Campgaw, Bruce Mound, Big Sky, Deer Valley, Les Deux Alpes, Hidden Valley Highlands, Coffee Mill, Falls Creek, Disentis, La Norma, Beidahu, Changbaishan.
