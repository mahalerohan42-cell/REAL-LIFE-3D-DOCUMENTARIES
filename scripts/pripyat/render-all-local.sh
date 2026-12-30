#!/usr/bin/env bash
set -euo pipefail

# Resumable local scene-by-scene renderer + final 130s MP4 assembler
# for PRIPYAT — THE CITY THAT TIME FORGOT.
#
# Renders each of the 8 scenes muted (video-only H.264), then joins them
# with the continuous 130.0s master audio mix (master-mix.wav) into:
#   out/pripyat/pripyat-the-city-that-time-forgot.mp4

OUT_DIR="out/pripyat/scenes"
mkdir -p "$OUT_DIR"

SCENES=(
  "Pripyat-Scene-01-Intro"
  "Pripyat-Scene-02-ModernCity"
  "Pripyat-Scene-03-PowerPlant"
  "Pripyat-Scene-04-Accident"
  "Pripyat-Scene-05-Uncertainty"
  "Pripyat-Scene-06-Evacuation"
  "Pripyat-Scene-07-Reclaimed"
  "Pripyat-Scene-08-Legacy"
)

if [ ! -f public/pripyat/audio/master-mix.wav ]; then
  bash scripts/pripyat/mix-audio.sh
fi

> out/pripyat/concat.txt
for i in "${!SCENES[@]}"; do
  IDX=$((i + 1))
  COMP="${SCENES[$i]}"
  TARGET="$OUT_DIR/$(printf '%02d' "$IDX")-$COMP.mp4"
  if [ -f "$TARGET" ]; then
    echo "Skipping already rendered $TARGET"
  else
    echo "Rendering $COMP -> $TARGET"
    npx remotion render src/pripyat/index.ts "$COMP" "$TARGET" \
      --codec=h264 --crf=20 --pixel-format=yuv420p --concurrency=1 --muted
  fi
  echo "file '$(pwd)/$TARGET'" >> out/pripyat/concat.txt
done

FINAL="out/pripyat/pripyat-the-city-that-time-forgot.mp4"
ffmpeg -y -f concat -safe 0 -i out/pripyat/concat.txt \
  -i public/pripyat/audio/master-mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart \
  "$FINAL" -loglevel error

echo "Final documentary ready: $FINAL"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,pix_fmt,sample_rate -of default=noprint_wrappers=1 "$FINAL"
