# Hashima Island Documentary Scripts

Place Hashima-only scripts here (keeping `scripts/pripyat/` completely untouched):
- `narration-script.txt` — Final verbatim narration script
- `mix-audio.sh` — Builds the 130s `public/hashima/audio/master-mix.wav` from narration, score, and coastal/industrial ambience
- `render-previews.mjs` — Renders 1920×1080 scene preview stills into `out/hashima/previews/`

Caption generation can reuse the existing shared script `scripts/transcribe-whisper.py`.
