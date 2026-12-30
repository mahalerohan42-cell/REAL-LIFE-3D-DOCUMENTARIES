#!/usr/bin/env bash
set -euo pipefail

mkdir -p public/pripyat/audio public/pripyat/captions

echo "Generating calm, serious documentary narration (free espeak-ng)..."
# Deep calm voice pacing matched so exact verbatim script sits comfortably inside 130s
espeak-ng -v en-us+m3 -s 158 -p 36 -g 3 -w /tmp/pripyat-raw.wav -f scripts/pripyat/narration-script.txt

# Warm broadcast documentary voice shaping & loudness normalization
ffmpeg -y -i /tmp/pripyat-raw.wav \
  -af "highpass=f=75,lowpass=f=6800,equalizer=f=180:width_type=o:width=1.4:g=2.5,equalizer=f=3200:width_type=o:width=1.5:g=1.2,loudnorm=I=-15:TP=-1.5:LRA=9" \
  -ar 44100 -ac 1 public/pripyat/audio/narration.wav -loglevel error

rm -f /tmp/pripyat-raw.wav

DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/pripyat/audio/narration.wav)
echo "Generated public/pripyat/audio/narration.wav (${DUR}s)"

PYTHON_BIN="python3"
if [ -x ".venv/bin/python" ]; then
  PYTHON_BIN=".venv/bin/python"
fi

"$PYTHON_BIN" scripts/transcribe-whisper.py \
  public/pripyat/audio/narration.wav \
  public/pripyat/captions/pripyat-captions.json \
  "${WHISPER_MODEL:-tiny.en}"
