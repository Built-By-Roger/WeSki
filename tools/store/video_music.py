"""The store video's music, made from scratch by this script (no recording or sample is used, so nothing needs
clearing), in the style of the owner's first track (warm and cinematic, in D major: soft wide chords, a deep bass that
swells, a gentle pulse, no bright drums), written to the video's own timeline:

    python3 tools/store/video_music.py design/store/.video/music.wav

Tempo 124.75 beats a minute, so a bar is BAR = 1.924 s and bar lines fall at 0.073 + k * BAR, the same grid the video's
scenes are cut to (tools/store/video.mjs): the group screen at bar 4 (7.77 s), the hard cut to the crew at bar 6
(11.617 s, the lift), directions at bar 8, the ski day half way through bar 11, the logo card at bar 14 (27.01 s).

    bars 0-5   the globe, the dive and the group: chords and a soft pulse, a swell through the clouds, a rising swell
               into the cut
    bars 6-13  from the cut to the crew: the full sound, a lower octave and a deep bass that swells every two bars
    bar 14-    the logo: the home chord rings out

The level stays even from start to end (no quiet stretch before the lift, no dips): each part's loudness is measured
and evened out bar by bar, and the chords overlap from bar to bar so the sound never stops. Chords: D, D/F#, G, A (one a
bar). Everything is synthesised with numpy: band-limited saws, sines, noise, filters and reverb by FFT.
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
LIFT, END = 6, 14          # bar of the cut to the crew; bar of the logo
rng = np.random.default_rng(11)

# D add9, D/F# (add9), G maj7 (add9), A sus4 (MIDI): the old track's notes were D, A, F# and E
CHORDS = [[50, 57, 62, 64, 66], [54, 57, 62, 64, 69], [55, 59, 62, 66, 69], [57, 62, 64, 69, 71]]
ROOTS = [38, 42, 43, 45]   # D2, F#2, G2, A2


def bar_t(k, beat=0.0):
    return T0 + k * BAR + beat * BEAT


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(f, n, phase=0.0):
    """Band-limited saw (PolyBLEP)."""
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


def env(n, a, r, hold):
    """Rise over a seconds, hold until `hold` seconds, then a release of r seconds (smooth at both ends)."""
    t = np.arange(n) / SR
    e = np.clip(t / a, 0, 1) ** 2 * (3 - 2 * np.clip(t / a, 0, 1))
    rel = t > hold
    e[rel] *= np.exp(-(t[rel] - hold) / r)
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


def reverb(x, seconds=3.0, wet=0.35, tone=4000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    # left and right share most of their reverb: fully separate ones cancel some held notes when a phone plays the
    # two channels as one (heard as the music dipping)
    a, b = rng.standard_normal(n), rng.standard_normal(n)
    ir = np.stack([a, 0.75 * a + 0.66 * b], 1) * np.exp(-t / (seconds / 6.9))[:, None]
    ir = lowpass(ir, tone)
    ir[: int(0.015 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    size = 1 << (len(x) + n - 1).bit_length()
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[: len(x)]
    return x * (1 - wet) + out * wet


def pad(notes, seconds, cutoff, voices=5, spread=0.1):
    """Warm, wide chord: detuned saws, filtered soft."""
    n = int(seconds * SR)
    out = np.zeros((n, 2))
    for m in notes:
        for v in range(voices):
            det = (v - (voices - 1) / 2) / ((voices - 1) / 2) * spread
            pan = (v / (voices - 1)) * 2 - 1
            s = 0.7 * saw(hz(m + det), n, rng.random()) + 0.5 * np.sin(2 * np.pi * hz(m + det) * np.arange(n) / SR + rng.random() * 6)
            out[:, 0] += s * np.sqrt((1 - pan * 0.7) / 2)
            out[:, 1] += s * np.sqrt((1 + pan * 0.7) / 2)
    return lowpass(out / (voices * len(notes)), cutoff, 2)


def pulse_note(m, cutoff):
    """A soft, muted keys note for the eighth-note pulse."""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * saw(f, n)
    y = lowpass(y, cutoff, 2) * (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.16)
    return y


def sub(m, seconds, swell=False):
    """Deep bass note; with swell it grows over the note (the old track's two-bar swells)."""
    n = int((seconds + 0.6) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * lowpass(saw(f * 2, n), 600)
    shape = (0.55 + 0.45 * np.clip(t / seconds, 0, 1) ** 1.5) if swell else 1.0
    return y * shape * env(n, 0.08, 0.25, seconds)


def low_drum():
    """A soft, deep drum (felt rather than heard): no click, no cymbal."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 52 + 40 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28) * (1 - np.exp(-t / 0.006))
    y += 0.1 * lowpass(rng.standard_normal(n), 900) * np.exp(-t / 0.05)
    return y


def swell(seconds, f0, f1, curve=1.6):
    """Air that rises over `seconds` and stops at its loudest (a soft riser, lowpassed noise opening up)."""
    n = int(seconds * SR)
    out = np.zeros((n + 4096, 2))
    B, H = 4096, 1024
    win = np.hanning(B)
    src = rng.standard_normal((n + B, 2))
    f = np.fft.rfftfreq(B, 1 / SR)
    for i in range(0, n, H):
        k = (i / n) ** curve
        fc = f0 * (f1 / f0) ** k
        g = 1 / np.sqrt(1 + (f / fc) ** 4)
        out[i:i + B] += np.fft.irfft(np.fft.rfft(src[i:i + B] * win[:, None], axis=0) * g[:, None], B, axis=0)
    out = out[:n] / (np.max(np.abs(out)) + 1e-9)
    t = np.linspace(0, 1, n)
    return out * (t ** 2)[:, None]


def main(out_path):
    chords, keys, low, air, drums = Bus(), Bus(), Bus(), Bus(), Bus()

    for k in range(END):
        ch = CHORDS[k % 4]
        full = k >= LIFT
        # chords overlap the next bar by 0.9 s, so there is never a gap; brighter from the lift
        cut = 1500 + 120 * min(k, LIFT) if not full else 2600
        chords.add(bar_t(k), pad(ch, BAR + 1.6, cut) * env(int((BAR + 1.6) * SR), 0.35, 0.45, BAR + 0.15)[:, None], 1.0)
        if full:      # the lower octave fills out the sound from the lift
            chords.add(bar_t(k), pad([m - 12 for m in ch[:3]], BAR + 1.6, 1200) * env(int((BAR + 1.6) * SR), 0.3, 0.45, BAR + 0.15)[:, None], 0.8)
        # the pulse: eighths on the chord's notes, the whole way through
        pat = [ch[0] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 12, ch[0] + 12, ch[2] + 12, ch[4] + 12, ch[3] + 12]
        for i in range(8):
            keys.add(bar_t(k, i * 0.5), pulse_note(pat[i], 1800 if not full else 2400), 0.9 if i % 2 == 0 else 0.6,
                     pan=0.3 * (-1) ** i)
        # bass: a held root, swelling over each two bars from the lift
        if k < LIFT:
            low.add(bar_t(k), sub(ROOTS[k % 4], BAR), 0.5 + 0.06 * k)
        elif (k - LIFT) % 2 == 0:
            low.add(bar_t(k), sub(ROOTS[k % 4], BAR), 1.0)
            low.add(bar_t(k + 1), sub(ROOTS[(k + 1) % 4], BAR, swell=True), 1.0)
        # a deep drum on beats 1 and 3 from the group screen, on every beat from the lift
        if 4 <= k < LIFT:
            for b in (0, 2):
                drums.add(bar_t(k, b), low_drum(), 0.6)
        elif full:
            for b in range(4):
                drums.add(bar_t(k, b), low_drum(), 0.75 if b % 2 == 0 else 0.5)

    # the logo: the home chord (D) with its low octave rings out to the end
    tail = LENGTH - bar_t(END) + 0.5
    ring = env(int(tail * SR), 0.06, 1.1, tail - 1.6)[:, None]
    chords.add(bar_t(END), pad(CHORDS[0], tail, 2400) * ring, 1.05)
    chords.add(bar_t(END), pad([38, 45, 50], tail, 1100) * ring, 0.8)
    low.add(bar_t(END), sub(38, tail - 1.6), 1.0)
    for i, m in enumerate([74, 78, 81, 86]):
        keys.add(bar_t(END, i * 0.5), pulse_note(m, 2600), 0.7, pan=0.3 * (-1) ** i)
    drums.add(bar_t(END), low_drum(), 0.9)

    # transitions: a soft whoosh through the clouds (rising into the map, about 5.5 s), a rising swell into the cut to
    # the crew, gentler ones into directions and the ski day, and one into the logo; each stops on its bar line
    for start, stop, lvl in ((3.6, 5.6, 0.10), (bar_t(LIFT) - BAR, bar_t(LIFT), 0.16), (bar_t(8) - BAR / 2, bar_t(8), 0.08),
                             (bar_t(11.5) - BAR / 2, bar_t(11.5), 0.08), (bar_t(END) - BAR, bar_t(END), 0.14)):
        s = swell(stop - start, 300, 5000)
        air.add(start, s * lvl)
        # and the air settles after it rather than stopping dead
        n = int(1.2 * SR)
        after = lowpass(rng.standard_normal((n, 2)), 2500) * np.exp(-np.linspace(0, 5, n))[:, None]
        air.add(stop, after / np.max(np.abs(after)) * lvl * 0.6)

    tonal = chords.x * 0.5 + keys.x * 0.16 + low.x * 0.22
    mix = reverb(tonal, 3.2, 0.4) + reverb(air.x, 2.5, 0.4) + reverb(drums.x, 1.6, 0.15) * 0.3
    mix = mix[:N]
    # even out the level: measure it over half a second at a time and bring every moment to the same loudness
    # (smoothly, so it is never heard moving), except the logo's ring-out, which fades naturally at the end
    win = int(0.5 * SR)
    pw = np.convolve((mix ** 2).mean(1), np.ones(win) / win, mode='same')
    level = np.sqrt(np.maximum(pw, 1e-10))
    target = np.median(level[int(bar_t(LIFT) * SR):int(bar_t(END) * SR)])
    gain = np.clip(target / level, 0.5, 2.5)
    tt = np.arange(N) / SR
    gain = np.where(tt < bar_t(END), gain, np.interp(bar_t(END), tt, gain))
    gain = np.convolve(gain, np.ones(SR) / SR, mode='same')          # smooth over a second
    mix *= gain[:, None]
    # the very end: a gentle fade over the last 1.5 s, so the last frame is silent
    mix *= np.clip((LENGTH - tt) / 1.5, 0, 1)[:, None] ** 1.2
    mix[: int(0.04 * SR)] *= np.linspace(0, 1, int(0.04 * SR))[:, None]
    mix = highpass(mix, 30, 2)
    mix = np.tanh(mix / (np.max(np.abs(mix)) * 0.85)) * 0.89
    with wave.open(out_path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{out_path}: {N / SR:.2f} s, cut to the crew at {bar_t(LIFT):.3f} s, logo at {bar_t(END):.2f} s')


if __name__ == '__main__':
    main(sys.argv[-1])
