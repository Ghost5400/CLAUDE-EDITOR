"""Word-level transcript with faster-whisper. PyAV has no py3.15 wheel, so it is stubbed (we pass decoded numpy audio).
usage: python -I tx.py MODEL in.wav [...]  -> in_words.json"""
import sys, types, json, wave, numpy as np
sys.modules.setdefault('av', types.ModuleType('av'))
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
for f in sys.argv[2:]:
    w_ = wave.open(f); a = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32) / 32768
    segs, info = m.transcribe(a, word_timestamps=True, language="en", condition_on_previous_text=False)
    out = []; print("=====", f)
    for s in segs:
        print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
        out += [dict(w=w.word.strip(), s=round(w.start, 2), e=round(w.end, 2), p=round(w.probability, 2)) for w in s.words]
    json.dump(out, open(f.replace('.wav', '_words.json'), 'w'), indent=0)
