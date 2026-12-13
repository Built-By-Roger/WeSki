#!/usr/bin/env python3
"""Fits the owner's 80 s flyover track (design/promo/music/flyover-80s.m4a) to a video of any length, keeping its own
ending: the track plays from its start, then cross-fades (0.6 s) into its ending (the last whoosh, the calm, the final
swell and fade, about 7 to 10 s) at the point where the two sides sound most alike, lined up to the sample.

  python3 tools/store/promo/fitmusic.py <seconds> <out.wav> [track]

The owner asked for this track in place of the store track (2026-12-12): its ending is kept whole on every video."""
import os, subprocess, sys, wave
import numpy as np

SR, XF = 48000, 0.6
TRACK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../design/promo/music/flyover-80s.m4a')
ENDING = (70.0, 73.7)   # where the ending may start: after this the last whoosh (73.8 s) and final swell (76.3 s) follow


def fit(L, out, track=TRACK):
    st = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', track, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                                      capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    tot, mono, n = len(st) / SR, st.mean(1), int(XF * SR)
    h, N = 480, 8192
    win, f = np.hanning(N), np.fft.rfftfreq(N, 1 / SR)
    edges = np.geomspace(90, 8000, 30)

    def feat(t):   # the sound around t: 30 bands, 11 moments over 0.2 s
        i, rows = int(t * SR), []
        for k in range(-10, 11, 2):
            S = np.abs(np.fft.rfft(mono[i + k * h - N // 2:i + k * h + N // 2] * win))
            rows.append(np.log([S[(f >= a) & (f < b)].mean() + 1e-5 for a, b in zip(edges, edges[1:])]))
        return np.array(rows)

    if L >= tot - 0.05:
        y = st[:int(L * SR)]
    else:
        best = None
        for s in np.arange(ENDING[0], ENDING[1], 0.02):
            j = L - (tot - s) + XF
            if j < 2.5:
                continue
            d = np.sqrt(((feat(j - XF / 2) - feat(s + XF / 2)) ** 2).mean())
            if best is None or d < best[0]:
                best = (d, s, j)
        if best is None:
            sys.exit(f'{L} s is too short to keep the ending')
        d, s, j = best
        jb = int(j * SR); ref = mono[jb - n:jb]; bd = (-9, 0)
        for dd in range(-1440, 1441, 2):   # line the waves up (within 30 ms) so the blend loses no bass
            a = int(s * SR) + dd; c = mono[a:a + n]
            r = (ref * c).sum() / np.sqrt((ref ** 2).sum() * (c ** 2).sum() + 1e-12)
            if r > bd[0]:
                bd = (r, dd)
        a = int(s * SR) + bd[1]
        fi = np.linspace(0, 1, n)[:, None]
        head, tail = st[:jb].copy(), st[a:].copy()
        head[-n:] *= 1 - fi; tail[:n] *= fi
        y = np.zeros((len(head) + len(tail) - n, 2)); y[:len(head)] += head; y[len(head) - n:] += tail
        print(f'music {L:.2f} s: start to {j:.2f} s, then the ending from {a / SR:.2f} s (match {d:.2f})')
    ls = int(round(L * SR)); y = y[:ls]
    if len(y) < ls:
        y = np.vstack([y, np.zeros((ls - len(y), 2))])
    w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()); w.close()


if __name__ == '__main__':
    fit(float(sys.argv[1]), sys.argv[2], *sys.argv[3:4])
