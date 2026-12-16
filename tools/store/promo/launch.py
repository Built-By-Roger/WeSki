#!/usr/bin/env python3
"""The launch videos of December 2026 (docs/promo-launch/README.md), cut from footage of the real app: crew shots from
crewcam.mjs, flyovers from fly.mjs, the globe from globecam.mjs. Every cut lands on a bar of the owner's music
(store-30s: 124.75 beats a minute, a bar is 1.924 s, the drop at 11.62 s; flyover-80s for the film).

  PW_CHROMIUM=/opt/pw-browsers/chromium python3 tools/store/promo/launch.py 02|03|01 [--clips DIR] [--crew DIR] [--out DIR]

--crew is where crewcam.mjs wrote its shots (design/store/.crew), --clips where the flyovers and the globe are. The
titles and the end card are made fresh each time (text.mjs, card.mjs); the finished file is
<out>/SWM_<nn>_<Name>_<len>_9x16_v01.mp4."""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BAR = 1.924
GUIDE = 'SkiWithMe is a guide. Always follow the resort’s signs, closures and ski patrol.'
here = os.path.dirname(os.path.abspath(__file__))
a = argparse.ArgumentParser()
a.add_argument('video'); a.add_argument('files', nargs='*'); a.add_argument('--clips', default='design/store/.promo-launch/clips')
a.add_argument('--crew', default='design/store/.crew'); a.add_argument('--out', default='design/store/.promo-launch/out')
a.add_argument('--work', default='design/store/.promo-launch/work')
o = a.parse_args()
os.makedirs(o.out, exist_ok=True)
jobs = []


def text(name, secs, *x):
    d = f'{o.work}/{o.video}/{name}'
    jobs.append(['node', f'{here}/text.mjs', '--out', d, '--secs', f'{secs:.2f}', *x])
    return d


def card(name, secs, *x):
    d = f'{o.work}/{o.video}/{name}'
    jobs.append(['node', f'{here}/card.mjs', '--out', d, '--secs', f'{secs:.2f}', *x])
    return d


# The owner's decision (15 December 2026): every video uses only flyover-80s, the shorts a section of it. It has no
# steady beat; its hits (sharp rises, measured on the waveform) are at 6.13, 18.19, 34.19, 59.75 and 76.51 s, the
# strongest at 6.13, 59.75 and 76.51. The 59.75 one is a swell that reaches full level at about 60.25 s: each video
# starts the track where its own big moment lands on that crest.
TRACK, HIT = 'design/promo/music/flyover-80s.m4a', 60.25


def track80(target, length, hit=HIT):
    """The section of flyover-80s that puts `hit` at `target` seconds into a video `length` long."""
    start = round(hit - target, 3)
    assert start >= 0 and start + length <= 80.0, (start, length)
    return [{'src': TRACK, 'from': start, 'secs': length}]


def crew(n): return f'{o.crew}/{n}'
def clip(n): return f'{o.clips}/{n}'
def frame(t): return round(t * 30)   # a frame of the 30 fps footage at t seconds


def build(name, recipe):
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda j: subprocess.run(j, stdout=subprocess.DEVNULL), jobs):
            r.check_returncode()
    recipe['out'] = f'{o.out}/{name}'
    p = f'{o.work}/{o.video}/recipe.json'
    json.dump(recipe, open(p, 'w'), indent=1)
    subprocess.run(['python3', f'{here}/montage.py', p], check=True)
    level(recipe['out'])


def level(f, target=-14.0):
    """A second loudness pass: measure the finished file and set its gain so it plays at -14 LUFS (one-pass loudnorm
    lands anywhere from -13 to -15.5 on these short cuts), with a limiter at -1 dBTP; the picture is copied as it is."""
    def measure(x):
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', x, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        tail = r[r.rindex('Summary:'):]
        return float(tail.split(' I:')[1].split('LUFS')[0])
    i = measure(f)
    if abs(i - target) < 0.3:
        return
    tmp = f + '.tmp.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-c:v', 'copy', '-af', f'volume={target - i:.2f}dB,alimiter=limit=0.89:level=false',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, f)
    print(f'{f}: loudness {i:.1f} -> {measure(f):.1f} LUFS')


if o.video == 'level':
    # set the loudness of finished files again: launch.py level <file.mp4> ...
    for f in o.files:
        level(f)
elif o.video in ('02', '03'):
    raise SystemExit('the round-1 cuts 02 and 03 are replaced by V02 and V03 (flyover-80s only)')
elif o.video == 'V02':
    # Round 2, V02 Where Are You? (15 s). find-your-friends: its bar measures about 2.25 s and its drop hits at 10.0 s
    # in the track; started at 1.0 s, the drop lands at 9.0 s, where the friends converge. Cuts on its bars.
    F = 2.25
    L = 15.0
    end = L - 5.5 * F + 0.3
    layers = [
        {'src': text('t1', F - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Which *lift?*'), 'at': 0.08},
        {'src': text('t2', F - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'The *other* one.'), 'at': F + 0.04},
        {'src': text('t3', F - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Friends choose *to share.*'), 'at': 2 * F + 0.04},
        {'src': text('t4', F - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Meet *here.*'), 'at': 3 * F + 0.04},
        {'src': text('t5', 1.5 * F - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'See you *there.*'), 'at': 4 * F + 0.04},
    ]
    build('SWM_V02_WhereAreYou_15s_9x16_v03.mp4', {
        'music': track80(9.0, L), 'fade_in': 0.4, 'fade': 0.6,
        'clips': [
            {'src': crew('stowe-group'), 'secs': F},
            {'src': crew('stowe-friend'), 'from': 2, 'secs': F},
            {'src': crew('stowe-appear'), 'from': 128, 'secs': F},
            {'src': crew('stowe-meet'), 'from': 12, 'secs': F},
            {'src': crew('stowe-meet'), 'from': 258, 'secs': 1.5 * F},
            {'src': card('card', end, '--kind', 'end', '--big', 'Join a group *free.*', '--line', GUIDE), 'secs': end, 'xf': 0.3},
        ],
        'layers': layers})
elif o.video in ('V08', 'V08S'):
    # Round 2, V08 The Mountain in Your Pocket (30 s, store-30s from 0: drop 11.62) and V08S (15 s, from 3.848 s: drop
    # 7.772). Park City. Cut points are the music's bar lines counted from the drop (1.924 s a bar).
    full = o.video == 'V08'
    drop = 11.62 if full else 7.772
    g = lambda n: round(drop + n * BAR, 3)          # the bar line n bars from the drop
    if full:
        cuts = [0, g(-5), g(-3), g(-1), g(0), g(2), g(4), g(6), 27.5, 30.0]
        shots = [('crew', 'park-city-group', 0), ('clip', 'park-city-push', 0), ('crew', 'park-city-appear', 118),
                 ('crew', 'park-city-meet', 14), ('crew', 'park-city-meet', 240), ('crew', 'park-city-forecast', 10),
                 ('crew', 'park-city-day-replay', 45), ('clip', 'park-city-rise', 40)]
        words = ['Four friends. *Three lifts.*', 'Free *3D maps.*', 'Friends choose *to share.*', 'Lunch *here?*',
                 'See you *at noon.*', 'Tomorrow *too?*', 'Replay past days *with a pass.*', 'Now on the *App Store* and *Google Play.*']
    else:
        cuts = [0, g(-3), g(-1), g(0), g(1.5), g(2.5), 15.0]
        shots = [('crew', 'park-city-group', 0), ('crew', 'park-city-orbit', 0), ('crew', 'park-city-meet', 14),
                 ('crew', 'park-city-meet', 270), ('crew', 'park-city-crewscreen', 0)]
        words = ['Four friends. *Three lifts.*', 'Free *3D maps.*', 'Lunch *here?*', 'See you *there.*', 'Now on *both stores.*']
    clips, layers = [], []
    for k, (kind, name, frm) in enumerate(shots):
        secs = cuts[k + 1] - cuts[k]
        clips.append({'src': crew(name) if kind == 'crew' else clip(name), 'from': frm, 'secs': secs})
        layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', 'top', '--text', words[k]), 'at': cuts[k] + 0.04})
    end = cuts[-1] - cuts[-2] + 0.3
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Join a group *free.*', '--line', GUIDE), 'secs': end, 'xf': 0.3})
    L = cuts[-1]
    build(f'SWM_{o.video}_MountainInYourPocket_{int(L)}s_9x16_v02.mp4', {
        'music': track80(drop, L), 'fade_in': 0.4, 'fade': 0.6,
        'clips': clips, 'layers': layers})
elif o.video == 'V03':
    # Round 2, V03 Explore the Mountain (15 s, store-30s from 3.848 s: the drop at 7.772 s). Jackson Hole, Zermatt,
    # Niseko, then the app's own map of Niseko. The counter says "over 1,300" (the live list is 1,331 today).
    drop = 7.772
    g = lambda n: round(drop + n * BAR, 3)
    cuts = [0, g(-2), g(0), g(2), g(2.5), 15.0]
    layers = [
        {'src': text('t1', cuts[1] - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'This is a *ski map.*'), 'at': 0.04},
        {'src': text('t2', cuts[2] - cuts[1] - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Built from *real terrain.*'), 'at': cuts[1] + 0.04},
        {'src': text('t3', cuts[4] - cuts[2] - 0.05, '--style', 'count', '--pos', 'top', '--kick', 'OVER', '--to', '1300',
                     '--count-secs', '1.2', '--text', 'mountains. *Free 3D maps.*'), 'at': cuts[2] + 0.04},
    ]
    end = cuts[5] - cuts[4] + 0.3
    build('SWM_V03_ExploreTheMountain_15s_9x16_v02.mp4', {
        'music': track80(drop, 15.0), 'fade_in': 0.4, 'fade': 0.6,
        'clips': [
            {'src': clip('jackson-hole-arc'), 'from': 60, 'secs': cuts[1]},
            {'src': clip('zermatt-reveal'), 'from': 0, 'secs': cuts[2] - cuts[1]},
            {'src': clip('niseko-united-rise'), 'from': 30, 'secs': cuts[3] - cuts[2]},
            {'src': crew('niseko-united-orbit'), 'from': 20, 'secs': cuts[4] - cuts[3]},
            {'src': card('card', end, '--kind', 'end', '--big', 'Find your *mountain.*', '--line', 'Free 3D maps of over 1,300 mountains.'), 'secs': end, 'xf': 0.3},
        ],
        'layers': layers})
elif o.video == 'V04':
    # Round 2, V04 Ski Your Level (20 s, store-30s from 0: the drop at 11.62 s lands on the route). Killington: Route
    # preferences set to blue, Directions from the top of the K-1 gondola to K-1 Lodge. Every step of that route is
    # blue (the app's Steps list says so), so "one blue route" is true; the caveat line stays editorial.
    g = lambda n: round(11.62 + n * BAR, 3)
    cuts = [0, g(-5), g(-3), g(0), g(2), g(3), 20.0]
    shots = [('killington-orbit', 0), ('killington-level-prefs', 6), ('killington-level', 0), ('killington-level', 175), ('killington-level', 290)]
    words = ['Blues *today?*', 'Choose *your level.*', 'A harder run may be *unavoidable.*', 'Here’s one *blue route.*', 'Pass *required.*']
    clips, layers = [], []
    for k, (name, frm) in enumerate(shots):
        secs = cuts[k + 1] - cuts[k]
        clips.append({'src': crew(name), 'from': frm, 'secs': secs})
        pos = '60%' if name == 'killington-level' and frm < 290 else 'top'      # under the route, clear of the directions bar
        layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', pos, '--text', words[k]), 'at': cuts[k] + 0.04})
    end = cuts[-1] - cuts[-2] + 0.3
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Ski *your level.*', '--line', GUIDE), 'secs': end, 'xf': 0.3})
    build('SWM_V04_SkiYourLevel_20s_9x16_v02.mp4', {
        'music': track80(11.62, 20.0), 'fade_in': 0.4, 'fade': 0.6, 'clips': clips, 'layers': layers})
elif o.video in ('V05', 'V06'):
    # Round 2, V05 Pick Your Powder Day and V06 Relive Your Day (15 s each, store-30s from 3.848 s: drop at 7.772 s).
    drop = 7.772
    g = lambda n: round(drop + n * BAR, 3)
    if o.video == 'V05':
        # Stowe, the real forecast of the recording day: the weekend columns, summit then base weather, the radar
        # playing, a day's hourly view with its best window
        cuts = [0, g(-2), g(0), g(1.5), g(2.5), 15.0]
        shots = [('stowe-fc-weekend', 0), ('stowe-weather', 0), ('stowe-radar', 6), ('stowe-fc-day', 0)]
        words = ['Saturday or *Sunday?*', 'Check *both elevations.*', 'See what’s *coming.*', 'Find the *best window.*']
        big, line, name = 'Pick *your day.*', 'Full forecast requires a pass.', 'SWM_V05_PickYourPowderDay_15s_9x16_v02.mp4'
    else:
        # Jay Peak, one tracked demo day: the live Stats tab (held), then the same day replayed from History.
        # Today's day and its replay are free; earlier days need a pass, hence "past days".
        cuts = [0, g(-2), g(0), g(2.5), 15.0]
        shots = [('jay-peak-day', 0), ('jay-peak-day', 62), ('jay-peak-day-replay', 45)]
        words = ['How many *runs?*', 'Today’s stats *are free.*', 'Replay past days *with a pass.*']
        big, line, name = 'Relive *your day.*', 'Today’s stats are free. A pass unlocks saved days and replays.', 'SWM_V06_ReliveYourDay_15s_9x16_v02.mp4'
    clips, layers = [], []
    for k, (nm, frm) in enumerate(shots):
        secs = cuts[k + 1] - cuts[k]
        clips.append({'src': crew(nm), 'from': frm, 'secs': secs})
        layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', '73%' if 'fc' in nm or 'weather' in nm or 'radar' in nm or nm == 'jay-peak-day' else 'top', '--text', words[k]), 'at': cuts[k] + 0.04})
    end = cuts[-1] - cuts[-2] + 0.3
    clips.append({'src': card('card', end, '--kind', 'end', '--big', big, '--line', line), 'secs': end, 'xf': 0.3})
    build(name, {'music': track80(drop, 15.0), 'fade_in': 0.4, 'fade': 0.6, 'clips': clips, 'layers': layers})
elif o.video == 'V07':
    # Round 2, V07 Bring the Crew (15 s). find-your-friends from 0: measured accents at 5.5 and 7.75 s and its drop at
    # 10.0 s (bars of about 2.25 s from 1.0 s); the price comes in at 7.75 and holds through the drop.
    cuts = [0, 3.25, 5.5, 7.75, 12.25, 15.0]
    shots = [('park-city-appear', 128), ('park-city-crewscreen', 20), ('park-city-group7', 0), ('park-city-group7', 68)]
    words = ['Who’s in *for winter?*', 'You + *three friends.*', 'One *Crew Season Pass.*', '*$44.99*/year. Renews annually.']
    clips, layers = [], []
    for k, (nm, frm) in enumerate(shots):
        secs = cuts[k + 1] - cuts[k]
        clips.append({'src': crew(nm), 'from': frm, 'secs': secs})
        extra = ['--sub', 'US price before tax.'] if k == 3 else []
        layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', 'top', '--text', words[k], *extra), 'at': cuts[k] + 0.04})
    end = cuts[-1] - cuts[-2] + 0.3
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Bring *the crew.*', '--line', 'Crew Season Pass: you and three friends. Location sharing is optional.'), 'secs': end, 'xf': 0.3})
    build('SWM_V07_BringTheCrew_15s_9x16_v02.mp4', {'music': track80(7.75, 15.0), 'fade_in': 0.4, 'fade': 0.6, 'clips': clips, 'layers': layers})
elif o.video == 'A5':
    # Style test v05 (the owner's order, 16 December), Stowe. 1-2: the chat at a pace a viewer can read (each friend's
    # message after their typing dots); Alex types a full message at a human pace, holds delete, types and sends "meet
    # up over here"; no replies yet. 3: in SkiWithMe Alex, standing between Mansfield Base Lodge and the FourRunner
    # Quad, drops a pin at the lift's base and makes it the meeting point. 4: out to everyone high on the mountain; the
    # replies come in as notification banners at the top (our own neutral design) and each friend sets off as they
    # reply. 5: ahead to the end: the three ski in, stop side by side at the pin and wave at Alex (the app's own wave).
    # 6: the end card. Real speed throughout (the story's clock jumps once, between 4 and 5). flyover-80s from its
    # start. Footage: chatstory.mjs a5-chat (its first 16.5 s; v06: the shorter "I'm at the bottom by the lift", which fits the field); crewcam.mjs story a5-pin, a5-arrive.
    W_ = f'{o.work}/A5'
    os.makedirs(W_, exist_ok=True)
    def phone3d(out, screen, secs, *x):
        if os.path.exists(f'{out}/0000.jpg') and not os.environ.get('REDO_PHONE'):
            return
        subprocess.run(['node', f'{here}/phone3d.mjs', '--screen', screen, '--bg', clip('stowe-drift-day'), '--bg-bright', '0.95',
                        '--vignette', '0.28', '--out', out, '--secs', str(secs), *x], check=True, stdout=subprocess.DEVNULL)
    phone3d(f'{W_}/chat1', crew('a5-chat') + '@0:16.5', 16.5, '--cam-z', '3.55', '--look-y', '-0.2', '--turn', '-0.12,0.08', '--bg-speed', '0.23')
    phone3d(f'{W_}/pin', crew('a5-pin'), 11.4, '--cam-z', '4.1', '--turn', '-0.16,0.06', '--bg-speed', '0.35')
    rows = [  # (start, source, first frame, cross-fade into it)
        (0.0, f'{W_}/chat1', 0, 0),
        (16.2, f'{W_}/pin', 0, 0.3),
        (27.5, crew('a5-arrive'), 60, 0.4),
        (37.3, None, 0, 0.4)]
    clips = []
    for k, (t0, src_, frm, xf) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0 + rows[k + 1][3]
        clips.append({'src': src_, 'from': frm, 'secs': secs, 'xf': xf, **({'soft': 6} if src_.endswith('-arrive') else {})})
    L = 41.0   # the end card holds 3.7 s (owner: a second longer, to read the name and the store badges)
    end = L - rows[-1][0]
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Now on the *App Store* and *Google Play.*', '--line', 'Free to download.', '--badge-h', '62', '--guide', GUIDE), 'secs': end, 'xf': 0.4})
    build('SWM_A1_StyleTest_41s_9x16_60fps_v06.mp4', {'music': [{'src': TRACK, 'from': 0.0, 'secs': L}], 'fade_in': 0.05, 'fade': 1.4, 'clips': clips, 'layers': []})
elif o.video == 'A4':
    # Style test v04 (the owner's story, 16 December), Stowe: the chat (reply typed and deleted); Alex opens SkiWithMe:
    # everyone far up Mansfield, he drops a pin at the bottom of the FourRunner Quad and makes it the meeting point; the
    # chat again ("see you there", "omw"); a low drift beside Maya skiing down; close on Maya: tapped, her rider waves;
    # low at the meeting point as all four arrive together; the end card. Real speed throughout (the story's clock
    # jumps between shots; within a shot nothing is sped up). flyover-80s from its start.
    v5 = o.video == 'A5'
    W_ = f'{o.work}/{o.video}'
    src = 'a5' if v5 else 'a4'
    os.makedirs(W_, exist_ok=True)
    def phone3d(out, screen, secs, *x):
        if os.path.exists(f'{out}/0000.jpg') and not os.environ.get('REDO_PHONE'):
            return
        subprocess.run(['node', f'{here}/phone3d.mjs', '--screen', screen, '--bg', clip('stowe-drift-day'), '--bg-bright', '0.95',
                        '--vignette', '0.28', '--out', out, '--secs', str(secs), *x], check=True, stdout=subprocess.DEVNULL)
    phone3d(f'{W_}/chat1', crew('a4-chat1'), 4.2, '--cam-z', '3.55', '--look-y', '-0.2', '--turn', '-0.1,0.05')
    phone3d(f'{W_}/pin', crew(f'{src}-pin'), 4.0, '--cam-z', '4.1', '--turn', '-0.16,0.06', '--bg-from', '90')
    phone3d(f'{W_}/chat2', crew('a4-chat2'), 2.5, '--cam-z', '3.55', '--look-y', '-0.24', '--turn', '0.08,-0.04', '--bg-from', '150')
    rows = [  # (start, source, first frame, words, delay, cross-fade into it)
        (0.0, f'{W_}/chat1', 0, None, 0, 0),
        (3.9, f'{W_}/pin', 0, None, 0, 0.3),
        (7.5 if v5 else 7.3, f'{W_}/chat2', 0, None, 0, 0.3),
        (9.4 if v5 else 9.3, crew(f'{src}-ski'), 20, None, 0, 0.4),
        (12.4 if v5 else 12.6, crew(f'{src}-wave'), 0, None, 0, 0.3),
        (14.6 if v5 else 14.8, crew(f'{src}-arrive'), 216 if v5 else 40, None, 0, 0.4),
        (19.2 if v5 else 18.6, None, 0, None, 0, 0.4)]
    clips, layers = [], []
    for k, (t0, src_, frm, words, delay, xf) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0 + rows[k + 1][5]
        clips.append({'src': src_, 'from': frm, 'secs': secs, 'xf': xf, **({'soft': 6} if src_.endswith(('-ski', '-arrive')) else {})})
    L = 21.6 if v5 else 21.0
    end = L - rows[-1][0]
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Now on the *App Store* and *Google Play.*', '--line', 'Free to download.', '--badge-h', '62', '--guide', GUIDE), 'secs': end, 'xf': 0.4})
    build('SWM_A1_StyleTest_22s_9x16_60fps_v05.mp4' if v5 else 'SWM_A1_StyleTest_21s_9x16_60fps_v04.mp4', {'music': [{'src': TRACK, 'from': 0.0, 'secs': L}], 'fade_in': 0.05, 'fade': 1.4, 'clips': clips, 'layers': layers})
elif o.video == 'A1c':
    # Style test v3 (controller, 16 December): as A1b, plus the push-in on the friends' name pills after the app opens,
    # the low pass from the other side (less of Jay Peak's yellow slow-zone fill) and a brighter, daylit background
    # behind the phone.
    W_ = f'{o.work}/A1c'
    os.makedirs(W_, exist_ok=True)
    phone3d = lambda out, screen, secs, *x: subprocess.run(['node', f'{here}/phone3d.mjs', '--screen', screen, '--bg', clip('jay-peak-rise'),
                                                            '--bg-bright', '0.95', '--vignette', '0.28', '--out', out, '--secs', str(secs), *x], check=True, stdout=subprocess.DEVNULL)
    if not os.path.exists(f'{W_}/phoneB/0000.jpg') or os.environ.get('REDO_PHONE'):
        phone3d(f'{W_}/phoneA', f"{crew('a1-chat')}@0:3.9,{crew('a1-watch')}@0:1.6", 5.1, '--turn', '-0.16,0.08', '--zoom-in', '0.7')
        phone3d(f'{W_}/phoneB', f"{crew('a1-watch')}@192:1.6,{crew('a1-watch')}@440:1.6", 3.0, '--turn', '0.22,-0.12', '--bg-from', '90')
    rows = [(0, f'{W_}/phoneA', 0, None, 0, 0), (5.1, crew('a1-push'), 0, None, 0, 0),
            (7.3, crew('a1-drift2'), 60, 'we’re on the other run', 0.4, 0), (10.4, f'{W_}/phoneB', 0, None, 0, 0.4), (13.0, None, 0, None, 0, 0)]
    clips, layers = [], []
    for k, (t0, src, frm, words, delay, xf) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0 + rows[k + 1][5]
        clips.append({'src': src, 'from': frm, 'secs': secs, 'xf': xf, **({'soft': 6} if 'drift' in src else {})})
        if words:
            layers.append({'src': text(f't{k}', secs - delay - 0.8, '--style', 'quiet', '--pos', '70%', '--text', words), 'at': t0 + delay})
    end = 15.0 - 13.0 + 0.4
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Now on the *App Store* and *Google Play.*', '--line', 'Free to download.', '--badge-h', '62', '--guide', GUIDE), 'secs': end, 'xf': 0.4})
    build('SWM_A1_StyleTest_15s_9x16_60fps_v03.mp4', {'music': [{'src': TRACK, 'from': 0.0, 'secs': 15.0}], 'fade_in': 0.05, 'fade': 1.2, 'clips': clips, 'layers': layers})
elif o.video == 'A1b':
    # Campaign A style test, second version (the owner's brief of 16 December): the group chat on the phone (their
    # messages come in; the viewer types a reply and deletes it), the phone opens SkiWithMe straight onto the map and
    # moves in to it; a low pass beside two of the friends rising to show both pairs on their neighbouring runs; the
    # phone again: Maya tapped (her rider waves, her card opens), then the pairs arriving at the lift; the end card.
    # Jay Peak, real speed, flyover-80s from its start. Footage: chat.mjs a1-chat; crewcam.mjs pairs a1-drift, a1-watch.
    W_ = f'{o.work}/A1b'
    os.makedirs(W_, exist_ok=True)
    phone3d = lambda out, screen, secs, *x: subprocess.run(['node', f'{here}/phone3d.mjs', '--screen', screen, '--bg', clip('style-orbit'),
                                                            '--out', out, '--secs', str(secs), *x], check=True, stdout=subprocess.DEVNULL)
    if not os.path.exists(f'{W_}/phoneA/0000.jpg') or os.environ.get('REDO_PHONE'):
        phone3d(f'{W_}/phoneA', f"{crew('a1-chat')}@0:3.9,{crew('a1-watch')}@0:2.0", 5.6, '--turn', '-0.16,0.08', '--zoom-in', '0.75')
        phone3d(f'{W_}/phoneB', f"{crew('a1-watch')}@192:1.7,{crew('a1-watch')}@440:1.8", 3.5, '--turn', '0.22,-0.12', '--bg-from', '60')
    rows = [(0, f'{W_}/phoneA', 0, None, 0), (5.6, crew('a1-drift'), 50, 'we’re on the other run', 0.4),
            (9.6, f'{W_}/phoneB', 0, None, 0), (12.6, None, 0, None, 0)]
    clips, layers = [], []
    for k, (t0, src, frm, words, delay) in enumerate(rows[:-1]):
        nxt = rows[k + 1][0]
        xf = 0 if k == 1 else 0.4                           # into the map: a cut on the move-in; elsewhere cross-fades
        secs = nxt - t0 + (0.4 if k != 0 else 0)
        clips.append({'src': src, 'from': frm, 'secs': secs, 'xf': (0.4 if k > 1 else 0), **({'soft': 6} if 'drift' in src else {})})
        if words:
            layers.append({'src': text(f't{k}', secs - delay - 0.8, '--style', 'quiet', '--pos', '70%', '--text', words), 'at': t0 + delay})
    end = 15.0 - 12.6
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Now on the *App Store* and *Google Play.*', '--line', 'Free to download.', '--badge-h', '62', '--guide', GUIDE), 'secs': end, 'xf': 0.4})
    build('SWM_A1_StyleTest_15s_9x16_60fps_v02.mp4', {'music': [{'src': TRACK, 'from': 0.0, 'secs': 15.0}], 'fade_in': 0.05, 'fade': 1.2, 'clips': clips, 'layers': layers})
elif o.video == 'A1':
    # Campaign A style test (15 s, Jay Peak, docs/promo-launch/campaigns.md): a low pass behind Maya down a run, a
    # glide up beside the Flyer's chairs, the 3D phone with the crew on the map, a golden orbit, the end card.
    # flyover-80s from its start: its first swell (6.13 s) brings in the phone. 60 fps; real speed throughout.
    rows = [(0, crew('style-skim'), 12, 'Where’d everyone go?', 0.5), (3.0, crew('style-lift'), 0, 'Anyone at the top yet?', 0.4),
            (6.13, f'{o.work}/A1/phone', 0, 'Found you.', 1.2), (10.2, clip('style-orbit'), 20, None, 0), (12.5, None, 0, None, 0)]
    clips, layers = [], []
    for k, (t0, src, frm, words, delay) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0 + 0.5           # each shot runs half a second into the next one's cross-fade
        clips.append({'src': src, 'from': frm, 'secs': secs, 'xf': 0.5 if k else 0, **({'soft': 7} if 'phone' not in src else {})})
        if words:
            layers.append({'src': text(f't{k}', secs - delay - 0.6, '--style', 'quiet', '--pos', '85%' if 'phone' in src else '68%', '--text', words), 'at': t0 + delay})
    end = 15.0 - 12.5
    clips.append({'src': card('card', end, '--kind', 'end', '--big', 'Now on the *App Store* and *Google Play.*', '--line', GUIDE), 'secs': end, 'xf': 0.5})
    build('SWM_A1_StyleTest_15s_9x16_60fps_v01.mp4', {'music': [{'src': TRACK, 'from': 0.0, 'secs': 15.0}], 'fade_in': 0.05, 'fade': 1.2, 'grade': True, 'clips': clips, 'layers': layers})
elif o.video in ('V09', 'V10'):
    # Round 2, V09 App Store preview (886 x 1920, iPhone, Stowe) and V10 Google Play preview (1080 x 1920, Android,
    # Jay Peak), 30 s. Only the app: no end card, no badges, prices or phone frame; the list's short titles only.
    # Captured by crewcam.mjs --device iphone|android. flyover-80s with its crest on the dots at 11.6 s.
    tag = o.video.lower()
    rows = [(0, 'globe', 0, 'Explore *in 3D.*'), (3.9, 'tilt', 0, 'See *the terrain.*'), (7.8, 'crew', 0, 'Sharing *is optional.*'),
            (11.6, 'dots', 0, 'Friends *on the map.*'), (15.5, 'friend', 0, 'Demo *group.*'), (19.3, 'weather', 0, 'Mountain *weather.*'),
            (23.2, 'stats', 0, 'Today’s runs *and vertical.*'), (27.0, 'end', 0, None), (30.0, None, 0, None)]
    clips, layers = [], []
    for k, (t0, nm, frm, words) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0
        clips.append({'src': crew(f'{tag}-{nm}'), 'from': frm, 'secs': secs})
        if words:
            low = nm in ('globe', 'crew', 'friend', 'weather', 'stats')
            layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', '76%' if low else 'top', '--text', words), 'at': t0 + 0.04})
    name = 'SWM_V09_AppStorePreview_30s_886x1920_v01.mp4' if o.video == 'V09' else 'SWM_V10_GooglePlayPreview_30s_9x16_v01.mp4'
    build(name, {'music': track80(11.6, 30.0), 'fade_in': 0.4, 'fade': 1.0, 'clips': clips, 'layers': layers})
elif o.video == 'V01':
    # Round 2, V01 Your Mountain. Your Crew. (80 s, internal extended master). flyover-80s whole, from 0. No steady
    # beat to cut on (see V01S): the cuts follow the list's times.
    rows = [
        (0, crew('jay-peak-group'), 0, 1, 'Where’s *everyone?*'),
        (3, crew('jay-peak-appear'), 60, 1, 'There *you are.*'),
        (7, clip('jay-peak-rise'), 0, 1, 'Meet *SkiWithMe.*'),
        (11, crew('zermatt-globe'), 0, 0.96, 'Over *1,300* mountains.'),
        (16, clip('zermatt-orbit'), 0, 1, 'Real terrain *in 3D.*'),
        (21, crew('zermatt-orbit'), 0, 1, 'Free *to explore.*'),
        (25, crew('jay-peak-crewscreen'), 0, 1, 'Create *with a pass.*'),
        (29, crew('jay-peak-follow'), 30, 1, 'Friends choose *to share.*'),
        (34, crew('jay-peak-meet'), 12, 1, 'Lunch *at one?*'),
        (38, crew('jay-peak-meet'), 210, 1, 'One spot *for everyone.*'),
        (43, crew('jay-peak-level-prefs'), 26, 1, 'Pick *your level.*'),
        (45, crew('jay-peak-level'), 40, 1, None),
        (49, crew('jay-peak-forecast2'), 0, 1, 'Which day *looks better?*'),
        (54, crew('jay-peak-radar'), 6, 1, 'Watch *the forecast.*'),
        (58, crew('jay-peak-look'), 10, 1, 'Who wore it *best?*'),
        (63, crew('jay-peak-day'), 0, 1, 'Count *the runs.*'),
        (68, crew('jay-peak-day-replay'), 45, 1, 'Replay past days *with a pass.*'),
        (73, clip('jay-peak-reveal-golden'), 60, 1, 'Same crew *tomorrow?*'),
        (77, None, 0, 1, None)]
    clips, layers = [], []
    for k, (t0, src, frm, sp, words) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0
        clips.append({'src': src, 'from': frm, 'secs': secs, 'speed': sp})
        if words:
            span = rows[k + 2][0] - t0 if src.endswith('level-prefs') else secs      # the level title runs over both shots
            low = any(x in src for x in ('globe', 'forecast', 'radar', 'look')) or src.endswith('jay-peak-day')
            layers.append({'src': text(f't{k}', span - 0.1, '--style', 'punch', '--pos', '73%' if low else 'top', '--text', words), 'at': t0 + 0.04})
    clips.append({'src': card('card', 3.3, '--kind', 'end', '--big', 'Join a group *free.*', '--line', GUIDE), 'secs': 3.3, 'xf': 0.3})
    build('SWM_V01_YourMountainYourCrew_80s_9x16_v02.mp4', {'music': [{'src': 'design/promo/music/flyover-80s.m4a', 'from': 0, 'secs': 80.0}], 'fade': 0.05, 'clips': clips, 'layers': layers})
elif o.video == 'V01S':
    # Round 2, V01S Your Mountain. Your Crew. (60 s, social). flyover-80s fitted to 60 s with its own ending kept
    # (fitmusic.py, the owner's rule for that track). The track has no steady beat to measure (it is a cinematic
    # swell), so the cuts follow the list's times; its swells at about 6 s and 18 s carry the fourth friend's dot and
    # the Zermatt reveal.
    import sys
    sys.path.insert(0, here)
    from fitmusic import fit
    os.makedirs(f'{o.work}/{o.video}', exist_ok=True)
    wav = f'{o.work}/{o.video}/music-60.wav'
    fit(60.0, wav)
    rows = [  # (start, shot dir, first frame, speed, title)
        (0, crew('jay-peak-group'), 0, 1, 'Where’s *everyone?*'),
        (3, crew('jay-peak-appear'), 60, 1, 'There *you are.*'),
        (7, clip('jay-peak-rise'), 0, 1, 'Meet *SkiWithMe.*'),
        (11, crew('zermatt-globe'), 0, 0.96, 'Over *1,300* mountains.'),
        (16, clip('zermatt-orbit'), 0, 1, 'Real terrain *in 3D.*'),
        (21, crew('zermatt-orbit'), 0, 1, 'Free *to explore.*'),
        (25, crew('jay-peak-crewscreen'), 0, 1, 'Create *with a pass.*'),
        (29, crew('jay-peak-follow'), 30, 1, 'Friends choose *to share.*'),
        (34, crew('jay-peak-meet'), 12, 1, 'Lunch *at one?*'),
        (38, crew('jay-peak-meet'), 210, 1, 'See you *there.*'),
        (43, crew('jay-peak-forecast'), 0, 1, 'Tomorrow *too?*'),
        (48, crew('jay-peak-day'), 0, 1, 'Today’s *tally.*'),
        (52, crew('jay-peak-day-replay'), 45, 1, 'Replay past days *with a pass.*'),
        (57, None, 0, 1, None)]
    clips, layers = [], []
    for k, (t0, src, frm, sp, words) in enumerate(rows[:-1]):
        secs = rows[k + 1][0] - t0
        clips.append({'src': src, 'from': frm, 'secs': secs, 'speed': sp})
        low = any(x in src for x in ('globe', 'forecast')) or src.endswith('jay-peak-day')
        layers.append({'src': text(f't{k}', secs - 0.1, '--style', 'punch', '--pos', '73%' if low else 'top', '--text', words), 'at': t0 + 0.04})
    clips.append({'src': card('card', 3.3, '--kind', 'end', '--big', 'Join a group *free.*', '--line', GUIDE), 'secs': 3.3, 'xf': 0.3})
    build('SWM_V01S_YourMountainYourCrew_60s_9x16_v02.mp4', {'music': wav, 'fade': 0.05, 'clips': clips, 'layers': layers})
else:
    raise SystemExit(f'no recipe for video {o.video}')
