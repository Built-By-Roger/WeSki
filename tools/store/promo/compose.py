#!/usr/bin/env python3
"""Join promo segments (folders of 1080 x 1920 JPEG frames from fly.mjs and card.mjs) into one social video with the
owner's music.

    python3 tools/store/promo/compose.py <out.mp4> <music.wav|m4a> <seg dir> [<seg dir> ...] [--xf 0.4] [--cut 2]
        [--music-start 0] [--fade 0.6]

Segments join with a cross-fade of --xf seconds (0 for hard cuts); --cut N makes the join before segment N (1-based)
a hard cut, for a cut on the music's beat. The music starts at --music-start seconds into the file, is trimmed to the
video's length and fades out over its last --fade seconds. H.264 high profile, yuv420p, 60 fps, AAC 192 kb/s stereo
48 kHz: what Instagram, TikTok, YouTube Shorts and Facebook take.
"""
import json
import os
import subprocess
import sys

FPS = int(os.environ.get('PROMO_FPS', 60))   # the finished video; each folder is read at its own rate (fps.txt / shot.json)


def seg_fps(d):
    try:
        return float(open(os.path.join(d, 'fps.txt')).read())
    except OSError:
        pass
    try:
        return float(json.load(open(os.path.join(d, 'shot.json'))).get('fps', 30))
    except (OSError, ValueError):
        return 30.0


def main(argv):
    opts = {'--xf': '0.4', '--music-start': '0', '--fade': '0.6'}
    cuts, rest = set(), []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in opts:
            opts[a] = argv[i + 1]; i += 2
        elif a == '--cut':
            cuts.add(int(argv[i + 1])); i += 2
        else:
            rest.append(a); i += 1
    out, music, segs = rest[0], rest[1], rest[2:]
    xf = float(opts['--xf'])
    rates = [seg_fps(s) for s in segs]
    counts = [round(len([f for f in os.listdir(s) if f.endswith('.jpg')]) / r * FPS) for s, r in zip(segs, rates)]  # in output frames
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for s, r in zip(segs, rates):
        cmd += ['-framerate', str(r), '-i', os.path.join(s, '%04d.jpg')]
    cmd += ['-ss', opts['--music-start'], '-i', music]
    # the cross-fades, one after another; a hard cut is a plain join
    parts = [f'[{n}:v]fps={FPS},settb=1/{FPS}[s{n}]' for n in range(len(segs))]
    label, length = '[s0]', counts[0] / FPS
    for n in range(1, len(segs)):
        hard = (n + 1) in cuts or xf <= 0
        nxt = f'[s{n}]'
        o = f'[v{n}]'
        if hard:
            parts.append(f'{label}{nxt}concat=n=2:v=1:a=0{o}')
            length += counts[n] / FPS
        else:
            parts.append(f'{label}{nxt}xfade=transition=fade:duration={xf}:offset={length - xf:.4f},fps={FPS},settb=1/{FPS}{o}')
            length += counts[n] / FPS - xf
        label = o
    fade = float(opts['--fade'])
    a = len(segs)
    parts.append(f'[{a}:a]atrim=0:{length:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={max(0, length - fade):.3f}:d={fade},'
                 f'aformat=sample_rates=48000:channel_layouts=stereo[a]')
    vout = label
    parts.append(f'{vout}format=yuv420p,setsar=1,scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv[v]')  # BT.709, as phones expect
    cmd += ['-filter_complex', ';'.join(parts), '-map', '[v]', '-map', '[a]', '-r', str(FPS),
            '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', 
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{length:.3f}', out]
    subprocess.run(cmd, check=True)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', out], capture_output=True, text=True)
    print(f'{out}: {float(json.loads(probe.stdout)["format"]["duration"]):.2f} s')


if __name__ == '__main__':
    main(sys.argv[1:])
