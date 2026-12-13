#!/usr/bin/env python3
""""Guess the mountain": a slow flyover with no name, three choices, "comment your guess", then "find the answer on our
story" and the end card (about 19 s). The video never names the mountain (owner, 2026-12-12: people comment and go to
the profile for the answer). A second, short video is the answer for the Story: the name and numbers over the
flyover, then the end card (about 9 s).

  PROMO=<scratch promo dir> python3 tools/store/promo/guess.py <id> <clip dir (fly.mjs --no-text, 16 s)> "Wrong 1" "Wrong 2" [--answer B]

The right answer goes in the slot --answer names (A, B or C; default B)."""
import json, os, re, subprocess, sys

BAR, DROP = 1.924, 11.617
args = sys.argv[1:]
ans = 'B'
if '--answer' in args:
    i = args.index('--answer'); ans = args[i + 1]; del args[i:i + 2]
rid, clip, w1, w2 = args[:4]
S = os.environ['PROMO']
here = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(f'public/data/{rid}/resort.json'))
name = re.sub(r' \([^)]*\)| Mountain Resort$| Resort$| Ski Area$', '', R['name']).strip()
region = (R.get('region') or '').split(',')[0].strip()
usa = (R.get('region') or '').endswith('USA')
lifts = len([l for l in R['lifts'] if not l.get('hide')])
vert = R['summary']['top'] - R['summary']['base']
checked = any(t.get('ok') for t in R['trails'])  # runs counted only where checked against the resort's own list
runs = len({t['name'] for t in R['trails'] if not t.get('hide') and t.get('name') and not t.get('unl')})
ft = lambda m: f"{round(m * 3.28084):,}" if usa else f"{round(m):,}"
unit = 'FT' if usa else 'M'
chips = (f"{runs:,}:RUNS;" if checked else f"{ft(R['summary']['top'])}:SUMMIT {unit};") + f"{lifts:,}:LIFTS;{ft(vert)}:VERTICAL {unit}"
opts = [w1, w2]; opts.insert('ABC'.index(ans), name)
L = f'{S}/lay/guess-{rid}'
os.makedirs(L, exist_ok=True)
jobs = []


def text(n, *a):
    jobs.append(subprocess.Popen(['node', f'{here}/text.mjs', '--out', f'{L}/{n}', *a], stdout=subprocess.DEVNULL))
    return f'{L}/{n}'


lay = [(text('hook', '--secs', '3.6', '--style', 'punch', '--text', 'Guess the *mountain*'), 0.2),
       (text('opts', '--secs', '7.6', '--style', 'kicker', '--pos', 'top', '--kick', 'IS IT…', '--text', 'A, B or C?',
             '--sub', '<span style="font-size:31px;line-height:1.45">' + '<br>'.join(f'<b style="color:#3ee6c4">{k}</b>&nbsp; {o}' for k, o in zip('ABC', opts)) + '</span>'), 2 * BAR),
       (text('comment', '--secs', '3.75', '--style', 'punch', '--pos', 'low', '--text', 'Comment your *guess*'), 4 * BAR),
       (text('story', '--secs', f'{2 * BAR - 0.25:.2f}', '--style', 'punch', '--text', 'Find the answer\non our *story*'), DROP - 0.1)]  # gone before the end card
ans_lay = [(text('reveal', '--secs', '5.6', '--style', 'reveal', '--pos', 'top', '--kick', 'THE ANSWER IS', '--text', name, '--sub', region, '--chips', chips, '--hold'), 0.3)]
for j in jobs:
    if j.wait():
        sys.exit('title failed')
card = f'{S}/seg/card-launch-4b'
recipe = {'out': f'{S}/out/Guess the mountain - {name}.mp4', 'music': 'design/promo/music/store-30s.m4a', 'fade': 1.0,
          'clips': [{'src': clip, 'secs': DROP + 2 * BAR}, {'src': card, 'secs': 4.0, 'xf': 0.3}],
          'layers': [{'src': s, 'at': round(t, 3)} for s, t in lay]}
answer = {'out': f'{S}/out/Guess the mountain - {name} - answer (Story).mp4', 'music': 'design/promo/music/store-30s.m4a', 'fade': 1.0,
          'clips': [{'src': clip, 'from': 150, 'secs': 6.2}, {'src': card, 'secs': 3.2, 'xf': 0.3}],
          'layers': [{'src': s, 'at': round(t, 3)} for s, t in ans_lay]}
for k, r in (('recipe', recipe), ('answer', answer)):
    rp = f'{L}/{k}.json'
    json.dump(r, open(rp, 'w'), indent=1)
    subprocess.run([sys.executable, f'{here}/montage.py', rp], check=True)

