"""Day 2 SFX bed -> out/sfx.wav (48k stereo). Synth helpers reused from Day 1's reel-edit/sfx.py."""
import numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'reel-edit', 'sfx.py'), encoding='utf-8').read().split('# ---------------- CUES')[0]
src = src.replace('DUR = 71.6', 'DUR = 52.6')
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

# ---------------- CUES v2 (reel time, beat-locked, calmer) ----------------
def card_in(t, g=0.22): put(t - 0.05, whoosh(0.32, True, g)); put(t + 0.12, pop(560, g * 0.6))
def card_out(t, g=0.16): put(t, whoosh(0.28, False, g))
# hook
card_in(0.25, 0.28); put(1.31, impact(0.45, 0.8)); put(2.38, whoosh(0.22, True, 0.2)); put(2.92, stamp(0.5)); card_out(4.52)
put(4.52, pop(700, 0.12))
put(5.32, whoosh(0.3, True, 0.18))
# before/after
card_in(8.27); put(10.58, stamp(0.35)); put(11.42, whoosh(0.34, True, 0.3)); put(11.5, chime((1046.5, 1318.5, 1568.0), 0.05, 0.12, 0.7))
put(12.0, whoosh(0.3, True, 0.15)); put(12.53, stamp(0.5)); card_out(13.6)
put(13.54, impact(0.4, 0.8))
# not responding
card_in(14.14); put(15.42, beep(196, 0.12, 0.16)); put(15.56, beep(185, 0.16, 0.14)); put(15.42, buzz(0.12, 0.2))
for t in (17.34, 17.88, 18.41, 18.94): put(t, tick(0.12))
put(19.3, riser(0.55, 0.25)); put(19.86, impact(0.7, 1.1)); put(20.01, stamp(0.5)); put(20.03, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.12, 0.8))
card_out(21.09)
# mobile
card_in(21.09); put(21.34, impact(0.35, 0.7)); put(21.62, buzz(0.08, 0.12)); put(23.75, chime((1568.0,), 0, 0.12, 0.5))
put(24.28, pop(700, 0.16)); put(24.83, pop(820, 0.16)); card_out(25.89)
# ui/ux
put(26.43, whoosh(0.35, True, 0.22)); put(26.46, impact(0.35, 0.7)); put(26.97, stamp(0.45)); put(28.56, whoosh(0.3, False, 0.16))
# windows -> linux
card_in(32.84, 0.26); put(33.88, impact(0.5, 0.8))
put(34.16, crack(0.6)); put(34.24, beep(330, 0.08, 0.16)); put(34.32, beep(247, 0.08, 0.16))
put(34.40, impact(1.0, 1.5)); put(34.40, shatter(0.45, 1.1)); put(34.42, whoosh(0.45, False, 0.3))
put(34.6, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.13, 0.9)); card_out(36.58)
# terminal
card_in(37.11); put(37.4, pop(820, 0.12))
for i in range(25): put(37.25 + i * 0.036, tick(0.1))
put(40.36, chime((1318.5,), 0, 0.12, 0.5)); put(40.85, chime((1568.0,), 0, 0.12, 0.5)); put(42.26, pop(620, 0.14))
put(42.99, impact(0.5, 0.9)); put(42.99, whoosh(0.3, True, 0.18))
for t in (43.53, 44.07): put(t, tick(0.1))
card_out(44.6); put(45.13, whoosh(0.25, False, 0.12))
# day 2
put(46.04, whoosh(0.3, True, 0.2)); put(46.2, pop(900, 0.16)); put(47.81, whoosh(0.25, False, 0.14))
# end card
put(47.6, riser(0.75, 0.25)); put(48.35, impact(0.8, 1.3))
for i in range(30): put(48.88 + i * 0.015, tick(0.04))
put(49.4, pop(900, 0.2)); put(49.42, chime((1568.0, 2093.0), 0.06, 0.12, 0.6))
put(49.94, whoosh(0.35, True, 0.22)); put(50.48, pop(560, 0.16)); put(51.02, whoosh(0.3, True, 0.18))
put(51.6, pop(1100, 0.2)); put(51.65, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.13, 1.0))

bed = bed[:int(SR * DUR)]
peak = np.max(np.abs(bed)); bed = bed / max(peak, 1e-9) * 0.9
st = np.stack([bed, np.concatenate([np.zeros(int(SR * .006)), bed[:-int(SR * .006)]]) * 0.92 + bed * 0.08], 1)
with wave.open(os.path.join(HERE, 'out', 'sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print('sfx ok, peak', peak)
