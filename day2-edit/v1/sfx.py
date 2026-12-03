"""Day 2 SFX bed -> out/sfx.wav (48k stereo). Synth helpers reused from Day 1's reel-edit/sfx.py."""
import numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'reel-edit', 'sfx.py'), encoding='utf-8').read().split('# ---------------- CUES')[0]
src = src.replace('DUR = 71.6', 'DUR = 34.6')
exec(src)

def crack(gain=0.7):
    n = int(SR * 0.5); x = np.zeros(n)
    for k in range(9):
        s = int(SR * (k * 0.018 + rng.random() * 0.01)); m = int(SR * 0.04)
        b = rng.standard_normal(m) * env_exp(m, 120); b = b - onepole_lp(b, 3500)
        x[s:s + m] += b * (1 - k / 12)
    tail = rng.standard_normal(n); tail = (tail - onepole_lp(tail, 5000)) * env_exp(n, 9) * 0.25
    return np.tanh((x + tail) * 2) * gain * 0.6

def shatter(gain=0.6, d=1.0):
    n = int(SR * d); out = np.zeros(n)
    for k in range(40):
        s = int(SR * rng.random() * d * 0.6); f = 2500 + rng.random() * 5000; m = int(SR * 0.08)
        t = np.arange(m) / SR
        out[s:s + m] += np.sin(2 * np.pi * f * t) * env_exp(m, 60) * (0.5 + rng.random() * .5)
    nz = rng.standard_normal(n); nz = (nz - onepole_lp(nz, 4000)) * env_exp(n, 5) * 0.4
    return (out * 0.35 + nz) * gain

def beep(f=440, d=0.16, gain=0.25):
    n = int(SR * d); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return onepole_lp(x, 2400) * np.minimum(1, (d - t) * 60) * np.minimum(1, t * 400) * gain

def key(gain=0.16):
    n = int(SR * 0.03); x = rng.standard_normal(n) * env_exp(n, 220)
    x = x - onepole_lp(x, 1500); return x * gain + pop(1800 + rng.random() * 400, gain * .4, 0.02)[:n] if False else x * gain

# ---------------- CUES (reel time) ----------------
# HOOK
put(0.00, impact(0.55, 0.9)); put(0.00, whoosh(0.3, False, 0.35))
put(0.10, whoosh(0.25, True, 0.25)); put(0.24, whoosh(0.25, True, 0.22)); put(0.20, whoosh(0.35, True, 0.25))
put(0.30, pop(620, 0.18))
put(0.55, beep(220, 0.12, 0.18)); put(0.62, buzz(0.16, 0.2)); put(1.05, buzz(0.14, 0.16))
put(1.30, whoosh(0.18, True, 0.45)); put(1.42, impact(0.8, 1.0)); put(1.46, chime((1318.5, 1760.0), 0.05, 0.16, 0.7))
put(1.70, impact(0.55, 0.8)); put(1.84, stamp(0.7))
put(2.55, whoosh(0.3, True, 0.4))
# CHANGES / BEFORE-AFTER
put(3.62, whoosh(0.25, True, 0.25)); put(3.66, pop(700, 0.2))
put(4.55, whoosh(0.35, True, 0.35)); put(4.80, pop(560, 0.18))
put(6.10, whoosh(0.25, True, 0.18)); put(6.62, stamp(0.55))
put(7.26, whoosh(0.32, True, 0.4)); put(7.40, chime((1046.5, 1318.5, 1568.0), 0.05, 0.15, 0.7))
put(7.62, whoosh(0.3, True, 0.22)); put(7.92, stamp(0.7))
put(8.18, whoosh(0.3, False, 0.35))
# PROBLEMS / LAG / FIXED
put(8.86, impact(0.6, 1.0))
put(9.78, whoosh(0.3, True, 0.25)); put(9.85, pop(500, 0.16))
put(10.78, beep(196, 0.14, 0.22)); put(10.94, beep(185, 0.2, 0.2)); put(10.78, buzz(0.18, 0.3))
for i in range(4): put(11.6 + i * 0.3, tick(0.14))
put(12.18, pop(380, 0.2))
put(13.18, riser(0.55, 0.35))
put(13.96, impact(0.9, 1.2)); put(13.98, stamp(0.6)); put(14.0, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.15, 0.8))
put(14.34, whoosh(0.25, False, 0.25))
# MOBILE
put(14.42, whoosh(0.35, True, 0.35)); put(15.0, buzz(0.14, 0.18)); put(15.3, buzz(0.12, 0.14))
put(15.86, impact(0.7, 1.0))
put(16.80, whoosh(0.3, True, 0.3)); put(16.86, chime((1568.0, 2093.0), 0.06, 0.14, 0.6))
for i in range(3): put(16.96 + i * 0.2, pop(620 + i * 120, 0.2))
put(17.94, whoosh(0.3, True, 0.35))
# UI/UX
put(19.08, whoosh(0.28, True, 0.3)); put(19.12, whoosh(0.3, True, 0.2)); put(19.34, stamp(0.6))
put(20.20, whoosh(0.28, False, 0.25))
# WINDOWS -> LINUX
put(21.50, whoosh(0.4, False, 0.35))
put(21.88, impact(0.75, 0.9))
put(22.22, crack(0.8)); put(22.30, buzz(0.2, 0.2)); put(22.34, beep(330, 0.1, 0.2)); put(22.44, beep(247, 0.12, 0.2))
put(22.52, impact(1.2, 1.6)); put(22.52, shatter(0.55, 1.1)); put(22.52, whoosh(0.5, False, 0.4))
put(22.80, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.16, 0.9))
put(23.28, whoosh(0.3, True, 0.3))
# TERMINAL
put(23.36, whoosh(0.3, True, 0.25)); put(23.52, pop(820, 0.15))
for i in range(25): put(23.5 + i * 0.034 + (0.008 if i % 3 == 0 else 0), tick(0.13))
put(24.9, chime((1318.5,), 0, 0.14, 0.5)); put(25.5, pop(700, 0.15)); put(25.95, pop(760, 0.15)); put(26.58, pop(600, 0.15))
for i in range(6): put(26.6 + i * 0.25, tick(0.12))
put(27.40, impact(0.8, 1.0)); put(27.44, stamp(0.5))
put(27.96, whoosh(0.3, False, 0.28))
# DAY 2
put(29.10, whoosh(0.3, True, 0.3)); put(29.14, impact(0.5, 0.8)); put(29.94, pop(900, 0.2))
put(30.64, whoosh(0.28, False, 0.25))
# END CARD
put(30.45, riser(0.8, 0.35))
put(31.25, impact(1.0, 1.4)); put(31.25, whoosh(0.4, True, 0.35))
for i in range(30): put(31.5 + i * 0.012, tick(0.05))
put(32.2, pop(900, 0.22)); put(32.22, chime((1568.0, 2093.0), 0.06, 0.14, 0.6))
put(32.45, whoosh(0.35, True, 0.3)); put(32.75, pop(560, 0.2))
put(33.1, whoosh(0.3, True, 0.25)); put(33.87, pop(1100, 0.25))
put(33.97, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.16, 1.0))

bed = bed[:int(SR * DUR)]
peak = np.max(np.abs(bed)); bed = bed / max(peak, 1e-9) * 0.9
st = np.stack([bed, np.concatenate([np.zeros(int(SR * .006)), bed[:-int(SR * .006)]]) * 0.92 + bed * 0.08], 1)
with wave.open(os.path.join(HERE, 'out', 'sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print('sfx ok, peak', peak)
