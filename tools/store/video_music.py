"""The store video's music, made from scratch by this script (no recording or sample is used, so nothing needs
clearing), written to the video's own timeline:

    python3 tools/store/video_music.py design/store/.video/music.wav

Tempo 124.75 beats a minute, so a bar is BAR = 1.924 s and bar lines fall at 0.073 + k * BAR, the same grid the video's
scenes are cut to (tools/store/video.mjs): the group screen at bar 4 (7.77 s), the hard cut to the crew at bar 6
(11.617 s, the drop), directions at bar 8, the ski day half way through bar 11, the logo card at bar 14 (27.01 s).

    bars 0-1   the globe: soft chords and a gentle pluck
    bars 2-3   the dive: a whoosh into the clouds, the beat comes in softly as the map appears
    bars 4-5   the group: the beat, filtered, rising; a riser and a snare roll into the drop
    bars 6-13  the drop on the cut to the crew: kick, clap, bass, wide chords that pump with the kick, a lead hook
    bar 14-    the logo: one last chord rings out and fades by the end (29.8 s)

Chords: A minor, F, C, G, one a bar. Everything is synthesised here with numpy: band-limited saws, noise, sine kicks,
filters and reverb by FFT. The output is 48 kHz stereo; the video's compose step evens out the loudness.
"""
import sys
import wave

import numpy as np

SR = 48000
BAR = 1.924
BEAT = BAR / 4
T0 = 0.073                 # the first bar line
LENGTH = 29.8
N = int(LENGTH * SR)
rng = np.random.default_rng(7)

CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am, F, C, G (MIDI notes, around middle C)
ROOTS = [33, 29, 36, 31]
DROP_BAR, END_BAR = 6, 14


def bar_t(k, beat=0.0):
    return T0 + k * BAR + beat * BEAT


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(f, n, phase=0.0):
    """Band-limited saw (PolyBLEP), so high notes do not alias."""
    dt = f / SR
    p = (phase + dt * np.arange(n)) % 1.0
    y = 2 * p - 1
    a = p < dt
    t = p[a] / dt
    y[a] -= t + t - t * t - 1
    b = p > 1 - dt
    t = (p[b] - 1) / dt
    y[b] -= t * t + t + t + 1
    return y


def _shape(x, g):
    X = np.fft.rfft(x, axis=0)
    return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), n=x.shape[0], axis=0)


def lowpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    """Attack, decay to sustain s, held for `hold` seconds (default: all of n), then a release."""
    t = np.arange(n) / SR
    hold = n / SR if hold is None else hold
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = t > hold
    e[rel] *= np.exp(-(t[rel] - hold) / max(r, 1e-4))
    return e


class Bus:
    def __init__(self):
        self.x = np.zeros((N + SR * 4, 2))

    def add(self, t, sig, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= N:
            return
        if sig.ndim == 1:
            sig = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * np.sqrt(2)
        j = min(i + len(sig), len(self.x))
        self.x[max(i, 0):j] += sig[max(0, -i):j - i] * gain


def reverb(x, seconds=2.2, wet=0.25, tone=5000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t / (seconds / 6.9))[:, None]
    ir = lowpass(ir, tone)
    ir[: int(0.012 * SR)] = 0          # a little pre-delay
    ir /= np.sqrt((ir ** 2).sum(0))
    size = 1 << (len(x) + n - 1).bit_length()
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[: len(x)]
    return x * (1 - wet) + out * wet


def delay(x, seconds, feedback=0.35, mix=0.3):
    """Echoes that bounce left and right."""
    d = int(seconds * SR)
    out = x.copy()
    tap = x
    for k in range(5):
        tap = np.roll(tap, d, axis=0)
        tap[:d] = 0
        tap = tap[:, ::-1]
        out = out + tap * mix * feedback ** k
    return out


# ---------- instruments

def kick(level=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    y += 0.25 * lowpass(rng.standard_normal(n), 4000) * np.exp(-t / 0.004)
    return np.tanh(1.6 * y) * level


def clap():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    burst = sum(np.exp(-np.maximum(t - o, 0) / 0.008) * (t >= o) for o in (0, 0.009, 0.018))
    body = np.exp(-np.maximum(t - 0.027, 0) / 0.11) * (t >= 0.027)
    noise = highpass(lowpass(rng.standard_normal(n), 6000), 900)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.4
    return (noise * (burst + body) + tone) * 0.55


def hat(open_=False):
    n = int((0.32 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    y = highpass(rng.standard_normal(n), 7500, 3) * np.exp(-t / (0.09 if open_ else 0.014))
    return y * (0.16 if open_ else 0.13)


def crash(length=2.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = highpass(rng.standard_normal((n, 2)), 4500, 2) * np.exp(-t / (length / 4.5))[:, None]
    return y * 0.22


def supersaw(notes, seconds, voices=7, spread=0.16):
    n = int(seconds * SR)
    out = np.zeros((n, 2))
    for m in notes:
        for v in range(voices):
            det = (v - (voices - 1) / 2) / ((voices - 1) / 2) * spread   # semitones
            pan = (v / (voices - 1)) * 2 - 1
            s = saw(hz(m + det), n, rng.random())
            out[:, 0] += s * np.sqrt((1 - pan * 0.8) / 2)
            out[:, 1] += s * np.sqrt((1 + pan * 0.8) / 2)
    return out / (voices * len(notes)) * 2


def pluck(m, cutoff=3200):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    y = 0.6 * saw(hz(m), n) + 0.4 * np.sin(2 * np.pi * hz(m) * t) + 0.2 * np.sin(4 * np.pi * hz(m) * t)
    y = lowpass(y, cutoff, 2) * env(n, 0.002, 0.12)
    return y * 0.5


def lead(m, seconds):
    n = int((seconds + 0.4) * SR)
    t = np.arange(n) / SR
    f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1))
    ph = np.cumsum(f) / SR
    y = 0.5 * (2 * (ph % 1) - 1) + 0.6 * np.sin(2 * np.pi * ph) + 0.15 * np.sin(4 * np.pi * ph)
    y = lowpass(y, 3800, 2) * env(n, 0.012, 0.25, 0.6, 0.12, hold=seconds)
    return y * 0.32


def bass_note(m, seconds, cutoff=520):
    n = int((seconds + 0.05) * SR)
    t = np.arange(n) / SR
    y = 0.6 * saw(hz(m), n) + 0.8 * np.sin(2 * np.pi * hz(m) * t)
    y = lowpass(y, cutoff, 3) * env(n, 0.004, 0.18, 0.55, 0.03, hold=seconds)
    return y * 0.55


def noise_sweep(seconds, f0, f1, shape=lambda k: k, level=0.3):
    """Noise through a band that slides from f0 to f1 (overlapping FFT blocks)."""
    n = int(seconds * SR)
    out = np.zeros((n + 4096, 2))
    B, H = 4096, 1024
    win = np.hanning(B)
    src = rng.standard_normal((n + B, 2))
    f = np.fft.rfftfreq(B, 1 / SR)
    for i in range(0, n, H):
        k = shape(min(1.0, i / max(1, n - 1)))
        fc = f0 * (f1 / f0) ** k
        g = np.exp(-0.5 * (np.log(np.maximum(f, 1) / fc) / 0.55) ** 2)
        out[i:i + B] += np.fft.irfft(np.fft.rfft(src[i:i + B] * win[:, None], axis=0) * g[:, None], B, axis=0)
    out = out[:n]
    out /= np.max(np.abs(out)) + 1e-9
    return out * level


# ---------- the arrangement

def main(out_path):
    drums, low, fx = Bus(), Bus(), Bus()
    pad_bus, lead_bus, pl_bus = Bus(), Bus(), Bus()

    for k in range(END_BAR):
        ch = CHORDS[k % 4]
        dropping = k >= DROP_BAR
        # chords: soft and dark on the globe, opening up through the build, wide and bright after the drop
        cutoff = [800, 950, 1150, 1450, 1900, 2600][k] if k < DROP_BAR else 5000
        level = [0.5, 0.56, 0.6, 0.64, 0.7, 0.76][k] if k < DROP_BAR else 0.62
        notes = ch + [ch[0] + 12] + ([ch[1] + 12] if dropping else [])
        p = lowpass(supersaw(notes, BAR + 0.6), cutoff, 2)
        p *= env(len(p), 0.9 if k == 0 else 0.03, 0.4, 0.8, 0.18, hold=BAR - 0.02)[:, None]
        pad_bus.add(bar_t(k), p, level)
        # pluck arpeggio in eighths (sixteenths from bar 4)
        step = 0.5 if k < 4 else 0.25
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2] + 12]
        for i in range(int(4 / step)):
            pl_bus.add(bar_t(k, i * step), pluck(arp[i % len(arp)], 2200 if k < DROP_BAR else 3600),
                       (0.45 + 0.05 * min(k, 3)) * (0.7 if dropping else 1), pan=0.35 * (-1) ** i)
        # bass: from bar 4 a soft root on the beat; after the drop on the off-beats, pumping
        root = ROOTS[k % 4]
        if 4 <= k < DROP_BAR:
            for b in range(4):
                low.add(bar_t(k, b), bass_note(root + 12, BEAT * 0.9, 380 + 120 * (k - 4)), 0.5)
        elif dropping:
            for b in range(4):
                low.add(bar_t(k, b + 0.5), bass_note(root + 12, BEAT * 0.45, 700), 0.8)
                low.add(bar_t(k, b + 0.75), bass_note(root + (24 if b % 2 else 12), BEAT * 0.22, 700), 0.4)

        # drums
        if k == 3:                          # the map appears: a soft heartbeat kick on beats 1 and 3
            for b in (0, 2):
                drums.add(bar_t(k, b), lowpass(kick(0.5), 1400), 1.0)
        if k in (4, 5):                     # the build: four on the floor, filtered, claps on 2 and 4
            for b in range(4):
                drums.add(bar_t(k, b), lowpass(kick(0.75 + 0.1 * (k - 4)), 2500 + 1500 * (k - 4)), 1.0)
                drums.add(bar_t(k, b + 0.5), hat(), 0.7 + 0.2 * (k - 4))
            if k == 4:
                for b in (1, 3):
                    drums.add(bar_t(k, b), clap(), 0.55)
        if dropping:
            for b in range(4):
                drums.add(bar_t(k, b), kick(1.0), 1.0)
                drums.add(bar_t(k, b + 0.5), hat(True), 1.0, pan=0.2)
                for s in (0.25, 0.75):
                    drums.add(bar_t(k, b + s), hat(), 0.9, pan=-0.25)
            for b in (1, 3):
                drums.add(bar_t(k, b), clap(), 1.0)
            if k % 4 == 1 and k != END_BAR - 1:   # a small clap fill into the next phrase
                drums.add(bar_t(k, 3.5), clap(), 0.45)
                drums.add(bar_t(k, 3.75), clap(), 0.6)

    # the snare roll into the drop (bar 5): eighths, then sixteenths, then thirty-seconds, rising
    hits = [i * 0.5 for i in range(4)] + [2 + i * 0.25 for i in range(4)] + [3 + i * 0.125 for i in range(8)]
    for i, b in enumerate(hits):
        drums.add(bar_t(5, b), highpass(clap(), 400 + 60 * i), 0.22 + 0.028 * i)

    # lead hook after the drop: four bars, played twice (the second time its last half an octave up)
    hook = [  # (beat in the 4-bar phrase, midi, length in beats)
        (0, 76, 1), (1, 72, 0.5), (1.5, 76, 0.5), (2, 81, 1.5), (3.5, 79, 0.5),
        (4, 77, 1), (5, 72, 0.5), (5.5, 77, 0.5), (6, 81, 1), (7, 79, 1),
        (8, 76, 1), (9, 72, 0.5), (9.5, 76, 0.5), (10, 79, 1.5), (11.5, 76, 0.5),
        (12, 74, 1), (13, 71, 0.5), (13.5, 74, 0.5), (14, 79, 1), (15, 74, 1),
    ]
    for rep in range(2):
        for b, m, length in hook:
            up = 12 if rep == 1 and b >= 8 else 0
            lead_bus.add(bar_t(DROP_BAR + rep * 4) + b * BEAT, lead(m + up, length * BEAT * 0.92), 0.8)

    # effects: a whoosh down into the clouds (loudest as the map appears, about 5.5 s)
    w = noise_sweep(3.4, 250, 4500, shape=lambda k: np.sin(np.pi * k * 0.85), level=0.3)
    w *= (np.sin(np.pi * np.linspace(0, 1, len(w))) ** 1.5)[:, None]
    fx.add(3.0, w)
    # the riser over the last bar before the drop, and a sweep down after it
    r = noise_sweep(BAR, 300, 9000, shape=lambda k: k ** 1.6, level=0.28)
    r *= (np.linspace(0.15, 1, len(r)) ** 1.5)[:, None]
    fx.add(bar_t(5), r)
    down = noise_sweep(1.6, 6000, 200, shape=lambda k: k ** 0.6, level=0.2) * np.exp(-np.linspace(0, 4, int(1.6 * SR)))[:, None]
    fx.add(bar_t(DROP_BAR), down)
    # cymbals: on the drop, on directions (bar 8), on the ski day's phrase (bar 10, 12) and on the logo (bar 14)
    for k, lvl in ((DROP_BAR, 1.0), (8, 0.6), (10, 0.45), (12, 0.5), (END_BAR, 1.0)):
        fx.add(bar_t(k), crash(3.2 if k == END_BAR else 2.4), lvl)
    for k in (DROP_BAR, END_BAR):
        n = int(1.2 * SR)
        t = np.arange(n) / SR
        boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.45)
        fx.add(bar_t(k), boom, 0.6)

    # the logo: the last chord (C major) rings out, no beat
    end_notes = [48, 55, 60, 64, 67, 72]
    tail = LENGTH - bar_t(END_BAR) + 0.4
    p = lowpass(supersaw(end_notes, tail), 4000, 2) * env(int(tail * SR), 0.01, 1.2, 0.5, 0.6, hold=tail - 1.3)[:, None]
    pad_bus.add(bar_t(END_BAR), p, 0.75)
    low.add(bar_t(END_BAR), bass_note(36, 1.6, 300), 0.6)
    for i, m in enumerate([72, 76, 79, 84]):
        pl_bus.add(bar_t(END_BAR, i * 0.5), pluck(m, 4000), 0.45, pan=0.3 * (-1) ** i)

    # sidechain: chords, bass, plucks and lead dip with every kick after the drop (the "pumping")
    t = np.arange(len(pad_bus.x)) / SR
    duck = np.ones_like(t)
    for k in range(DROP_BAR, END_BAR):
        for b in range(4):
            s = bar_t(k, b)
            m = (t >= s) & (t < s + BEAT)
            duck[m] *= 1 - 0.55 * np.exp(-(t[m] - s) / 0.1)
    duck = np.convolve(duck, np.ones(96) / 96, mode='same')[:, None]   # no clicks at the dip

    tonal = (reverb(pad_bus.x, 2.6, 0.35) * 0.55 + delay(pl_bus.x, BEAT * 0.75, 0.4, 0.25) * 0.5
             + reverb(delay(lead_bus.x, BEAT * 0.75, 0.3, 0.2), 1.8, 0.25) * 0.5 + low.x * 0.8)
    # the quiet opening is lifted so the music grows steadily into the drop rather than jumping up at it
    tg = np.arange(len(tonal)) / SR
    lift = np.interp(tg, [0, bar_t(4), bar_t(DROP_BAR) - 0.05, bar_t(DROP_BAR)], [2.6, 2.2, 1.5, 1.0])[:, None]
    mix = tonal * duck * lift + reverb(drums.x, 1.0, 0.08, 7000) * 0.8 + reverb(fx.x, 2.4, 0.3) * 0.8
    mix = mix[:N]
    # the end fades to nothing by the last frame, and the start fades in over the first 50 ms
    tt = np.arange(N) / SR
    fade_from = bar_t(END_BAR) + 0.8
    mix *= np.where(tt > fade_from, np.cos(np.clip((tt - fade_from) / (LENGTH - fade_from), 0, 1) * np.pi / 2) ** 1.5, 1)[:, None]
    mix[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    mix = highpass(mix, 28, 2)
    mix = np.tanh(mix / (np.max(np.abs(mix)) * 0.6)) * 0.89     # soft limiting, peaks just under full scale
    with wave.open(out_path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{out_path}: {N / SR:.2f} s, drop at {bar_t(DROP_BAR):.3f} s, logo chord at {bar_t(END_BAR):.2f} s')


if __name__ == '__main__':
    main(sys.argv[-1])
