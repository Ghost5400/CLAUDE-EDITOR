"""Tempo + beat grid + section energy of the BGM (numpy only; librosa has no py3.15 wheel). -> an/music_beats.json"""
import wave, json, os, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = wave.open(os.path.join(HERE, 'an', 'music.wav')); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop, n = 256, 1024
frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
S = np.abs(np.fft.rfft(frames, axis=1)); S = np.log1p(100 * S)
flux = np.maximum(0, np.diff(S, axis=0)).sum(1); flux = np.concatenate([[0], flux])
fr = sr / hop
low = np.log1p(100 * np.abs(np.fft.rfft(frames, axis=1))[:, 1:int(150 / (sr / n))]).sum(1)          # kick band energy
onset = flux - np.convolve(flux, np.ones(16) / 16, 'same'); onset = np.maximum(onset, 0)
# tempo via autocorrelation in 70..160 BPM
ac = np.correlate(onset, onset, 'full')[len(onset) - 1:]
lags = np.arange(len(ac)); bpm_l = 60 * fr / np.maximum(lags, 1)
m = (bpm_l > 70) & (bpm_l < 160); lag = lags[m][np.argmax(ac[m])]
# refine lag with parabolic fit
a, b, c = ac[lag - 1], ac[lag], ac[lag + 1]; lagf = lag + 0.5 * (a - c) / (a - 2 * b + c)
period = lagf / fr; bpm = 60 / period
# phase: best comb alignment
phases = np.linspace(0, period, 200, endpoint=False)
score = [onset[np.clip(((ph + np.arange(0, len(x) / sr, period)) * fr).astype(int), 0, len(onset) - 1)].sum() for ph in phases]
ph = phases[int(np.argmax(score))]
beats = np.arange(ph, len(x) / sr, period)
# loudness per beat (RMS) -> sections
rms = np.array([np.sqrt(np.mean(x[int(t * sr):int((t + period) * sr)] ** 2) + 1e-12) for t in beats])
db = 20 * np.log10(rms)
json.dump(dict(bpm=round(bpm, 3), period=period, beats=[round(float(t), 3) for t in beats], db=[round(float(d), 1) for d in db]),
          open(os.path.join(HERE, 'an', 'music_beats.json'), 'w'))
print(f'BPM {bpm:.2f}  first beat {ph:.3f}s  beats {len(beats)}  dur {len(x)/sr:.1f}s')
# bar-level energy map (4 beats/bar) to spot sections/drops/breaks
for i in range(0, len(beats) - 3, 4):
    bar = db[i:i + 4]
    print(f'bar {i//4:3d} @ {beats[i]:6.2f}s  ' + ' '.join(f'{d:5.1f}' for d in bar) + '  ' + '#' * int(max(0, (bar.mean() + 40)) ))
