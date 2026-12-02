"""The store video's music: the owner's track (design/store/music.m4a, 17.6 s, cleared for use) lengthened to the
video by repeating its loud part, two bars at a time, so it still ends on its own last bar.

    python3 tools/store/video_music.py design/store/music.m4a design/store/.video/music.wav

The track: a quiet build, the drop at 9.693 s, a loud part whose bars are 1.924 s long (measured: the loudness repeats
best every 3.848 s, two bars), and a last bar from 15.465 s that rings out. The result plays the track to the end of
its third loud bar, goes back two bars twice, then plays on to the end: 28.85 s, with the drop where it was and the
last bar at 27.01 s, where the video's end card comes in (tools/store/video.mjs). Each join is lined up to the sample
by matching the waveform, with a 30 ms cross-fade.
"""
import subprocess
import sys
import tempfile
import wave

import numpy as np

DROP, BAR = 9.693, 1.924


def load(path):
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ar', '48000', '-ac', '2', tmp.name], check=True)
        with wave.open(tmp.name) as w:
            return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32)


def main(src, out):
    sr, a = load(src)
    x = int(0.03 * sr)

    def lined_up(at, back):
        """Where to jump back to from `at` (seconds), within 30 ms of `back`, so the waveforms match best."""
        ref = a[int(at * sr) - x * 4:int(at * sr)].mean(1)
        best, off = -2, 0
        for o in range(-int(0.03 * sr), int(0.03 * sr)):
            s = int(back * sr) + o
            c = a[s - x * 4:s].mean(1)
            v = float(np.dot(ref, c) / (np.linalg.norm(ref) * np.linalg.norm(c) + 1e-9))
            if v > best:
                best, off = v, o
        return int(back * sr) + off

    cut, back = DROP + 3 * BAR, DROP + BAR
    j = lined_up(cut, back)
    head, loop, tail = a[:int(cut * sr) + x], a[j:int(cut * sr) + x], a[j:]
    ramp = np.linspace(0, 1, x)[:, None]

    def join(p, q):
        return np.concatenate([p[:-x], p[-x:] * (1 - ramp) + q[:x] * ramp, q[x:]])

    music = join(join(join(head, loop), loop), tail)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(np.clip(music, -32768, 32767).astype(np.int16).tobytes())
    print(f'{out}: {len(music) / sr:.2f} s, drop at {DROP} s, last bar at {cut + 3 * (cut - back):.2f} s')


if __name__ == '__main__':
    main(*sys.argv[1:3])
