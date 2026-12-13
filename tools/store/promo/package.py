#!/usr/bin/env python3
"""Build the download package: videos sorted into category folders (hard links, so no extra disk), a posting
schedule (day by day, with captions, location tags and notes) as a text file, and one zip per category."""
import os, re, shutil, subprocess, zipfile

S = os.path.dirname(os.path.abspath(__file__))
O = f'{S}/out'
PKG = f'{S}/package/SkiWithMe videos'
REPO = '/home/user/wt-promo'

if os.path.exists(PKG):
    shutil.rmtree(PKG)
os.makedirs(PKG)

missing = []


def put(folder, src, name):
    """link src into PKG/folder/name; return the package-relative path"""
    if not os.path.exists(src):
        missing.append(src); return None
    d = f'{PKG}/{folder}'; os.makedirs(d, exist_ok=True)
    os.link(src, f'{d}/{name}')
    return f'{folder}/{name}'


def dur(p):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{PKG}/{p}'],
                             capture_output=True, text=True).stdout.strip()
        return f'{float(out):.0f} s'
    except Exception:
        return '?'


TAGS = '#skiing #skiwithme'
feed, stories = {}, {}   # category -> list of post dicts, in the order they should go out


def post(cat, path, caption, loc='None', note='', story=False):
    if path:
        (stories if story else feed).setdefault(cat, []).append({'path': path, 'cap': caption, 'loc': loc, 'note': note})


# ---------------------------------------------------------------- 01 Guess the mountain
G = [l.split('|') for f in ('g60a.txt', 'g60b.txt') for l in open(f'{S}/{f}').read().split('\n') if l.strip()]
NAMES = {'stowe': ('Stowe', 'Stowe Mountain Resort', '#vermont'), 'aspen-snowmass': ('Aspen Snowmass', 'Aspen Snowmass', '#colorado'),
         'big-sky': ('Big Sky', 'Big Sky Resort', '#montana'), 'jackson-hole': ('Jackson Hole', 'Jackson Hole Mountain Resort', '#wyoming'),
         'jay-peak': ('Jay Peak', 'Jay Peak Resort', '#vermont'), 'killington': ('Killington', 'Killington Resort', '#vermont'),
         'mammoth': ('Mammoth Mountain', 'Mammoth Mountain', '#california'), 'niseko-united': ('Niseko United', 'Niseko United', '#japan'),
         'revelstoke-mountain': ('Revelstoke Mountain', 'Revelstoke Mountain Resort', '#britishcolumbia'),
         'telluride': ('Telluride', 'Telluride Ski Resort', '#colorado'), 'vail': ('Vail', 'Vail Mountain', '#colorado'),
         'whistler-blackcomb': ('Whistler Blackcomb', 'Whistler Blackcomb', '#whistler'), 'zermatt': ('Zermatt – Cervinia', 'Zermatt', '#zermatt'),
         'breckenridge': ('Breckenridge', 'Breckenridge Ski Resort', '#colorado'), 'sugarloaf': ('Sugarloaf', 'Sugarloaf Mountain', '#maine'),
         'park-city': ('Park City', 'Park City Mountain', '#utah')}
for n, (i, clip, w1, w2, ans) in enumerate(G, 1):
    name, loc, tag = NAMES[i]
    opts = [w1, w2]; opts.insert('ABC'.index(ans), name)
    k = f'{n:02d}'
    v = put('01 Guess the mountain', f'{O}/Guess the mountain - {name}.mp4', f'Guess {k} - video.mp4')
    a = put('01 Guess the mountain', f'{O}/Guess the mountain - {name} - answer (Story).mp4', f'Guess {k} - answer (Story).mp4')
    post('guess', v, f'Guess the mountain 👀 A, B or C? Drop your guess in the comments. Answer on our story tomorrow.\n'
                     f'#guessthemountain #skiing #skitok #skiwithme',
         'None (a location would give the answer away)',
         f'Options on screen: A {opts[0]} · B {opts[1]} · C {opts[2]}. Answer: {ans} ({name}). Do not put the answer in the caption, '
         f'the location or the first comment. Pin a comment: "Answer on our story tomorrow 👀".')
    post('answer', a, f'(Story, no caption needed.) Optional sticker text: "Did you get it?" + a poll "Got it / Missed it".',
         f'{loc} (fine here: this is the reveal)', f'Answer to Guess {k}: {ans}, {name}. Post the morning after Guess {k}.', story=True)

# ---------------------------------------------------------------- 02 Head to head
H2H_LOC = {'Stowe vs Killington': '#vermont', 'Okemo vs Mount Snow': '#vermont', 'Loon vs Cannon': '#newhampshire',
           'Sugarloaf vs Sunday River': '#maine', 'Park City vs Deer Valley': '#utah', 'Snowbird vs Alta': '#utah',
           'Breckenridge vs Keystone': '#colorado', 'Aspen vs Telluride': '#colorado', 'Steamboat vs Winter Park': '#colorado',
           'Mammoth vs Palisades Tahoe': '#california', 'Jackson Hole vs Big Sky': '#skithewest', 'Vail vs Whistler Blackcomb': '#epicpass',
           'Zermatt – Cervinia vs St. Anton am Arlberg': '#alps', 'Courchevel–Méribel vs Val Thorens': '#3vallees',
           'Tignes vs La Plagne': '#frenchalps', "Les Arcs vs Alpe d'Huez": '#frenchalps', 'Kitzbühel vs SkiWelt': '#austria'}
h2h = sorted(f for f in os.listdir(O) if f.startswith('Head to head - '))
order = ['Stowe vs Killington', 'Park City vs Deer Valley', 'Vail vs Whistler Blackcomb', 'Snowbird vs Alta', 'Breckenridge vs Keystone',
         'Zermatt – Cervinia vs St. Anton am Arlberg', 'Mammoth vs Palisades Tahoe', 'Jackson Hole vs Big Sky', 'Sugarloaf vs Sunday River',
         'Aspen vs Telluride', 'Courchevel–Méribel vs Val Thorens', 'Steamboat vs Winter Park', 'Okemo vs Mount Snow', 'Loon vs Cannon',
         'Tignes vs La Plagne', "Les Arcs vs Alpe d'Huez", 'Kitzbühel vs SkiWelt']
for n, pair in enumerate(order, 1):
    a, b = pair.split(' vs ')
    p = put('02 Head to head', f'{O}/Head to head - {pair}.mp4', f'{n:02d} {pair}.mp4')
    post('h2h', p, f'{a} or {b}? Top or bottom, which one are you skiing? Tell us below 👇\n#skiing #skitok {H2H_LOC.get(pair, "")} #skiwithme',
         'None (two mountains)', 'Reply to comments in the first hour: it is a debate post, the replies are the point.')

# ---------------------------------------------------------------- 03 POV
POV = [('you stopped to fix your boot', 'We have all been there. Now your whole crew is on one 3D map.'),
       ('meet at the lodge', '"Meet at the lodge." Which one?? Drop a meeting point and everyone sees it.'),
       ('halfway down, which run is this', 'Tap the map, know the run. Every run and lift, in your pocket.'),
       ('the group chat at 3:59 pm', '"where is everyone??" ×14. Everyone on one map instead.'),
       ('the only beginner in the group', 'Set your level and get directions that stay on runs you can ski.'),
       ('6 am, where are we skiing', 'A ski score for every day, every mountain. Group chat settled.'),
       ('just one more run', 'Every run, every foot of vertical, counted. Was it worth it? Yes.'),
       ('do you know the ski patrol number', 'Ski patrol\'s number and your exact spot, one tap away on every map. Free, always.')]
for n, (t, cap) in enumerate(POV, 1):
    p = put('03 POV skits', f'{O}/POV - {t}.mp4', f'{n:02d} POV - {t}.mp4')
    note = 'Most of the footage is Stowe.' if n != 1 else 'Footage: Whistler, Killington, Stowe.'
    if n == 8:
        note += ' Safety post: keep the tone helpful, not scary.'
    post('pov', p, f'{cap} Tag the friend this is 👇\n#skiing #skitok #skiwithme #skilife', 'Stowe Mountain Resort (optional)', note)

# ---------------------------------------------------------------- 04 Feature videos
FEAT = [('Stop texting where are you', 'Stop texting "where are you?" Your whole crew, live on one 3D map. Tap a friend, get there.'),
        ('Meet here', 'Drop a meeting point. Everyone sees it and gets directions to it.'),
        ('Which run am I on', 'Always know which run you are on, and what it is rated before you drop in.'),
        ('Only want blues', 'Only want blues? Set your limit and directions stay within it, even to a friend across the mountain.'),
        ('Is tomorrow worth it (forecast)', 'Is tomorrow worth it? Every day gets a ski score: snow, wind and visibility in one number.'),
        ('Is it snowing up top', 'Is it snowing up top? Live radar, then the forecast hour by hour, summit and base.'),
        ('How fast did you actually go (ski day stats)', 'How fast did you actually go? Your ski day, counted: runs, vertical, top speed.'),
        ('SOS in one tap', 'Hurt on the mountain? Ski patrol\'s number and your exact spot in one tap. Free for everyone.')]
for n, (t, cap) in enumerate(FEAT, 1):
    p = put('04 Feature videos', f'{O}/Feature - {t}.mp4', f'{n:02d} {t}.mp4')
    post('feat', p, f'{cap}\n#skiing #skiapp #skiwithme #skitok', 'Stowe Mountain Resort (optional)', 'Music: one of your own tracks (not the flyover track).')

# ---------------------------------------------------------------- 05 Regional reels
REG = [('Reel - New England in 3D', 'New England in 3D', '#newengland', 'Vermont'),
       ('Reel - The Alps in 3D', 'The Alps in 3D', '#alps', 'The Alps'),
       ('Reel - Colorado in 3D', 'Colorado in 3D', '#colorado', 'Colorado'),
       ('Reel - Utah in 3D', 'Utah in 3D', '#utah', 'Utah'),
       ('Reel - Tahoe and Mammoth in 3D', 'Tahoe and Mammoth in 3D', '#california', 'Lake Tahoe'),
       ('Reel - Canada in 3D', 'Canada in 3D', '#canada', 'British Columbia'),
       ('Vermont in 3D (30 s)', 'Vermont in 3D', '#vermont', 'Vermont'),
       ('Lake Tahoe in 3D (30 s)', 'Lake Tahoe in 3D', '#laketahoe', 'Lake Tahoe'),
       ('The French Alps in 3D (30 s)', 'The French Alps in 3D', '#frenchalps', 'Savoie, France'),
       ('Pacific Northwest in 3D (30 s)', 'The Pacific Northwest in 3D', '#pnw', 'Washington'),
       ('Austria in 3D (30 s)', 'Austria in 3D', '#austria', 'Tyrol, Austria'),
       ('Quebec in 3D (30 s)', 'Quebec in 3D', '#quebec', 'Quebec'),
       ('The Midwest in 3D (30 s)', 'The Midwest in 3D', '#midwest', 'Michigan'),
       ('Pennsylvania to the Carolinas in 3D (30 s)', 'Pennsylvania to the Carolinas in 3D', '#eastcoast', 'Pennsylvania'),
       ('Colorado in 3D (30 s)', 'Colorado in 3D (second cut)', '#colorado', 'Colorado'),
       ('Utah in 3D (30 s)', 'Utah in 3D (second cut)', '#utah', 'Utah')]
for n, (f, t, tag, loc) in enumerate(REG, 1):
    p = put('05 Regional reels (30 s)', f'{O}/{f}.mp4', f'{n:02d} {t}.mp4')
    note = 'Second cut of a region already posted: post it a few weeks later or skip it.' if 'second' in t else ''
    post('reg', p, f'{t.replace(" (second cut)", "")}: every run, every lift, on a real 3D map. Which one is your home mountain?\n'
                   f'#skiing {tag} #skiwithme #skitok', loc, note)

# ---------------------------------------------------------------- 06 Tours and long videos
TOURS = [('Tour of New England in 3D (74 s)', '#newengland', 'Vermont'), ('Tour of the Rockies in 3D (74 s)', '#colorado', 'Colorado'),
         ('Tour of the Alps in 3D (74 s)', '#alps', 'The Alps'), ('Tour of the West Coast in 3D (74 s)', '#california', 'California'),
         ('Tour of powder country in 3D (74 s)', '#utah', 'Utah'), ('Tour of Canada in 3D (74 s)', '#canada', 'Canada'),
         ('Around the world in 3D (74 s)', '#skitrip', 'None')]
for n, (f, tag, loc) in enumerate(TOURS, 1):
    p = put('06 Tours and long videos', f'{O}/{f}.mp4', f'{n:02d} {f}.mp4')
    post('tour', p, f'{f.split(" (")[0]}. Sound on 🔊 Save it for your next trip.\n#skiing {tag} #skitrip #skiwithme',
         loc, 'Long video: best on YouTube Shorts, Facebook and Instagram; on TikTok it is fine too.')
for n, (f, cap) in enumerate([('Everything SkiWithMe does (63 s)', 'Everything SkiWithMe does, in one minute.'),
                              ('Whole app - the full tour (80 s)', 'The full tour of SkiWithMe: 3D maps, your crew, directions, forecast, stats and SOS.')], 8):
    p = put('06 Tours and long videos', f'{O}/{f}.mp4', f'{n:02d} {f}.mp4')
    post('tour', p, f'{cap}\n#skiing #skiapp #skiwithme', 'None', 'Good one to pin to the top of your profile.')

# ---------------------------------------------------------------- 07 Launch and whole app
p = put('07 Launch and whole app', f'{O}/Launch - 3, 2, 1.mp4', '01 Launch - 3, 2, 1 (day before launch).mp4')
post('launch', p, 'Going live in… 3, 2, 1. Tomorrow. 🏔️\n#skiing #skiapp #skiwithme', 'None', 'Post the day before the app goes live.')
p = put('07 Launch and whole app', f'{O}/Launch - Now live on the App Store and Google Play.mp4', '02 Launch - Now live.mp4')
post('launch', p, 'SkiWithMe is live on the App Store and Google Play. The 3D map of your mountain, your crew on it, and directions at your level. Free to download.\n#skiing #skiapp #skiwithme #skitok',
     'None', 'Post only once both store listings are live. Link in bio.')
p = put('07 Launch and whole app', f'{O}/Launch - 211 mountains in 3D.mp4', '03 Launch - 211 mountains in 3D.mp4')
post('launch', p, '211 mountains in 3D, and counting. Is yours on it?\n#skiing #skiapp #skiwithme', 'None', 'Ask people to comment which mountain to add next.')
p = put('07 Launch and whole app', f'{O}/Whole app - Everything SkiWithMe does in 30 seconds.mp4', '04 Whole app in 30 seconds.mp4')
post('launch', p, 'Everything SkiWithMe does, in 30 seconds.\n#skiing #skiapp #skiwithme', 'None', '')
p = put('07 Launch and whole app', f'{O}/Records from 211 mountains.mp4', '05 Records from 211 mountains.mp4')
post('launch', p, 'Records from 211 mountains: the biggest, the steepest, the most runs. Did your mountain make the list?\n#skiing #skitok #skiwithme', 'None', '')

# ---------------------------------------------------------------- 08 Mountain flyovers (9 s)
FLY = [('Stowe flyover (push in)', 'Stowe Mountain Resort', '#vermont'), ('Zermatt flyover (golden hour reveal)', 'Zermatt', '#zermatt'),
       ('Jackson Hole flyover (orbit)', 'Jackson Hole Mountain Resort', '#wyoming'), ('Vail flyover (push in)', 'Vail Mountain', '#colorado'),
       ('Whistler Blackcomb flyover (arc)', 'Whistler Blackcomb', '#whistler'), ('Mammoth flyover (reveal)', 'Mammoth Mountain', '#california'),
       ('Killington flyover (orbit)', 'Killington Resort', '#vermont'), ('Telluride flyover (dusk orbit)', 'Telluride Ski Resort', '#colorado'),
       ('Big Sky flyover (rise)', 'Big Sky Resort', '#montana'), ('Palisades Tahoe flyover (arc)', 'Palisades Tahoe', '#laketahoe'),
       ('Jay Peak flyover (dusk arc)', 'Jay Peak Resort', '#vermont')]
for n, (f, loc, tag) in enumerate(FLY, 1):
    p = put('08 Mountain flyovers (9 s)', f'{O}/{f}.mp4', f'{n:02d} {f}.mp4')
    post('fly', p, f'{loc.replace(" Mountain Resort", "").replace(" Resort", "").replace(" Ski", "")} in 3D. Every run, every lift. 🏔️\n#skiing {tag} #skiwithme', loc,
         'Short loop: works well as a quick filler post.')

# ---------------------------------------------------------------- 09 Story videos (15 s)
for f in sorted(os.listdir(f'{O}/feat15')):
    p = put('09 Story videos (15 s)', f'{O}/feat15/{f}', f)
    post('story', p, 'Story: add a link sticker to the app (or "link in bio").', 'Stowe Mountain Resort (optional)', '', story=True)
for f in sorted(os.listdir(f'{O}/teasers')):
    p = put('09 Story videos (15 s)', f'{O}/teasers/{f}', f)
    post('story', p, f'Story: add a poll "Skied here? Yes / Not yet".', f.replace('Story - ', '').replace('.mp4', ''), '', story=True)
for f in ['Story - a day at Stowe (66 s)', 'Story - the app we wanted on the mountain']:
    p = put('09 Story videos (15 s)', f'{O}/{f}.mp4', f'{f}.mp4')
    post('story', p, 'Story: longer than 60 s, so Instagram splits it into parts automatically.', 'Stowe Mountain Resort', '', story=True)

# ---------------------------------------------------------------- 10 On hold
for f in ['Offer - First 100 get a free week pass', 'Offer - only 100 free week passes', 'Offer - tag the friend who always gets lost']:
    put('10 ON HOLD - offer videos (not in the app yet)', f'{O}/{f}.mp4', f'{f}.mp4')

# ---------------------------------------------------------------- 11 Extras
for f in sorted(os.listdir(f'{O}/recut')):
    put('11 Extras/Short clips with the store ending', f'{O}/recut/{f}', f)
for f in os.listdir(O):
    if f.endswith('.zip') and not f.startswith('Your 16'):
        put('11 Extras/Picture posts', f'{O}/{f}', f)

# ================================================================ schedule
cats = {k: list(v) for k, v in feed.items()}
L = cats.pop('launch')
pin = cats['tour'].pop(); pin['note'] += ' Pin this one to the top of your profile.'
fixed = {0: [L[0]], 1: [L[1]], 2: [L[2]], 3: [pin]}
rest = L[3:]
cats['launch2'] = rest
# one sequence where every category is spread evenly: always take from the category furthest behind its share
seq, done = [], {k: 0 for k in cats}
tot = sum(len(v) for v in cats.values())
while len(seq) < tot:
    k = min((k for k in cats if done[k] < len(cats[k])), key=lambda k: ((done[k] + 0.5) / len(cats[k]), -len(cats[k])))
    seq.append(cats[k][done[k]]); done[k] += 1
# slots: an evening post every day from day 1, a midday post every other day, until the sequence runs out
slots = []
for d in range(1, 200):
    if d not in (1, 2, 3):
        slots.append(d)
    if d % 2 == 0:
        slots.append(d)
    if len(slots) >= len(seq):
        break
DAYS = max(slots[:len(seq)])
day_feed = {d: list(fixed.get(d, [])) for d in range(0, DAYS + 1)}
day_story = {d: [] for d in range(0, DAYS + 1)}
for d, x in zip(slots, seq):
    day_feed[d].append(x)
# stories: the answer the morning after its Guess, the rest spread on days without one
guess_days = sorted(d for d, ps in day_feed.items() if any('Guess ' in p['path'] for p in ps))
for d, a in zip(guess_days, stories['answer']):
    day_story[min(d + 1, DAYS)].append(a)
free = [d for d in range(1, DAYS + 1) if not day_story[d]]
step = max(1, len(free) // max(1, len(stories['story'])))
for d, s in zip(free[::step], stories['story']):
    day_story[d].append(s)

lines = ['SKIWITHME – POSTING SCHEDULE', '=' * 60, '',
         'HOW TO USE THIS', '-' * 60,
         'Day 0 is the day before the app goes live in both stores; Day 1 is launch day. If you start posting before launch,',
         'skip the three launch videos until launch week and move everything else up.',
         '',
         'Every feed video is 1080 x 1920, 60 fps, sound mixed to -14 LUFS. Post the same video to:',
         '  • TikTok  • Instagram Reels (also share to your Story)  • YouTube Shorts  • Facebook Reels',
         'Best time: early evening (about 6–8 pm Eastern), when skiers plan the next day. A second post on the same day goes',
         'out around midday.',
         '',
         'Captions: copy them as written. Instagram allows up to 5 hashtags, so each caption has 3–5.',
         'Location: "None" means leave it blank. For a mountain, pick the resort\'s own place tag in the app\'s location search.',
         'Music: the music is already in every video. Post with the original sound. Do not add a song from the app\'s library',
         '(it would play over ours).',
         'Link: put the App Store and Google Play links in your bio (a link page works) before Day 1.',
         'Guess the mountain: never put the answer in the caption, the location, the cover text or the first comment.',
         'Post the answer Story the next morning (the schedule shows it). Reply to guesses with "👀" or "close!" only.',
         'Covers: on Instagram, pick a cover frame with the title text showing (the first second or two).',
         '',
         'Folder numbers below are the folders in the download. Each file name also starts with a number in that folder.',
         '']
n_feed = n_story = 0
for d in range(0, DAYS + 1):
    if not day_feed[d] and not day_story[d]:
        continue
    lines += ['', f'DAY {d}' + (' (day before launch)' if d == 0 else ' (launch day)' if d == 1 else ''), '-' * 60]
    for k, p in enumerate(day_feed[d]):
        n_feed += 1
        lines += [f'{"Evening" if k == 0 else "Midday"} post: {p["path"]}  ({dur(p["path"])})',
                  'Caption:', *['    ' + c for c in p['cap'].split('\n')], f'Location: {p["loc"]}']
        if p['note']:
            lines.append(f'Note: {p["note"]}')
        lines.append('')
    for p in day_story[d]:
        n_story += 1
        lines += [f'Story: {p["path"]}  ({dur(p["path"])})', f'    {p["cap"]}', f'Location sticker: {p["loc"]}']
        if p['note']:
            lines.append(f'Note: {p["note"]}')
        lines.append('')
lines += ['', '=' * 60, 'NOT ON THE SCHEDULE', '-' * 60,
          '10 ON HOLD – offer videos: they promise "first 100 sign-ups get a free week pass". The app does not have that offer',
          'yet (today it gives one free day). Post them only once the offer really exists in the app.',
          '11 Extras: older short clips with the store ending, and picture posts (carousels, mountain-of-the-week posts,',
          'story stills). Use them as fillers on quiet days.', '',
          f'Totals: {n_feed} feed posts and {n_story} Stories over {DAYS} days.']
sched = '\n'.join(lines) + '\n'
open(f'{PKG}/POSTING SCHEDULE.txt', 'w').write(sched)
print(f'feed {n_feed}, stories {n_story}; missing {len(missing)}')
for m in missing:
    print('  missing', m)

# ================================================================ zips, one per category (videos are stored, not squeezed)
Z = f'{S}/package/zips'
if os.path.exists(Z):
    shutil.rmtree(Z)
os.makedirs(Z)
shutil.copy(f'{PKG}/POSTING SCHEDULE.txt', f'{Z}/POSTING SCHEDULE.txt')
for d in sorted(os.listdir(PKG)):
    if not os.path.isdir(f'{PKG}/{d}'):
        continue
    with zipfile.ZipFile(f'{Z}/SkiWithMe - {d}.zip', 'w', zipfile.ZIP_STORED) as z:
        z.write(f'{PKG}/POSTING SCHEDULE.txt', 'POSTING SCHEDULE.txt')
        for root, _, files in os.walk(f'{PKG}/{d}'):
            for f in sorted(files):
                z.write(f'{root}/{f}', os.path.relpath(f'{root}/{f}', PKG))
    print('zip', d, round(os.path.getsize(f'{Z}/SkiWithMe - {d}.zip') / 1e6), 'MB')
