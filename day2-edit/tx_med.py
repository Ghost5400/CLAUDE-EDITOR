import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8")
for f in sys.argv[1:]:
    w_=wave.open(f); a=np.frombuffer(w_.readframes(w_.getnframes()),np.int16).astype(np.float32)/32768
    segs, info = m.transcribe(a, word_timestamps=True, language="en", beam_size=5, condition_on_previous_text=False, initial_prompt="Claude, website, UI UX, Windows, Linux, mobile, backup.")
    out=[]; print("=====", f)
    for s in segs:
        print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
        out += [dict(w=w.word, s=round(w.start,2), e=round(w.end,2)) for w in s.words]
    json.dump(out, open(f.replace('.wav','_words.json'),'w'), indent=0)
