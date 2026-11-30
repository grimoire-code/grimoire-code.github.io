# Procedural soundtrack for the Grimoire teaser (1 min 44): sparse keys, soft pad, UI and game sounds. Usage: python3 music.py out.wav
import sys, wave
import numpy as np

SR = 44100
DUR = 104.2
OFF = 0.0  # added to every event start: the doomscroll opening, then the rest shifted by 10 s
# b-roll shots inserted in the timeline (same as index.html): [time in the 94 s timeline, duration]
GAPS = [(0, 3.4), (10.2, 3.6), (19.1, 3.2)]
def remap(t):
    return t + sum(d for g, d in GAPS if t >= g)
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(11)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(remap(start + OFF) * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.41
    R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.41


def onepole(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k in range(len(x)):
        acc = (1 - a) * x[k] + a * acc
        y[k] = acc
    return y


def env(n, a, r):
    e = np.ones(n)
    ai, ri = int(a * SR), int(r * SR)
    if ai:
        e[:ai] = np.linspace(0, 1, ai)
    if ri:
        e[-ri:] *= np.linspace(1, 0, ri)
    return e


def key(m, start, gain=0.2, pan=0.0, dur=2.4):
    """Soft electric-piano-like note."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = midi(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6)
         + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3.2)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 6))
    s *= env(n, 0.004, 0.3)
    add(s, start, gain, pan)


def pad(notes, start, dur, gain=0.12):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.07):
            f = midi(m) * 2 ** (det / 12)
            s += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) + 0.15 * np.sin(4 * np.pi * f * t)
    s /= len(notes) * 2
    s *= env(n, min(1.5, dur / 3), min(1.8, dur / 3))
    add(s, start, gain, 0.0)


def ding(start, gain=0.22):
    for i, m in enumerate([88, 93]):
        n = int(0.7 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * midi(m) * t) * np.exp(-t * 7) + 0.2 * np.sin(4 * np.pi * midi(m) * t) * np.exp(-t * 12)
        add(s * env(n, 0.002, 0.05), start + i * 0.11, gain, 0.15)


def tap(start, gain=0.05):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    s = rng.standard_normal(n)
    s = s - onepole(s, 1800)
    s *= np.exp(-t * 160)
    add(s, start, gain, rng.uniform(-0.25, 0.25))


def thud(start, gain=0.4):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 1.5) + 38
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
    add(s, start, gain)


def swish(start, dur=0.35, gain=0.05):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = rng.standard_normal(n)
    s = onepole(s, 2500) - onepole(s, 600)
    s *= np.sin(np.pi * t / dur) ** 2
    add(s, start, gain)


def pulse(start, gain=0.16):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 52 + 40 * np.exp(-t * 25)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
    add(s, start, gain)


# 0 · 0-10: the doomscroll, a bright easy pad, one note per swipe, the reminder and the tap
pad([50, 57, 62, 66, 69], 0.3, 6.6, 0.11)
for i, m in enumerate([74, 78, 81, 78]):
    key(m, 0.7 + i * 0.32, 0.05, (-0.2, 0.2, -0.1, 0.1)[i], 1.6)
for k, (t, notes) in enumerate([(2.0, 74), (3.1, 76), (4.0, 78), (4.75, 81), (5.35, 83), (5.85, 85), (6.3, 86)]):
    swish(t, 0.3, 0.035 + k * 0.006)
    key(notes, t + 0.12, 0.055, 0.25 * (-1) ** k, 1.2)
ding(6.6, 0.12)
pad([47, 54, 59, 62, 66], 6.7, 3.4, 0.09)
key(78, 7.2, 0.05, -0.2, 2.2); key(74, 7.9, 0.045, 0.2, 2.2)
tap(8.6, 0.07)
OFF = 10.0

# A · 0-9: the evening, a quiet minor pad, the notification, the lost game
pad([45, 52, 57, 60], 0.3, 5.4, 0.13)
for i, m in enumerate([69, 72, 76, 74]):
    key(m, 0.8 + i * 1.1, 0.07, (-0.3, 0.1, 0.3, -0.1)[i], 2.0)
ding(2.7)
thud(5.4, 0.35)
pad([41, 48, 53, 56], 5.6, 3.6, 0.09)

# B · 9-17: the morning feed, slow keys over a static chord
pad([48, 55, 59, 64], 9.4, 7.6, 0.1)
for i, m in enumerate([64, 67, 71, 67, 64, 67, 72, 71]):
    key(m, 10.0 + i * 0.8, 0.06, 0.3 * (-1) ** i, 1.8)

# C · 17-21.5: the title, a warm open chord
pad([48, 55, 60, 64, 67], 17.2, 4.6, 0.16)
for i, m in enumerate([72, 76, 79, 84]):
    key(m, 17.5 + i * 0.16, 0.09, (-0.3, -0.1, 0.1, 0.3)[i], 3.0)

# D-G · 21.5-68: a gentle C · Am · F · G loop in keys, a soft pulse from the payoff on
beat = 60 / 84
bar = 4 * beat
prog = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62]]
mel = [[76, 79], [72, 76], [69, 72], [71, 74]]
t0, i = 21.6, 0
while t0 + i * bar < 67.5:
    st = t0 + i * bar
    pad(prog[i % 4], st, bar + 0.8, 0.09)
    for b in range(4):
        key(prog[i % 4][1 + b % 3] + 12, st + b * beat, 0.05, 0.25 * (-1) ** b, 1.6)
    key(mel[i % 4][0], st + 2 * beat, 0.06, 0.1, 2.2)
    if st >= 52.4:
        for b in range(4):
            pulse(st + b * beat, 0.14 if b % 2 == 0 else 0.08)
    i += 1

# UI sounds
for k in range(1, 33):
    tap(22.6 + k * 0.13, 0.045)
swish(27.8)
swish(31.8)
swish(41.0, 0.5, 0.04)
ding(47.3)
for k in range(10):
    tap(49.6 + k * 0.17, 0.045)
swish(51.3, 0.25, 0.06)
for i, m in enumerate([72, 76, 79, 84]):
    key(m, 52.6 + i * 0.12, 0.1, (-0.3, -0.1, 0.1, 0.3)[i], 2.4)

# H-I · 68-84: values, join, end card
pad([48, 55, 60, 64], 68.2, 6.0, 0.12)
for i, m in enumerate([67, 72, 76]):
    key(m, 68.6 + i * 0.7, 0.08, (-0.2, 0, 0.2)[i], 2.4)
pad([45, 52, 57, 60, 64], 74.2, 5.8, 0.12)
for i, m in enumerate([69, 72, 76, 79]):
    key(m, 74.3 + i * 0.6, 0.07, (-0.2, 0, 0.2, 0)[i], 2.4)
pad([36, 48, 55, 60, 64, 67, 72], 80.0, 4.0, 0.17)
for i, m in enumerate([72, 76, 79, 84, 88]):
    key(m, 80.1 + i * 0.14, 0.09, (-0.4, -0.2, 0, 0.2, 0.4)[i], 3.5)

# ---------- game sound effects (v3) ----------
def zap(start, gain=0.12):
    n = int(0.28 * SR); tt = np.arange(n) / SR
    f = 600 + 1400 * (tt / 0.28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 12)
    nz = rng.standard_normal(n); nz = nz - onepole(nz, 3000); s += 0.3 * nz * np.exp(-tt * 20)
    add(s * env(n, 0.003, 0.05), start, gain, 0.2)

def impact(start, gain=0.14):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    nz = rng.standard_normal(n); nz = onepole(nz, 2600)
    s = nz * np.exp(-tt * 16) + 0.6 * np.sin(2 * np.pi * (180 * np.exp(-tt * 8) + 60) * tt) * np.exp(-tt * 10)
    add(s, start, gain, -0.15)

def chime(notes, start, gap=0.07, gain=0.08, dur=1.4):
    for i, m in enumerate(notes):
        key(m, start + i * gap, gain, (-0.4 + 0.8 * i / max(1, len(notes) - 1)), dur)

def crumble(start, gain=0.25):
    n = int(1.4 * SR); tt = np.arange(n) / SR
    nz = rng.standard_normal(n); nz = onepole(nz, 900)
    grains = (rng.random(n) < 0.004) * rng.standard_normal(n) * 3
    s = (nz + onepole(grains, 1500)) * np.exp(-tt * 2.6)
    add(s, start, gain)

# scene A: casts, impacts, the hits, the fall
for c in [0.25, 0.85, 1.45, 2.05]:
    zap(0.4 + c); impact(0.4 + c + 0.32, 0.1)
for h in [3.35, 3.7, 4.0, 4.3, 4.55, 4.85]:
    thud(0.4 + h, 0.22); impact(0.4 + h, 0.08)
for k in range(5):
    pulse(3.7 + k * 0.42, 0.12)
pad([33, 40, 45, 48], 5.4, 3.4, 0.16)
for i, m in enumerate([57, 56, 53]):
    key(m, 5.5 + i * 0.35, 0.06, 0.0, 2.0)

# scene F: fight, pause, answer, resume, nova, the guardian falls, loot, floor 4
base = 46.2
for g in [0.15, 0.7]:
    zap(base + g); impact(base + g + 0.32, 0.1)
for i, m in enumerate([81, 76]):
    key(m, base + 1.2 + i * 0.12, 0.08, 0.2, 0.8)
for i, m in enumerate([76, 81]):
    key(m, base + 5.4 + i * 0.12, 0.08, 0.2, 0.8)
for g in [2.05, 2.45, 3.6, 4.05]:
    zap(base + 4.2 + g); impact(base + 4.2 + g + 0.32, 0.11)
thud(base + 4.2 + 2.9 + 0.15, 0.45); swish(base + 4.2 + 2.9, 0.6, 0.08)
chime([84, 88, 91, 96], base + 4.2 + 2.95, 0.05, 0.06, 1.8)
crumble(base + 4.2 + 4.37, 0.28)
chime([79, 84, 88, 91, 96, 100], base + 4.2 + 4.7, 0.08, 0.07, 2.2)
pad([48, 55, 60, 64, 67, 72], base + 4.2 + 5.6, 3.0, 0.12)

# Flow shots: their own ambient sound, at absolute times in the final timeline
import os
def clip_wav(path, at, gain, fade=0.25):
    if not os.path.exists(path):
        return
    with wave.open(path) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64).reshape(-1, w.getnchannels()) / 32768
    n = len(x); f = int(fade * SR)
    env_ = np.ones(n); env_[:f] = np.linspace(0, 1, f); env_[-f:] = np.linspace(1, 0, f)
    i = int(at * SR); j = min(N, i + n)
    L[i:j] += x[: j - i, 0] * env_[: j - i] * gain
    R[i:j] += x[: j - i, -1] * env_[: j - i] * gain
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'flow')
clip_wav(os.path.join(here, 'broll-sofa.wav'), 0.0, 0.55)
clip_wav(os.path.join(here, 'broll-gamer.wav'), 13.6, 0.55)
clip_wav(os.path.join(here, 'broll-desk.wav'), 26.1, 0.5)
clip_wav(os.path.join(here, 'broll-club.wav'), 94.2, 0.35)
# a soft bed under the shots so the music never drops out
_off = OFF; OFF = 0.0
GAPS_BAK = GAPS; GAPS = []
pad([50, 57, 62, 66], 0.2, 3.4, 0.07)
pad([45, 52, 57, 60], 13.6, 3.7, 0.07)
pad([48, 55, 59, 64], 26.1, 3.3, 0.06)
GAPS = GAPS_BAK; OFF = _off

# room: two short delays, then gentle saturation and normalisation
for d, g in ((int(0.29 * SR), 0.16), (int(0.47 * SR), 0.09)):
    Lc, Rc = L.copy(), R.copy()
    L[d:] += g * Rc[:-d]
    R[d:] += g * Lc[:-d]
mix = np.tanh(np.stack([L, R], axis=1) * 1.1)
fade = int(1.2 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix *= 0.6 / np.max(np.abs(mix))
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wav ok')
