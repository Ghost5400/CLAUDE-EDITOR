"""Synthesises the SFX bed (whooshes, impacts, pops, stamps, risers...) timed to the overlay.
Output: out/sfx.wav (48 kHz stereo, length = reel duration)."""
import numpy as np, wave, os

SR = 48000
DUR = 71.6
rng = np.random.default_rng(7)
bed = np.zeros(int(SR * DUR) + SR, dtype=np.float64)


def env_exp(n, k):
    return np.exp(-np.arange(n) / SR * k)


def onepole_lp(x, cut):
    """time-varying one-pole lowpass; cut can be array"""
    cut = np.broadcast_to(cut, x.shape)
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def whoosh(d=0.42, up=True, gain=0.5):
    n = int(SR * d); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    cut = 300 + 5200 * (t if up else (1 - t)) ** 1.6
    lp = onepole_lp(noise, cut)
    hp = lp - onepole_lp(lp, 250)
    shape = np.sin(np.pi * np.clip(t, 0, 1)) ** (1.4 if up else 0.8)
    return hp * shape * gain * 1.6


def impact(gain=1.0, d=1.1):
    n = int(SR * d); t = np.arange(n) / SR
    f = 38 + 80 * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 4.2)
    click = onepole_lp(rng.standard_normal(n), 2500) * env_exp(n, 40) * 0.9
    tail = onepole_lp(rng.standard_normal(n), 900) * env_exp(n, 6) * 0.35
    x = np.tanh((body * 1.3 + click + tail) * 1.6)
    return x * gain * 0.8


def pop(f0=750, gain=0.35, d=0.09):
    n = int(SR * d); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 45) * gain


def tick(gain=0.25):
    n = int(SR * 0.025)
    x = rng.standard_normal(n) * env_exp(n, 300)
    x = x - onepole_lp(x, 2000)
    return x * gain


def stamp(gain=0.7):
    n = int(SR * 0.28); t = np.arange(n) / SR
    f = 60 + 110 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 14)
    slap = onepole_lp(rng.standard_normal(n), 3000) * env_exp(n, 70)
    return np.tanh((body + slap * 0.8) * 2) * gain * 0.6


def chime(freqs=(1046.5,), spacing=0.0, gain=0.25, d=0.9):
    total = int(SR * (d + spacing * len(freqs)))
    out = np.zeros(total)
    for i, f in enumerate(freqs):
        n = int(SR * d); t = np.arange(n) / SR
        x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.01 * t) + 0.12 * np.sin(2 * np.pi * f * 3.98 * t))
        x *= env_exp(n, 6) * np.minimum(1, t * 400)
        s = int(SR * spacing * i); out[s:s + n] += x
    return out * gain


def riser(d=2.4, gain=0.45):
    n = int(SR * d); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    nz = onepole_lp(noise, 400 + 7000 * t ** 2)
    nz = nz - onepole_lp(nz, 300)
    f = 180 + 900 * t ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return (nz * 1.4 + tone) * (t ** 2.2) * gain


def buzz(gain=0.18, d=0.22):
    n = int(SR * d); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.6 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.4
    return onepole_lp(x, 1800) * np.minimum(1, (d - t) * 40) * gain


def put(t, x):
    s = int(SR * t)
    e = min(len(bed), s + len(x))
    bed[s:e] += x[:e - s]


# ---------------- CUES (seconds, video time) ----------------
put(0.00, whoosh(0.3, False, 0.4))
put(0.06, whoosh(0.3, True, 0.35))
put(0.48, impact(0.75))
put(1.50, whoosh(0.35, True, 0.25))
put(2.19, chime((1318.5, 1760.0), 0.07, 0.18, 0.7))   # purchase ding
put(3.18, whoosh(0.3, False, 0.3))
for i in range(3): put(5.55 + i * .16, whoosh(0.22, True, 0.18)); put(5.62 + i * .16, pop(520 + i * 80, 0.18))
for i in range(3): put(14.03 + i * .11, stamp(0.55))
put(15.35, whoosh(0.35, True, 0.3))
put(18.60, whoosh(0.4, False, 0.35))
put(18.85, impact(0.9, 1.4))
put(19.23, stamp(0.4))
for i, t in enumerate([20.49, 20.69, 20.85, 21.11, 21.29, 21.61]): put(t, tick(0.18))
put(20.37, riser(2.4, 0.5))
put(22.77, impact(1.1, 1.5))
put(22.77, whoosh(0.5, False, 0.4))
put(23.02, chime((1046.5, 1318.5, 1568.0), 0.06, 0.16, 0.8))
put(23.50, whoosh(0.3, False, 0.25))
put(24.10, whoosh(0.3, True, 0.22))
for k in range(26):  # accelerating clock ticks
    tt = 24.25 + 3.1 * (k / 26) ** 0.6
    put(tt, tick(0.10))
put(27.35, pop(900, 0.22))
put(27.85, whoosh(0.28, False, 0.22))
put(28.22, whoosh(0.32, True, 0.28))
for k in range(6): put(29.08 + k * 0.13 + (0.02 if k % 2 else 0), tick(0.3))
put(30.02, pop(620, 0.16)); put(30.55, chime((1568.0,), 0, 0.14, 0.5))
put(31.30, whoosh(0.28, False, 0.22))
put(34.66, whoosh(0.3, True, 0.25)); put(34.75, pop(700, 0.25))
put(36.62, pop(560, 0.18))
put(37.97, buzz(0.16))
put(38.35, stamp(0.6))
put(39.25, whoosh(0.28, False, 0.2))
for i in range(8): put(42.28 + i * .04, tick(0.12))
for i in range(6): put(44.46 + i * .07 + 0.2, stamp(0.22))
put(45.30, whoosh(0.4, True, 0.45))
for i in range(8): put(46.43 + i * .15, pop(500 * 2 ** (i / 12 * 2), 0.22))
put(47.62, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.055, 0.17, 0.9))
put(48.60, whoosh(0.28, False, 0.2))
for t in (54.25, 55.15, 56.87):
    put(t - 0.04, whoosh(0.25, True, 0.2))
    put(t + 0.16, chime((1568.0, 2093.0), 0.06, 0.13, 0.6))
put(58.25, whoosh(0.3, False, 0.22))
put(67.24, whoosh(0.35, True, 0.25))
for i in range(30): put(67.3 + i * .014, tick(0.05))
put(68.00, pop(880, 0.25))
put(68.45, riser(1.31, 0.45))
put(69.76, impact(1.1, 1.6))
put(69.76, whoosh(0.5, False, 0.35))
put(70.04, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.15, 1.0))

bed = bed[:int(SR * DUR)]
peak = np.max(np.abs(bed)); bed = bed / max(peak, 1e-9) * 0.9
# tiny stereo width: delay right channel 6 ms on high band
st = np.stack([bed, np.concatenate([np.zeros(int(SR * .006)), bed[:-int(SR * .006)]]) * 0.92 + bed * 0.08], 1)
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
with wave.open(os.path.join(os.path.dirname(__file__), 'out', 'sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print('sfx ok, peak', peak)
