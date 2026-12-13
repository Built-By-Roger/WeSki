#!/usr/bin/env python3
"""Head to head: two mountains stacked (top and bottom halves of the frame), their numbers, "Which one are you skiing?",
"Comment below", then the store ending (about 18 s, cut to the store track's drop).

  PROMO=<scratch promo dir> python3 tools/store/promo/vs.py <idA> <clip A dir> <idB> <clip B dir>   (clips 12 s, fly.mjs --no-text)

Run counts show only for mountains checked against the resort's own list; otherwise the summit height."""
import json, os, re, subprocess, sys

BAR, DROP = 1.924, 11.617
args = sys.argv[1:]
short = {}
while '--short' in args:  # --short <id> <name>: a shorter name that fits on one line
    i = args.index('--short'); short[args[i + 1]] = args[i + 2]; del args[i:i + 3]
ia, ca, ib, cb = args[:4]
S = os.environ['PROMO']
here = os.path.dirname(os.path.abspath(__file__))


def load(rid):
    R = json.load(open(f'public/data/{rid}/resort.json'))
    R['_name'] = short.get(rid) or re.sub(r' \([^)]*\)| Mountain Resort$| Resort$| Ski Area$', '', R['name']).strip()
    R['_runs'] = len({t['name'] for t in R['trails'] if not t.get('hide') and t.get('name') and not t.get('unl')})
    R['_ok'] = any(t.get('ok') for t in R['trails'])
    return R


def facts(R, usa, runs):
    """The same three numbers, in the same units, for both mountains so they compare."""
    u = (lambda m: f"{round(m * 3.28084):,}") if usa else (lambda m: f"{round(m):,}")
    unit = 'FT' if usa else 'M'
    lifts = len([l for l in R['lifts'] if not l.get('hide')])
    first = f"{R['_runs']}:RUNS" if runs else f"{u(R['summary']['top'])}:SUMMIT {unit}"
    return R['_name'], (R.get('region') or '').split(',')[0].strip(), f"{first};{lifts}:LIFTS;{u(R['summary']['top'] - R['summary']['base'])}:VERTICAL {unit}"


RA, RB = load(ia), load(ib)
usa = (RA.get('region') or '').endswith('USA')          # the first mountain's units for both
runs = RA['_ok'] and RB['_ok']                            # run counts only when both are checked
A, B = facts(RA, usa, runs), facts(RB, usa, runs)
tag = f'{ia}-vs-{ib}'
L, F = f'{S}/lay/{tag}', f'{S}/clip/{tag}'
os.makedirs(L, exist_ok=True)
# stack the middle 960 px of each clip, with a thin teal seam
if not os.path.exists(f'{F}/0300.jpg'):
    os.makedirs(F, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{ca}/%04d.jpg', '-framerate', '30', '-i', f'{cb}/%04d.jpg', '-filter_complex',
                    '[0:v]scale=1080:1920,crop=1080:960:0:520[a];[1:v]scale=1080:1920,crop=1080:960:0:520[b];[a][b]vstack,drawbox=x=0:y=957:w=1080:h=6:color=0x3ee6c4:t=fill',
                    '-q:v', '2', '-start_number', '0', f'{F}/%04d.jpg'], check=True)
jobs = []


def text(n, *a):
    jobs.append(subprocess.Popen(['node', f'{here}/text.mjs', '--out', f'{L}/{n}', *a], stdout=subprocess.DEVNULL))
    return f'{L}/{n}'


pre = 4 * BAR
lay = [(text('hook', '--secs', f'{2 * BAR:.2f}', '--style', 'punch', '--pos', '44%', '--text', 'Which one are you *skiing?*'), 0.15),
       (text('vs', '--secs', f'{pre:.2f}', '--style', 'vs', '--text', f'{A[0]}|{B[0]}', '--sub', f'{A[1]}|{B[1]}', '--chips', f'{A[2]}|{B[2]}', '--hold'), 2 * BAR),
       (text('cmt', '--secs', f'{2 * BAR:.2f}', '--style', 'kicker', '--pos', '36.5%', '--kick', 'TOP OR BOTTOM?', '--text', '<span style="font-size:38px">Comment *below*</span>', '--hold'), pre + 0.05)]
for j in jobs:
    if j.wait():
        sys.exit('title failed')
recipe = {'out': f'{S}/out/Head to head - {A[0]} vs {B[0]}.mp4', 'music': 'design/promo/music/store-30s.m4a', 'music_start': round(DROP - pre, 3), 'fade': 1.0,
          'clips': [{'src': F, 'secs': pre + 2 * BAR}, {'src': f'{S}/seg/card-launch-6', 'secs': 6.0, 'xf': 0.3}],
          'layers': [{'src': s, 'at': round(t, 3)} for s, t in lay]}
json.dump(recipe, open(f'{L}/recipe.json', 'w'), indent=1)
subprocess.run([sys.executable, f'{here}/montage.py', f'{L}/recipe.json'], check=True)
