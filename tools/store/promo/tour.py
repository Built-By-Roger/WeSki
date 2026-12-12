"""A long tour reel: 12 flyover stops with lower-third names, a quick-cut finale and the store card.

usage: python3 tools/store/promo/tour.py <recipe.json>
recipe: {"out", "tag", "kick", "title", "stops": [clip dir names], "finale": [4 short clip names],
         "last": clip name, "sub": "region" | "country", "names": {id: display name}, "subs": {id: text}}
Clips are read from $PROMO/clip, title layers are written to $PROMO/lay, the music is the owner's tracks.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
S = os.environ['PROMO']
C, L, M = S + '/clip', S + '/lay', 'design/promo/music'
BAR, XF, DX = 1.924, 0.6, 0.4
cfg = json.load(open(sys.argv[1]))
tag = cfg['tag']
jobs = []
def text(n, *a): jobs.append(['node', 'tools/store/promo/text.mjs', '--out', f'{L}/{n}', *a]); return f'{L}/{n}'
music = [{'src': f'{M}/{n}.m4a', 'secs': s} for n, s in [('flyover-9s', 9.4), ('meet-up-here', 20.2), ('find-your-friends', 17.6), ('which-run-am-i-on', 15.5)]]
music.append({'src': f'{M}/store-30s.m4a', 'from': 7.696, 'secs': 4 * BAR + 6})
tour = sum(m['secs'] for m in music[:4]) - 4 * XF
stops = cfg['stops']
per = tour / len(stops)
clips, layers = [], []
for k, c in enumerate(stops):
    rid = re.sub(r'-(orbit|push|arc|drift|reveal|rise)-.*', '', c)
    R = json.load(open(f'public/data/{rid}/resort.json'))
    n = cfg.get('names', {}).get(rid) or re.sub(r' \([^)]*\)| Mountain Resort$| Resort$| Ski Area$| Mountain$', '', R['name']).strip()
    reg = (R.get('region') or '').split(' / ')[0]
    reg = reg.split(',')[-1 if cfg.get('sub') == 'country' else 0].strip()
    reg = cfg.get('subs', {}).get(rid, reg)
    clips.append({'src': f'{C}/{c}', 'secs': per + (DX if k else 0), **({'xf': DX} if k else {})})
    layers.append({'src': text(f'{tag}-low-{k}', '--secs', f'{per - 0.9:.2f}', '--style', 'lower', '--text', n, '--sub', f"{k + 1} of {len(stops)} · {reg}"),
                   'at': round(k * per + (2.6 if k == 0 else 0.6), 3)})
layers.append({'src': text(f'{tag}-hi', '--secs', '4.2', '--style', 'kicker', '--pos', '30%', '--kick', cfg['kick'], '--text', cfg['title']), 'at': 0.2})
for c in cfg['finale']:
    clips.append({'src': f'{C}/{c}', 'secs': BAR / 2, 'from': 20})
layers.append({'src': text(f'{tag}-all', '--secs', f'{2 * BAR:.2f}', '--style', 'punch', '--text', cfg.get('punch', '211 mountains. *One app.*'), '--hold'), 'at': round(tour + 0.05, 3)})
clips.append({'src': f"{C}/{cfg['last']}", 'secs': 2 * BAR})
layers.append({'src': f'{L}/d1-live', 'at': round(tour + 2 * BAR, 3)})
clips.append({'src': S + '/seg/card-launch-6', 'secs': 6.0, 'xf': 0.3})
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: subprocess.run(j, check=True, stdout=subprocess.DEVNULL), jobs))
r = {'out': S + '/out/' + cfg['out'], 'music': music, 'music_xf': XF, 'fade': 1.2, 'clips': clips, 'layers': layers}
json.dump(r, open(f'{S}/{tag}-montage.json', 'w'), indent=1)
subprocess.run(['python3', 'tools/store/promo/montage.py', f'{S}/{tag}-montage.json'], check=True)
