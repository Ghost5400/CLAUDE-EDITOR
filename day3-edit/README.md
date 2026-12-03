# Day 3 reel — "Windows ➜ Linux in 48h" (Windows + Remotion + GPU)

Final: `../DAY3_REEL_FINAL.mp4` (1080×1920, 30 fps, 69.4 s, −14 LUFS). First day on the Windows setup and first day using
**Remotion** (React) for the motion graphics instead of the GSAP/Edge pipeline of Day 1–2. Same house style
(cream paper cards, maroon `#8E1B1B` / gold `#F0A020`, Playfair 900 italic + DM Serif + Montserrat 900 + JetBrains Mono).

## Sources (not in git)
`MAIN.mp4` (talking, 4K 49 fps, audio kept) and muted B-roll `VID_20261203_141123/141402/141624/142311.mp4` in the folder
above the repo. BGM: `assets/music_slim_shady.mp3` (The Real Slim Shady, instrumental).
Logos: SVGs are in `remotion/public/img/`; `cutefish.png` is gitignored — fetch it with
`curl -L -o remotion/public/img/cutefish.png "https://github.com/cutefishos.png?size=512"`.

## Pipeline (run in order, from `day3-edit/`)
1. `python -I scripts/prep.py` — silence-detect MAIN, shrink pauses > 0.3 s to ~0.14 s (83.3 s → 69 s), 1080×1920/30 fps
   proxy `remotion/public/main.mp4` + `an/voice.wav`; muted B-roll snippets `remotion/public/b_*.mp4`.
2. `python -I scripts/tx.py small an/voice16.wav` — faster-whisper word timings (PyAV is stubbed: no py3.15 wheel).
   `python -I scripts/gen_words.py` → `remotion/src/words.json` (hand fixes + keyword colours).
3. `python -I scripts/beats.py` — BPM / beat grid / bar energy of the BGM (numpy only).
4. `cd remotion && npm i` then `node stills.mjs 1.0,5.3,23.9` (contact sheet in `out/sheet.png`) and
   `npx remotion render src/index.ts Day3 out/day3_video.mp4 --gl=angle --concurrency=12 --codec=h264 --crf=14 --muted` (~2 min on the RTX 5060).
5. `python -I scripts/sfx.py` — synth SFX bed (helpers from `reel-edit/sfx.py`), beat-snapped.
6. `python -I scripts/compose.py` — video stream-copied + voice (priority) + ducked, mid-scooped BGM + SFX → loudnorm −14.
   `--no-music` exports voice + SFX only (add the song inside Instagram if the upload gets muted).

## Music sync
104.55 BPM; track starts **2.608 s** in so a downbeat lands on "this is **Linux**" (6.58 s). The B-roll montage cuts on the
eighth-note grid before it; every card in/out is snapped to the nearest beat (`snap()` in `remotion/src/kit.tsx`, mirrored in
`scripts/sfx.py`) and the camera bumps on each beat (`beatPulse()`). Change `B0`/`MUSIC_OFFSET` in `kit.tsx`, `B0` in
`sfx.py` and `--music-offset` in `compose.py` together.

## Windows setup notes
ffmpeg 9.1 (gyan full build, winget) — NVENC works but final video is x264 from Remotion; Remotion 4.0.548 with its own
chrome-headless-shell; npm 11 needs `npm install-scripts approve esbuild`.
