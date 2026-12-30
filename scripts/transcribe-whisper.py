#!/usr/bin/env python3
"""
Word-Timed Caption Extractor using Open-Source Whisper (faster-whisper).

Decodes audio with ffmpeg directly to 16 kHz mono float32 PCM so it works
reliably across all PyAV / Python versions.

Usage:
  python3 scripts/transcribe-whisper.py <input-audio> <output-json> [model-name]
"""

import json
import os
import subprocess
import sys
import numpy as np
from faster_whisper import WhisperModel


def load_audio_ffmpeg(audio_path: str, sample_rate: int = 16000) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-threads", "0",
        "-i", audio_path,
        "-f", "f32le",
        "-ac", "1",
        "-acodec", "pcm_f32le",
        "-ar", str(sample_rate),
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def transcribe_to_json(audio_path: str, output_path: str, model_name: str = "tiny.en") -> None:
    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    print(f"Decoding {audio_path} with ffmpeg (16 kHz mono)...")
    audio = load_audio_ffmpeg(audio_path, 16000)

    print(f"Loading Whisper model '{model_name}' on CPU (int8)...")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")

    print(f"Transcribing {audio_path} with word timestamps...")
    segments, info = model.transcribe(
        audio,
        language="en",
        word_timestamps=True,
        vad_filter=False,
    )

    captions = []
    for segment in segments:
        if not segment.words:
            continue
        for w in segment.words:
            start_ms = int(round(w.start * 1000))
            end_ms = int(round(w.end * 1000))
            if end_ms <= start_ms:
                end_ms = start_ms + 80
            captions.append(
                {
                    "text": w.word if w.word.startswith(" ") else f" {w.word}",
                    "startMs": start_ms,
                    "endMs": end_ms,
                    "timestampMs": int(round((start_ms + end_ms) / 2)),
                    "confidence": round(float(w.probability), 3) if w.probability is not None else None,
                }
            )

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(captions, f, indent=2)

    print(f"Saved {len(captions)} word-timed captions to {output_path} (duration {info.duration:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: transcribe-whisper.py <input-audio> <output-json> [model-name]")
        sys.exit(1)

    src = sys.argv[1]
    dst = sys.argv[2]
    mdl = sys.argv[3] if len(sys.argv) >= 4 else "tiny.en"
    transcribe_to_json(src, dst, mdl)
