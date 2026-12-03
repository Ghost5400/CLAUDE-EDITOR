# Reel edit — "Claude Pro changed my life in 24 hours"

Final output: `../REEL_EDIT_FINAL.mp4` (1080×1920, 30 fps, 71.6 s, -14 LUFS)

## Pipeline
1. `overlay.html` – all motion graphics + captions as one GSAP timeline, keyed to the
   word timestamps in `words.js` (Whisper transcript, "port" corrected to "Pro").
2. `node render.mjs` – renders the overlay frame-by-frame (transparent) with headless Edge → `out/overlay.mov`.
   `sh preview.sh "12.5,22.9"` renders quick stills composited on the footage → `stills/sheet.png`.
3. `python sfx.py` – synthesises the sound-design bed → `out/sfx.wav`.
4. `python compose.py` – camera punch-ins/shake/grade on the footage, overlay, and the
   voice + BGM (ducked) + SFX mix → `../REEL_EDIT_FINAL.mp4`.

## Music sync
BGM starts at **24.79 s** into the track. The track's two 4-second breakdowns then land on
"past **four months** … within one… **DAY**" (beat returns exactly on "DAY", 22.77 s) and on
"Claude Code for one month … Bye" (beat returns on the DAY 1/30 end card, 69.76 s).
Change `BGM_OFFSET` in `compose.py` and the times in `overlay.html` / `sfx.py` together.

## Edit text
Captions: keyword colours in the `KW` map (start time → y/g/r/o). Hidden during the
4 MONTHS → 1 DAY takeover (`HIDE_WIN`).
