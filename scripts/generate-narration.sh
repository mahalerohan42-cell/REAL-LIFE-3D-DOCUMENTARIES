#!/usr/bin/env bash
set -euo pipefail

# Free offline narration generator using espeak-ng + ffmpeg.
# Beginners can replace public/audio/narration.wav with their own Android phone
# voice recording anytime, then run `npm run captions:whisper` to re-sync captions!

mkdir -p public/audio

echo "Generating test scene narration (free espeak-ng)..."
espeak-ng -v en-us+f3 -s 165 -p 46 -w /tmp/raw-test.wav -f scripts/narration-test.txt
ffmpeg -y -i /tmp/raw-test.wav \
  -af "highpass=f=85,lowpass=f=7000,loudnorm=I=-16:TP=-1.5:LRA=11" \
  -ar 44100 -ac 1 public/audio/narration-test.wav -loglevel error

echo "Generating full documentary narration (free espeak-ng)..."
espeak-ng -v en-us+f3 -s 148 -p 45 -w /tmp/raw-doc.wav -f scripts/narration-script.txt
ffmpeg -y -i /tmp/raw-doc.wav \
  -af "highpass=f=85,lowpass=f=7000,loudnorm=I=-16:TP=-1.5:LRA=11" \
  -ar 44100 -ac 1 public/audio/narration.wav -loglevel error

rm -f /tmp/raw-test.wav /tmp/raw-doc.wav

echo "Done! Narration files created:"
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/audio/narration-test.wav | awk '{printf "  public/audio/narration-test.wav  (%.1fs)\n", $1}'
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/audio/narration.wav | awk '{printf "  public/audio/narration.wav       (%.1fs)\n", $1}'
