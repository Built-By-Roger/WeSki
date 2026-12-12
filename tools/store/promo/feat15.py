#!/usr/bin/env python3
"""A 15 s feature Story: a flyover with a hook line for two bars, then on the store track's drop one app screen in a
phone over the blurred flyover with its kicker and title, then the store card.

  PROMO=<scratch promo dir> python3 tools/store/promo/feat15.py --out "Name" --tag f15x --hook "Hook *line*" \
     --shot <clip dir>[@from] --bg <clip dir>[@from] --screen "name|KICK|Title"

Screens come from design/promo/screens/<name>.jpg; clips from fly.mjs --no-text. Needs PW_CHROMIUM."""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BAR, DROP = 1.924, 11.617
ap = argparse.ArgumentParser()
for k in ('out', 'tag', 'hook', 'shot', 'bg', 'screen'):
    ap.add_argument('--' + k, required=True)
a = ap.parse_args()
S = os.environ['PROMO']; L = S + '/lay'
def clip(s):
    src, _, fr = s.partition('@'); return {'src': src if src.startswith('/') else f'{S}/clip/{src}', 'from': int(fr or 0)}
name, kick, title = a.screen.split('|')
jobs = [['node', 'tools/store/promo/text.mjs', '--out', f'{L}/{a.tag}-h', '--secs', f'{2 * BAR - 0.2:.2f}', '--style', 'line', '--pos', '36%', '--text', a.hook],
        ['node', 'tools/store/promo/phone.mjs', '--out', f'{L}/{a.tag}-p', '--screen', f'design/promo/screens/{name}.jpg', '--secs', f'{4 * BAR:.2f}',
         '--enter', 'up', '--y', '0.66', '--size', '0.64', '--tilt', '5'],
        ['node', 'tools/store/promo/text.mjs', '--out', f'{L}/{a.tag}-k', '--secs', f'{4 * BAR - 0.1:.2f}', '--style', 'kicker', '--pos', 'top', '--kick', kick, '--text', title]]
with ThreadPoolExecutor(3) as ex: list(ex.map(lambda j: subprocess.run(j, check=True, stdout=subprocess.DEVNULL), jobs))
clips = [{**clip(a.shot), 'secs': 2 * BAR}, {**clip(a.bg), 'secs': 4 * BAR, 'blur': 1}, {'src': S + '/seg/card-launch-6', 'secs': 15.0 - 6 * BAR + 0.3, 'xf': 0.3}]
layers = [{'src': f'{L}/{a.tag}-h', 'at': 0.1}, {'src': f'{L}/{a.tag}-p', 'at': round(2 * BAR, 3)}, {'src': f'{L}/{a.tag}-k', 'at': round(2 * BAR + 0.05, 3)}]
r = {'out': f'{S}/out/{a.out}.mp4', 'music': 'design/promo/music/store-30s.m4a', 'music_start': round(DROP - 2 * BAR, 3), 'fade': 0.8, 'clips': clips, 'layers': layers}
json.dump(r, open(f'{S}/{a.tag}-montage.json', 'w'), indent=1)
subprocess.run(['python3', 'tools/store/promo/montage.py', f'{S}/{a.tag}-montage.json'], check=True)
