#!/usr/bin/env python3
"""A "POV" skit (about 20 s, cut to the store track): two lines of setup over flyover shots, then two phone screens
that answer it, then the store card.

  PROMO=<scratch promo dir> python3 tools/store/promo/pov.py --out "Name" --tag pov3 \
     --line "POV: first line" --line "…the punchline" \
     --shot <clip dir>[@from] --shot <clip dir>[@from] --bg <clip dir>[@from] \
     --screen "name|KICK|Title" --screen "name|KICK|Title"

Screens come from design/promo/screens/<name>.jpg; clips from fly.mjs --no-text; the music is the owner's store track."""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BAR, DROP = 1.924, 11.617
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--tag', required=True)
ap.add_argument('--line', action='append', required=True); ap.add_argument('--shot', action='append', required=True)
ap.add_argument('--bg', required=True); ap.add_argument('--screen', action='append', required=True)
a = ap.parse_args()
S = os.environ['PROMO']; L = S + '/lay'
def clip(s):
    src, _, fr = s.partition('@'); return {'src': src if src.startswith('/') else f'{S}/clip/{src}', 'from': int(fr or 0)}
jobs, layers = [], []
def text(n, *x): jobs.append(['node', 'tools/store/promo/text.mjs', '--out', f'{L}/{a.tag}-{n}', *x]); return f'{L}/{a.tag}-{n}'
def phone(n, *x): jobs.append(['node', 'tools/store/promo/phone.mjs', '--out', f'{L}/{a.tag}-{n}', *x]); return f'{L}/{a.tag}-{n}'
layers.append({'src': text('l1', '--secs', '3.75', '--style', 'line', '--pos', '36%', '--text', a.line[0]), 'at': 0.1})
layers.append({'src': text('l2', '--secs', '3.75', '--style', 'line', '--pos', '36%', '--text', a.line[1], '--hold'), 'at': round(2 * BAR + 0.05, 3)})
for k, sc in enumerate(a.screen[:2]):
    name, kick, title = sc.split('|')
    t0 = 4 * BAR if k == 0 else 6 * BAR - 0.25
    layers.append({'src': phone(f'p{k}', '--screen', f'design/promo/screens/{name}.jpg', '--secs', '3.85' if k == 0 else '3.6', '--enter', 'up' if k == 0 else 'right',
                                '--y', '0.65', '--size', '0.64', '--tilt', '6' if k == 0 else '-6'), 'at': round(t0, 3)})
    layers.append({'src': text(f'k{k}', '--secs', '3.75' if k == 0 else '3.6', '--style', 'kicker', '--pos', 'top', '--kick', kick, '--text', title),
                   'at': round(4 * BAR + 0.05 if k == 0 else 6 * BAR, 3)})
clips = [{**clip(a.shot[0]), 'secs': 2 * BAR}, {**clip(a.shot[1]), 'secs': 2 * BAR}, {**clip(a.bg), 'secs': 4 * BAR, 'blur': 1},
         {'src': S + '/seg/card-launch-6', 'secs': 4.7, 'xf': 0.3}]
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: subprocess.run(j, check=True, stdout=subprocess.DEVNULL), jobs))
r = {'out': f'{S}/out/{a.out}.mp4', 'music': 'design/promo/music/store-30s.m4a', 'music_start': DROP - 4 * BAR, 'fade': 0.8, 'clips': clips, 'layers': layers}
json.dump(r, open(f'{S}/{a.tag}-montage.json', 'w'), indent=1)
subprocess.run(['python3', 'tools/store/promo/montage.py', f'{S}/{a.tag}-montage.json'], check=True)
