import json,sys,math,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'));sys.path.insert(0,ROOT+'/tools')
import numpy as np
from steep_unnamed import colour
from steepness import height_at
S=os.environ.get('WORK','.')+'/';OFF=ROOT+'/tools/official/'  # WORK holds ids.txt, res/<id>.json and ter/<id>.bin
mode=sys.argv[1]
def prof(pts,H,c,W):
    q=[(pts[i],pts[i+1]) for i in range(0,len(pts)-1,2)];P=[q[0]]
    for a,b in zip(q,q[1:]):
        n=max(1,math.ceil(math.dist(a,b)/5));P+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
    s,z=[0.],[height_at(H,c,*P[0])]
    for a,b in zip(P,P[1:]): s.append(s[-1]+math.dist(a,b));z.append(height_at(H,c,*b))
    r=[]
    for w in W:
        best=j=0
        for i in range(len(s)):
            while j<len(s) and s[j]-s[i]<w:j+=1
            if j==len(s):break
            best=max(best,abs(z[j]-z[i])/(s[j]-s[i]))
        r.append(best)
    return abs(z[-1]-z[0])/max(s[-1],1),r
need=[];rows=[];tot=0
for i in open(S+'ids.txt').read().split():
    try:R=json.load(open(f'{S}res/{i}.json'))
    except FileNotFoundError: continue
    g=[(k,t) for k,t in enumerate(R['trails']) if t.get('u') and not t.get('hide') and colour(R,t) in(0,1)]
    if not g: continue
    tot+=len(g);need.append(i)
    if mode=='need': continue
    G=R['grid'];p=f'{S}ter/{i}.bin'
    if not os.path.exists(p): print('no terrain',i);continue
    H=np.fromfile(p,dtype='<u2').reshape(G['ny'],G['nx'])/10.+G['zmin']
    off=json.load(open(OFF+i+'.json')) if os.path.exists(OFF+i+'.json') else None
    for k,t in g:
        a,(p30,p50,p100)=prof(t['pts'],H,G['cell'],(30,50,100))
        rows.append(dict(id=i,k=k,way=t['osm'],name=t.get('name'),c=colour(R,t),sch=R.get('scheme') or 'us',len=t['len'],avg=a,deg30=math.degrees(math.atan(p30)),p50=p50,p100=p100,cell=G['cell'],unof=bool(t.get('unof')),unl=bool(t.get('unl')),src='none' if off is None else 'partial' if off.get('partial') else 'full',unc=(off or {}).get('unconfirmed',{}).get(str(t['osm']))))
if mode=='need': open(S+'need.txt','w').write('\n'.join(need));print(len(need),'maps',tot,'runs')
else: json.dump(rows,open(S+'rows.json','w'),ensure_ascii=False);st=[r for r in rows if r['deg30']>15];print(len(rows),'measured;',len(st),'over 15 degrees on',len({r['id'] for r in st}),'maps')
