"""The store video's music, written and synthesised from scratch by this script (no recording or sample is used, so
nothing needs clearing). It keeps the simple, airy feel of the owner's first track (soft pure tones, no drums) but is its
own piece: in A major, with a short tune of its own (a rising call and a falling answer, like calling a friend across the
slope), plucked notes that sparkle like snow, and four chords that turn once a bar (A, F#m7, Dmaj9, Esus4 to E). It is
written to the video's own timeline:

    python3 tools/store/video_music.py design/store/.video/music.wav

A bar is BAR = 1.924 s (124.75 beats a minute) and bar lines fall at 0.073 + k * BAR, the grid the video's scenes are
cut to (tools/store/video.mjs).

    bars 0-3    globe and the pick: the chords fade in, the tune is heard once on a soft bell, high sparkles;
                air rises through the dive and clouds into bar 3
    bar 3       the map appears (5.85 s): a bell chord, the low notes come in, plucked notes start in eighths
    bars 4-6    the group: plucks and chords; a short rise of air into the cut
    bar 6       the cut to the crew (11.617 s): everything opens up, the tune comes in on a soft whistle
    bar 8       directions (15.47 s): a soft swish; the tune again, answered an octave up
    bar 11.5    the ski day (22.2 s): a run of rising plucks
    bar 14      the logo (27.01 s): the tune ends on A, one bell chord rings out; the last 1.5 s fade to silence

No volume step anywhere: chords overlap as they change, each part fades in over at least a beat, and the reverb's two
channels share most of their sound, so nothing cancels when a phone plays the music in mono. Uses numpy only.
"""
import sys
import wave

import numpy as np

SR = 48000
BAR = 1.924
BEAT = BAR / 4
T0 = 0.073
LENGTH = 29.8
N = int(LENGTH * SR)
MAP, CUT, DIRS, DAY, END = 3, 6, 8, 11.5, 14      # bars of the video's changes
rng = np.random.default_rng(11)
TT = np.arange(N) / SR

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def m(name):
    """'C#5' -> midi number."""
    return NOTE[name[:-1]] + 12 * (int(name[-1]) + 1)


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def bar_t(k, beat=0.0):
    return T0 + k * BAR + beat * BEAT


# one chord a bar: (low note, chord notes for the pad, notes the plucks run over)
CHORDS = [
    ('A1', ['A3', 'C#4', 'E4', 'B4'], ['A4', 'C#5', 'E5', 'B5']),          # A add9
    ('F#1', ['F#3', 'A3', 'C#4', 'E4'], ['F#4', 'A4', 'C#5', 'E5']),       # F#m7
    ('D2', ['D3', 'F#3', 'A3', 'C#4', 'E4'], ['D5', 'F#5', 'A4', 'E5']),   # Dmaj9
    ('E2', ['E3', 'A3', 'B3', 'E4'], ['E4', 'A4', 'B4', 'E5']),            # Esus4 (to E on beat 3)
]
E_MAJ = ['E3', 'G#3', 'B3', 'E4']

# the tune over two bars: (beat, note, length in beats). The call rises, the answer comes home.
TUNE = [(0, 'C#5', 1), (1, 'E5', 0.5), (1.5, 'F#5', 0.5), (2, 'E5', 1.5), (3.5, 'C#5', 0.5),
        (4, 'B4', 1), (5, 'C#5', 0.5), (5.5, 'A4', 0.5), (6, 'B4', 2)]
TUNE_END = [(0, 'C#5', 1), (1, 'E5', 0.5), (1.5, 'F#5', 0.5), (2, 'E5', 1), (3, 'B4', 1), (4, 'A4', 4)]


def _shape(x, g):
    X = np.fft.rfft(x, axis=0)
    return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), n=x.shape[0], axis=0)


def lowpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def smooth_step(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def reverb(x, seconds, wet, tone=6000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    a, b = rng.standard_normal(n), rng.standard_normal(n)
    ir = np.stack([a, 0.75 * a + 0.66 * b], 1) * np.exp(-t / (seconds / 6.9))[:, None]
    ir = lowpass(ir, tone)
    ir[: int(0.015 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    size = 1 << (len(x) + n - 1).bit_length()
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[: len(x)]
    return x * (1 - wet) + out * wet


class Track:
    def __init__(self):
        self.x = np.zeros((N + 4 * SR, 2))

    def add(self, t, sig, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            sig = np.stack([sig * np.sqrt(1 - pan), sig * np.sqrt(1 + pan)], 1)
        i = int(round(t * SR))
        if i >= N:
            return
        j = min(i + len(sig), len(self.x))
        self.x[max(i, 0):j] += sig[max(0, -i):j - i] * gain


# --- the sounds -------------------------------------------------------------------------------------------------------

def pad_note(n, seconds, attack=0.35, release=0.5):
    """A soft pad note: two pure tones a few cents apart (one mostly left, one mostly right) and a quiet octave."""
    k = int((seconds + release) * SR)
    t = np.arange(k) / SR
    f = hz(n)
    ph = rng.random(2) * 6.28
    a = np.sin(2 * np.pi * f * 2 ** (-4 / 1200) * t + ph[0]) + 0.12 * np.sin(4 * np.pi * f * t + ph[0])
    b = np.sin(2 * np.pi * f * 2 ** (4 / 1200) * t + ph[1]) + 0.12 * np.sin(4 * np.pi * f * t + ph[1])
    env = smooth_step(t / attack) * smooth_step((seconds + release - t) / release)
    return np.stack([a + 0.5 * b, b + 0.5 * a], 1) / 3 * env[:, None]


def pluck(n, seconds=1.2):
    """A soft plucked note, like a kalimba: a quick bright edge that settles into a pure tone."""
    k = int(seconds * SR)
    t = np.arange(k) / SR
    f = hz(n)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35)
         + 0.3 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.06)
         + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.02))
    return y * smooth_step(t / 0.002)


def bell(n, seconds=3.0, decay=0.9):
    """A clear bell: the note, an octave and a few bell partials that die away first."""
    k = int(seconds * SR)
    t = np.arange(k) / SR
    f = hz(n)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
         + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (decay * 0.5))
         + 0.15 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / (decay * 0.25))
         + 0.06 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / (decay * 0.1)))
    return y * smooth_step(t / 0.003)


def whistle(n, seconds):
    """A soft whistle-like lead: a pure tone with a gentle vibrato that grows as the note is held, and a touch of
    breath."""
    k = int((seconds + 0.25) * SR)
    t = np.arange(k) / SR
    f = hz(n)
    vib = 1 + 0.004 * smooth_step((t - 0.25) / 0.4) * np.sin(2 * np.pi * 5.2 * t)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.08 * np.sin(2 * ph)
    breath = highpass(lowpass(rng.standard_normal(k), 4000), 1200) * 0.025
    env = smooth_step(t / 0.06) * smooth_step((seconds + 0.25 - t) / 0.25)
    return (y + breath) * env


def sub(n, seconds):
    k = int((seconds + 0.3) * SR)
    t = np.arange(k) / SR
    f = hz(n)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return y * smooth_step(t / 0.25) * smooth_step((seconds + 0.3 - t) / 0.3)


def air_rise(seconds, fall=0.6):
    """Air that rises in brightness and level over `seconds`, then falls away over `fall`. Returns the signal; its
    loudest point is at `seconds`."""
    k = int((seconds + fall) * SR)
    t = np.arange(k) / SR
    up = np.clip(t / seconds, 0, 1)
    env = np.where(t < seconds, up ** 2.2, smooth_step(1 - (t - seconds) / fall))
    noise = rng.standard_normal((k, 2))
    noise[:, 1] = 0.7 * noise[:, 0] + 0.7 * noise[:, 1]
    dark, bright = lowpass(noise, 1200), highpass(lowpass(noise, 9000), 1500)
    dark, bright = dark / np.std(dark), bright / np.std(bright)
    y = dark * (1 - up)[:, None] + bright * up[:, None]
    return y * env[:, None]


# --- the piece --------------------------------------------------------------------------------------------------------

def main(out_path):
    pads, low, plk, bells, lead, air = Track(), Track(), Track(), Track(), Track(), Track()
    bars = int(np.ceil(END)) + 2

    # chords, once a bar, overlapping as they change; the last (A) rings through the logo
    for k in range(bars):
        t = bar_t(k)
        if t >= LENGTH:
            break
        if k >= END:
            for n in CHORDS[0][1] + ['E5']:
                pads.add(t, pad_note(m(n), LENGTH - t + 0.5), 1.0)
            continue
        bass, notes, _ = CHORDS[k % 4]
        if k % 4 == 3:                            # Esus4 for two beats, then E
            for n in notes:
                pads.add(t, pad_note(m(n), BAR / 2 + 0.1), 1.0)
            for n in E_MAJ:
                pads.add(t + BAR / 2, pad_note(m(n), BAR / 2 + 0.1, attack=0.2), 1.0)
        else:
            for n in notes:
                pads.add(t, pad_note(m(n), BAR + 0.1), 1.0)
        if k >= MAP:                              # the low notes, from the map onwards, all between D2 and A2
            n = m(bass)
            low.add(t, sub(n + 12 if n < m('D2') else n, BAR), 1.0)
    low.add(bar_t(END), sub(m('A1') + 12, LENGTH - bar_t(END)), 1.0)

    # plucked eighths over the chord, from the map until the logo; up an octave from the cut, a quick rising run into
    # the ski day
    for k in range(MAP, END):
        arp = CHORDS[k % 4][2]
        order = [0, 1, 2, 3, 2, 1, 3, 1]
        for i in range(8):
            if k == 5 and i >= 6:                 # make room for the rise into the cut
                continue
            n = m(arp[order[i]])
            g = 0.55 if i % 2 == 0 else 0.4
            plk.add(bar_t(k, i / 2), pluck(n), g, pan=0.35 * np.sin(i * 1.3 + k))
            if k >= CUT:
                plk.add(bar_t(k, i / 2), pluck(n + 12, 0.8), g * 0.28, pan=-0.35 * np.sin(i * 1.3 + k))
    for i, n in enumerate(['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6']):
        plk.add(bar_t(DAY - 0.25) + i * BEAT / 4, pluck(m(n), 1.0), 0.09, pan=-0.5 + 0.2 * i)

    # sparkles before the map: a few high, quiet plucks from the A major pentatonic
    for t, n in ((0.9, 'E6'), (1.6, 'B5'), (2.6, 'C#6'), (3.3, 'F#6'), (4.0, 'E6'), (4.6, 'A6')):
        plk.add(t, pluck(m(n), 1.2), 0.16, pan=rng.uniform(-0.6, 0.6))

    # the tune: once on a soft bell over the globe (bar 1), on the whistle from the cut, again with an octave answer
    # from directions, ending on A at the logo
    def play(at_bar, tune, voice, gain, shift=0):
        for beat, n, length in tune:
            t = bar_t(at_bar, beat)
            if voice == 'bell':
                bells.add(t, bell(m(n) + shift, 2.0, 0.7), gain)
            else:
                lead.add(t, whistle(m(n) + shift, length * BEAT * 0.95), gain)

    play(1, TUNE, 'bell', 0.22)
    play(CUT, TUNE, 'whistle', 0.32)
    play(DIRS, TUNE, 'whistle', 0.32)
    play(DIRS + 2, TUNE, 'bell', 0.09, 12)
    play(DIRS + 4, TUNE, 'whistle', 0.30)
    play(END - 2, TUNE_END, 'whistle', 0.32)

    # bell chords on the map and on the logo
    for t, g in ((bar_t(MAP), 0.3), (bar_t(END), 0.34)):
        for i, n in enumerate(['A4', 'E5', 'A5', 'C#6']):
            bells.add(t + 0.03 * i, bell(m(n), 3.5, 1.1), g * (1 - 0.15 * i), pan=0.3 * (-1) ** i)

    # air: rising through the dive and clouds into the map, a short rise into the cut, soft swishes on directions and
    # the ski day
    for peak, rise, g in ((bar_t(MAP) - 0.05, 2.6, 0.05), (bar_t(CUT) - 0.02, 0.9, 0.045),
                          (bar_t(DIRS), 0.45, 0.03), (bar_t(DAY), 0.45, 0.012)):
        air.add(peak - rise, air_rise(rise), g)

    # the mix: the pads come up gently over the first bar and open (brighter, about 3 dB fuller) through the cut
    tt = TT
    open_up = smooth_step((tt - (bar_t(CUT) - 0.6)) / 1.0)
    pad_mix = pads.x[:N]
    pad_mix = lowpass(pad_mix, 1600) * (1 - open_up)[:, None] + lowpass(pad_mix, 3500) * open_up[:, None]
    pad_mix *= (smooth_step(tt / 1.6) * (0.75 + 0.25 * open_up))[:, None]

    def full(tr):
        return tr.x[:N]

    # the low notes ease in over the bar after the map, and the low notes and plucks sit a little lower until the cut,
    # so the music grows gently in two steps rather than jumping when the map appears
    before = 0.62 + 0.38 * smooth_step((tt - (bar_t(CUT) - 0.6)) / 1.0)
    low.x[:N] *= (smooth_step((tt - bar_t(MAP)) / BAR) * before)[:, None]
    plk.x[:N] *= (0.4 + 0.6 * smooth_step((tt - bar_t(MAP) + 0.1) / (2 * BAR)))[:, None] * before[:, None]

    mix = (reverb(pad_mix * 0.30, 3.0, 0.35)
           + reverb(full(low) * 0.18, 1.5, 0.1)
           + reverb(full(plk) * 0.10, 2.2, 0.35)
           + reverb(full(bells) * 0.16, 3.5, 0.4)
           + reverb(full(lead) * 0.10, 2.8, 0.35)
           + reverb(full(air), 2.0, 0.3))

    mix *= (np.clip((LENGTH - tt) / 1.5, 0, 1) ** 1.3)[:, None]      # silent on the last frame
    mix = highpass(mix, 30, 2)
    mix = np.tanh(mix / (np.max(np.abs(mix)) * 0.95)) * 0.89 / np.tanh(1 / 0.95)
    with wave.open(out_path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{out_path}: {N / SR:.2f} s, map at {bar_t(MAP):.2f} s, cut at {bar_t(CUT):.3f} s, logo at {bar_t(END):.2f} s')


if __name__ == '__main__':
    main(sys.argv[-1])
