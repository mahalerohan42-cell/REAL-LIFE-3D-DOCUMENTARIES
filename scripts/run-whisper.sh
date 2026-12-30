#!/usr/bin/env bash
set -euo pipefail

# Wrapper that uses the project's Python virtual environment (.venv) if present,
# otherwise falls back to system python3.
PYTHON_BIN="python3"
if [ -x ".venv/bin/python" ]; then
  PYTHON_BIN=".venv/bin/python"
fi

MODEL="${WHISPER_MODEL:-tiny.en}"

"$PYTHON_BIN" scripts/transcribe-whisper.py \
  public/audio/narration-test.wav \
  public/captions/test-captions.json \
  "$MODEL"

"$PYTHON_BIN" scripts/transcribe-whisper.py \
  public/audio/narration.wav \
  public/captions/documentary-captions.json \
  "$MODEL"
