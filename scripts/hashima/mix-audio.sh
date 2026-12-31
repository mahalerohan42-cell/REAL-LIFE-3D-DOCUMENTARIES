#!/usr/bin/env bash
set -euo pipefail

# Builds the exact 130.0s master soundtrack for HASHIMA ISLAND: THE FORGOTTEN ISLAND
# Aligned to new 128.68s narration (commit 6324230) with 0.5s lead-in:
#   0.0-17.9s    Ocean surf & wind (The Island in the Sea)
#   17.9-30.9s   Harbor steam & ocean (Discovery of Coal)
#   30.9-52.9s   Ocean & gentle wind (A City in the Ocean)
#   52.9-69.1s   Underground mine tunnel (The Difficult History)
#   69.1-76.8s   Coastal wind (The Beginning of the End)
#   76.8-89.0s   Ferry horn & ocean (The Final Days)
#   89.0-130.0s  Coastal wind & waves (Nature Takes Over & The Forgotten Island)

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
    [0:a]adelay=500|500,apad=whole_dur=130,volume=1.55[narr];
    [1:a]atrim=0:130,asetpts=PTS-STARTPTS,volume=0.14[score];
    [2:a]atrim=0:130,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=126:d=4.0,volume=0.13[sea];
    [3:a]atrim=0:17.9,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=17.1:d=0.8,volume=0.10[w1];
    [4:a]atrim=0:13.0,asetpts=PTS-STARTPTS,adelay=17900|17900,afade=t=in:st=17.9:d=0.7,afade=t=out:st=30.1:d=0.8,volume=0.11[harb];
    [5:a]atrim=0:16.2,asetpts=PTS-STARTPTS,adelay=52900|52900,afade=t=in:st=52.9:d=0.7,afade=t=out:st=68.3:d=0.8,volume=0.16[mine];
    [3:a]atrim=0:7.7,asetpts=PTS-STARTPTS,adelay=69100|69100,afade=t=in:st=69.1:d=0.6,afade=t=out:st=76.0:d=0.8,volume=0.11[w5];
    [6:a]atrim=0:8,asetpts=PTS-STARTPTS,adelay=78000|78000,afade=t=in:st=78.0:d=0.4,afade=t=out:st=84.0:d=2.0,volume=0.22[horn];
    [3:a]atrim=0:41.0,asetpts=PTS-STARTPTS,adelay=89000|89000,afade=t=in:st=89.0:d=0.8,afade=t=out:st=126:d=4.0,volume=0.12[w7];
    [narr][score][sea][w1][harb][mine][w5][horn][w7]amix=inputs=9:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.89:level=false:attack=8:release=80[out]
  " \
  -map "[out]" -t 130 -ar 48000 -ac 2 "$OUT" -loglevel error

echo "Built $OUT:"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,sample_rate,channels -of default=noprint_wrappers=1 "$OUT"
