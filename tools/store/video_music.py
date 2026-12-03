"""The store video's music: the owner's track (design/store/music.m4a, 17.6 s, cleared for use) fitted to the video
by repeating bars, so it still ends on its own last bar.

    python3 tools/store/video_music.py design/store/music.m4a design/store/.video/music.wav

The track: a quiet build, the drop at 9.693 s, a loud part whose bars are 1.924 s long (measured: the loudness repeats
best every 3.848 s, two bars), and a last bar from 15.465 s that rings out. The result (PARTS) plays one bar's length
of the quiet build twice, so the intro is a bar longer and the drop falls at 11.617 s, on the cut to the crew; then the loud part is played with
bars repeated to 8 loud bars, so the last bar starts at 27.01 s, where the video's end card comes in
(tools/store/video.mjs). Each join is lined up to the sample by matching the waveform, with a 30 ms cross-fade.
"""
import subprocess
import sys
import tempfile
import wave

import numpy as np

DROP, BAR = 9.693, 1.924
# (from, to) in the track, played one after another: one bar's length of the build twice, jumping back from 4.85 s, a
# quiet stretch between the build's two hits where the sound one bar earlier matches best (jumping back at a bar line
# cut the 5.4 s hit's ring short and played it again, which sounded like a stumble as the video enters the app); then
# the loud part's bars 1-3, 3, 2-3, 2-3 and the last bar to the end
JUMP = 4.85
PARTS = [(0, JUMP), (JUMP - BAR, DROP + 3 * BAR), (DROP + 2 * BAR, DROP + 3 * BAR),
         (DROP + BAR, DROP + 3 * BAR), (DROP + BAR, None)]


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

    ramp = np.linspace(0, 1, x)[:, None]

    def join(p, q):
        return np.concatenate([p[:-x], p[-x:] * (1 - ramp) + q[:x] * ramp, q[x:]])

    music, end = None, None
    for start, stop in PARTS:
        s0 = 0 if music is None else lined_up(end, start)
        piece = a[s0:int(stop * sr) + x] if stop is not None else a[s0:]
        music = piece if music is None else join(music, piece)
        end = stop
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(np.clip(music, -32768, 32767).astype(np.int16).tobytes())
    print(f'{out}: {len(music) / sr:.2f} s, drop at {DROP + BAR:.3f} s, last bar at {DROP + BAR + 8 * BAR:.2f} s')


if __name__ == '__main__':
    main(*sys.argv[1:3])
