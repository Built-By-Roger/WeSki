"""Run once in the merged tree, from its root: python3 tools/bulk/merge_sources.py (see merge-hand-checks.md)."""
import json
F="Brandnertal winter folder 2026-27 of the tourist office (www.vorarlberg-alpenregion.at, PDFs/Brandnertal/Winterfolder/2026-27/ARB-Bergbahnenfolder-Winter-2026-Panorama_PDF_Web.pdf, made 2026-10-22, read 2026-12-23)"
L="the resort's winter report (www.brandnertal.at/brandnertal/de/services/winterbericht, read 2026-12-23)"
A="the resort's own map, June 2026 (skiaraucarias.cl/wp-content/uploads/2026/06/plano.jpeg, linked from its page /el-centro/, read 2026-12-23)"
def edit(rid,fn):
    p=f"tools/official/{rid}.json";s=open(p).read();o=json.loads(s);fn(o)
    open(p,"w").write(json.dumps(o,indent=1,ensure_ascii=False)+("\n" if s.endswith("\n") else ""))
def gran(o):
    o["source"]=A[0].upper()+A[1:]+", read by hand"
    c=next(c for c in o["changes"] if c["run"]=="Gran Bajada")
    c["source"]=A+": green line and green label over the whole run, green is Principiantes in its key"
def brand(o):
    c=next(c for c in o["changes"] if c["run"]=="Natursprünge-Weg")
    c.update({"way":"20031693513","from":4,"to":1,"source":F+": ski route 9 ends where it meets blue 25, and only blue 25 runs on to Parpfienz; "+L+" lists 25 as leicht",
      "method":"read twice, the second time blind; on the map 25 meets the line 114 m above the start of this piece","date":"2026-12-23"})
    o["changes"].append({"run":"Loischbahn Berg - Tal","from":2,"to":1,"way":"122579309","date":"2026-12-23",
      "source":L+": 23 Loischbahn Berg - Loischbahn Tal, leicht; "+F+": blue 23 comes down to the middle station and red 22 starts there",
      "method":"list and map; the lower end, 20122579309, stays red"})
edit("las-araucarias-formerly-llaima",gran);edit("brandnertal-brand-burserberg",brand)
