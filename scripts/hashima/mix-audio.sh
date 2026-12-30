#!/usr/bin/env bash
set -euo pipefail

# Builds the exact 130.0s master soundtrack for HASHIMA ISLAND: THE FORGOTTEN ISLAND
# Aligned to exact 8-scene timeline:
#   0-14s   Ocean surf & wind (The Island in the Sea)
#   14-30s  Harbor steam & ocean (Discovery of Coal)
#   30-48s  Ocean & gentle wind (A City in the Ocean)
#   48-65s  Underground mine tunnel (The Difficult History)
#   65-79s  Coastal wind & distant harbor (The Beginning of the End)
#   79-94s  Ferry horn & ocean (The Final Days)
#   94-111s Coastal wind & waves (Nature Takes Over)
#   111-130s Waves & wind hold (The Forgotten Island)

SFX="public/hashima/audio/sfx"
NARR="public/hashima/audio/narration.wav"
OUT="public/hashima/audio/master-mix.wav"

ffmpeg -y \
  -i "$NARR" \
  -i "$SFX/hashima-score.wav" \
  -stream_loop -1 -i "$SFX/ocean-surf.wav" \
  -stream_loop -1 -i "$SFX/coastal-wind.wav" \
  -stream_loop -1 -i "$SFX/harbor-steam.wav" \
  -stream_loop -1 -i "$SFX/mine-tunnel.wav" \
  -i "$SFX/ferry-horn.wav" \
  -filter_complex "
    [0:a]adelay=2000|2000,apad=whole_dur=130,volume=1.25[narr];
    [1:a]atrim=0:130,asetpts=PTS-STARTPTS,volume=0.14[score];
    [2:a]atrim=0:130,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=1.0,afade=t=out:st=125:d=5.0,volume=0.13[sea];
    [3:a]atrim=0:14,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=13.2:d=0.8,volume=0.10[w1];
    [4:a]atrim=0:16,asetpts=PTS-STARTPTS,adelay=14000|14000,afade=t=in:st=14:d=0.8,afade=t=out:st=29.2:d=0.8,volume=0.11[harb];
    [5:a]atrim=0:17,asetpts=PTS-STARTPTS,adelay=48000|48000,afade=t=in:st=48:d=0.7,afade=t=out:st=64.2:d=0.8,volume=0.16[mine];
    [3:a]atrim=0:14,asetpts=PTS-STARTPTS,adelay=65000|65000,afade=t=in:st=65:d=0.6,afade=t=out:st=78.2:d=0.8,volume=0.11[w5];
    [6:a]atrim=0:8,asetpts=PTS-STARTPTS,adelay=80500|80500,afade=t=in:st=80.5:d=0.4,afade=t=out:st=86.5:d=2.0,volume=0.22[horn];
    [3:a]atrim=0:36,asetpts=PTS-STARTPTS,adelay=94000|94000,afade=t=in:st=94:d=0.8,afade=t=out:st=126:d=4.0,volume=0.12[w7];
    [narr][score][sea][w1][harb][mine][w5][horn][w7]amix=inputs=9:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.89:level=false:attack=8:release=80[out]
  " \
  -map "[out]" -t 130 -ar 48000 -ac 2 "$OUT" -loglevel error

echo "Built $OUT:"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,sample_rate,channels -of default=noprint_wrappers=1 "$OUT"
