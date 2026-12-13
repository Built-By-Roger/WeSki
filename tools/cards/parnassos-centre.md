# Χιονοδρομικό Κέντρο Παρνασσού, Parnassos Ski Centre (parnassos-centre)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (7 named, 17.3 km), 20 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Αθηναϊκός 2 (top) ski 130 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby 4, Hera, Hermes, Iniohos, Pan, Pericles, Pythia, Sahara, Surface lift, Zeus, Αθηναϊκός 1, Αθηναϊκός 2, Αθηναϊκός Baby
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs parnassos-centre
