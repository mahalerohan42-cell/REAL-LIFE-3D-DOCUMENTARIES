#!/usr/bin/env bash
set -euo pipefail

# Builds the continuous 130.0-second master soundtrack for Pripyat:
# - Exact verbatim narration (starts at 2.0s, loudest & clearest)
# - Subtle somber documentary score (0-130s, quietly beneath narration)
# - Scene-matched ambience & SFX aligned exactly to PRIPYAT_SCENES
#
# Output: public/pripyat/audio/master-mix.wav (48 kHz stereo PCM)

OUT="public/pripyat/audio/master-mix.wav"
SFX="public/pripyat/audio/sfx"

ffmpeg -y \
  -i public/pripyat/audio/narration.wav \
  -i "$SFX/documentary-score.wav" \
  -stream_loop -1 -i "$SFX/wind-overcast.wav" \
  -stream_loop -1 -i "$SFX/city-ambience.wav" \
  -stream_loop -1 -i "$SFX/plant-hum.wav" \
  -i "$SFX/reactor-rumble.wav" \
  -stream_loop -1 -i "$SFX/bus-idle.wav" \
  -filter_complex "
    [0:a]adelay=2000|2000,apad=whole_dur=130,volume=1.0[narr];
    [1:a]atrim=0:130,asetpts=PTS-STARTPTS,volume=0.18[score];
    [2:a]atrim=0:13,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=12.2:d=0.8,volume=0.12[amb1];
    [3:a]atrim=0:22,asetpts=PTS-STARTPTS,adelay=13000|13000,afade=t=in:st=13:d=0.6,afade=t=out:st=34.2:d=0.8,volume=0.12[amb2];
    [4:a]atrim=0:9,asetpts=PTS-STARTPTS,adelay=35000|35000,afade=t=in:st=35:d=0.5,afade=t=out:st=43.4:d=0.6,volume=0.14[amb3];
    [5:a]atrim=0:8,asetpts=PTS-STARTPTS,adelay=44000|44000,afade=t=in:st=44:d=0.4,afade=t=out:st=50.5:d=1.5,volume=0.26[amb4];
    [2:a]atrim=0:8,asetpts=PTS-STARTPTS,adelay=53000|53000,afade=t=in:st=53:d=0.6,afade=t=out:st=60.3:d=0.7,volume=0.12[amb5];
    [6:a]atrim=0:21,asetpts=PTS-STARTPTS,adelay=61000|61000,afade=t=in:st=61:d=0.7,afade=t=out:st=81.2:d=0.8,volume=0.14[amb6];
    [2:a]atrim=0:48,asetpts=PTS-STARTPTS,adelay=82000|82000,afade=t=in:st=82:d=0.8,afade=t=out:st=126.0:d=4.0,volume=0.12[amb7];
    [narr][score][amb1][amb2][amb3][amb4][amb5][amb6][amb7]amix=inputs=9:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95[out]
  " \
  -map "[out]" -t 130 -ar 48000 -ac 2 "$OUT" -loglevel error

echo "Built $OUT:"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,sample_rate,channels -of default=noprint_wrappers=1 "$OUT"
