#!/usr/bin/env python3
"""About 63 s: "Everything SkiWithMe does". An intro flyover, then eleven app screens in a phone over a blurred
flyover, one every 4 s, then "211 mountains. One app." on the store track's drop and the store card.
Music: the owner's flyover-9s, find-anything, works-without-signal, sos, then the store track's drop.

  PROMO=<scratch promo dir> PW_CHROMIUM=... python3 tools/store/promo/everything.py [--out "Name"] [--intro clip] [--last clip]"""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BAR, XF, M = 1.924, 0.6, 'design/promo/music'
ap = argparse.ArgumentParser()
ap.add_argument('--out', default='Everything SkiWithMe does (63 s)')
ap.add_argument('--intro', default='stowe-drift-golden-16'); ap.add_argument('--last', default='stowe-reveal-golden-6@20')
ap.add_argument('--bgs', default='stowe-drift-golden-12,jay-peak-drift-golden-16,stowe-drift-day-12,killington-drift-day-16')
a = ap.parse_args()
S = os.environ['PROMO']; L, C = S + '/lay', S + '/clip'
CH = [('map', 'EVERY RUN. EVERY LIFT.', 'Every run *in 3D*'),
      ('run', 'TAP ANY RUN', 'Know *every run*'),
      ('crew', 'FRIENDS ON THE MAP', 'Your crew, *live*'),
      ('friend', 'DIRECTIONS', '*To your friends*'),
      ('meet', 'MEETING POINT', '*Regroup* fast'),
      ('prefs', 'ROUTE PREFERENCES', 'Runs *you* can ski'),
      ('forecast', 'FORECAST', 'Scores, *every day*'),
      ('weather', 'MOUNTAIN WEATHER', 'Summit *and* base'),
      ('radar', 'FUTURE RADAR', 'Snow, *hour by hour*'),
      ('stats', 'AFTER THE LAST CHAIR', 'Your day, *counted*'),
      ('sos', 'FREE FOR EVERYONE', 'Ski patrol, *one tap*')]
music = [{'src': f'{M}/{n}.m4a', 'secs': s} for n, s in [('flyover-9s', 9.4), ('find-anything', 13.5), ('works-without-signal', 16.4), ('sos', 12.2)]]
store_at = sum(m['secs'] for m in music) - 4 * XF          # where the store piece starts in the video
music.append({'src': f'{M}/store-30s.m4a', 'from': 7.696, 'secs': 4 * BAR + 6})
drop = store_at + (11.617 - 7.696)
total = store_at + 4 * BAR + 6
intro = 9.4 - XF
per = (drop - intro) / len(CH)
jobs, layers = [], []
def job(n, *x):
    jobs.append(['node', 'tools/store/promo/' + x[0], '--out', f'{L}/all-{n}', *x[1:]]); return f'{L}/all-{n}'
layers.append({'src': job('t', 'text.mjs', '--secs', f'{intro - 1.2:.2f}', '--style', 'kicker', '--pos', '36%', '--kick', 'NOW ON IPHONE AND ANDROID',
                          '--text', 'Everything<br>*SkiWithMe* does'), 'at': 0.6})
for k, (scr, kick, title) in enumerate(CH):
    t0 = intro + k * per
    layers.append({'src': job(f'p{k}', 'phone.mjs', '--screen', f'design/promo/screens/{scr}.jpg', '--secs', f'{per:.2f}', '--enter', 'up' if k % 2 == 0 else 'right',
                              '--y', '0.66', '--size', '0.64', '--tilt', '5' if k % 2 == 0 else '-5'), 'at': round(t0, 3)})
    layers.append({'src': job(f'k{k}', 'text.mjs', '--secs', f'{per - 0.15:.2f}', '--style', 'kicker', '--pos', 'top', '--kick', f'{k + 1:02d} · {kick}', '--text', title),
                   'at': round(t0 + 0.05, 3)})
layers.append({'src': job('end', 'text.mjs', '--secs', f'{2 * BAR - 0.2:.2f}', '--style', 'punch', '--pos', '36%', '--text', '211 mountains. *One app.*'), 'at': round(drop + 0.05, 3)})
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: subprocess.run(j, check=True, stdout=subprocess.DEVNULL), jobs))

def clip(s):
    src, _, fr = s.partition('@'); return {'src': f'{C}/{src}', 'from': int(fr or 0)}
bgs = a.bgs.split(',')
body = drop - intro
clips = [{**clip(a.intro), 'secs': intro}]
for k, b in enumerate(bgs):  # the blurred backdrop: a few long flyovers cross-faded
    clips.append({**clip(b), 'secs': body / len(bgs) + 0.5, 'blur': 1, 'xf': 0.5})
clips.append({**clip(a.last), 'secs': 2 * BAR + 0.3, 'xf': 0.3})
clips.append({'src': S + '/seg/card-launch-6', 'secs': total - drop - 2 * BAR + 0.3, 'xf': 0.3})
r = {'out': f'{S}/out/{a.out}.mp4', 'music': music, 'music_xf': XF, 'fade': 1.2, 'clips': clips, 'layers': layers}
json.dump(r, open(f'{S}/all-montage.json', 'w'), indent=1)
subprocess.run(['python3', 'tools/store/promo/montage.py', f'{S}/all-montage.json'], check=True)
