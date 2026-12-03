# Day 2 reel — v2 (uncut talk, cards over video, beat-paced)

Final: `../DAY2_REEL_FINAL_v2.mp4` (1080×1920, 30 fps, 52.6 s). v1 (fast-cut version) is kept in `v1/`.

## Pipeline (run in order)
1. `python prep_full.py` — HDR→SDR tone-map of DAY2.MOV from "Okay so" (src 2.40 s) to the end, **no cuts** → `full.mov`.
2. `python gen_words2.py` — captions from the clean audio (`an/clean_words_reel.json`, per-chunk Whisper alignment,
   hand-fixed from the loudness map) → `words.js`. Hinglish lines captioned as spoken.
3. `python base.py` — gentle continuous push (one cycle / 4 bars) + 4 soft punch-ins (`cues.json`) → `out/base.mov`.
4. `python matte.py` — person matte for the text-behind-you windows (`cues.json: behind`).
5. `python make_v2.py` builds `overlay.html` (v1 CSS + `v2_cards.css` + `v2_body.html`); `timeline.js` is the GSAP timeline.
   `node render.mjs back` / `node render.mjs front`; quick stills: `SRC=full.mov sh preview.sh "1.6,34.4"`.
6. `python sfx.py` — calmer beat-locked SFX bed.
7. `python compose.py` — base → back text → person → front cards; clean voice `reel_audio.wav` (-ss 2.42) + ducked music + SFX.

## Music sync
112 BPM; track starts at **98.28 s** → its 0.5 s silence starts on "Windows" (33.88 s) and the beat slams back on
"Linux" (34.40 s) with the Tux drop. Every card in/out sits on a beat (beat list at top of `timeline.js`).
