#!/usr/bin/env python3
"""
Synthesizes natural English documentary narration for HASHIMA ISLAND using free edge-tts.
Output: public/hashima/audio/narration.wav (48 kHz mono PCM WAV).
"""
import asyncio
import os
import subprocess
import edge_tts

SCRIPT_PATH = "scripts/hashima/narration-script.txt"
MP3_PATH = "public/hashima/audio/narration-raw.mp3"
WAV_PATH = "public/hashima/audio/narration.wav"
VOICE = "en-US-ChristopherNeural"
RATE = "+11%"
PITCH = "-1Hz"


async def main() -> None:
    os.makedirs(os.path.dirname(WAV_PATH), exist_ok=True)
    with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
        text = "\n\n".join(line.strip() for line in f.read().splitlines() if line.strip())
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
    await communicate.save(MP3_PATH)
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error", "-i", MP3_PATH,
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", WAV_PATH
    ])
    os.remove(MP3_PATH)
    dur = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", WAV_PATH
    ]).decode().strip()
    print(f"Generated {WAV_PATH} ({dur}s, voice={VOICE})")


if __name__ == "__main__":
    asyncio.run(main())
