#!/usr/bin/env bash
# Word-level transcript bahasa Indonesia -> <file>.json, untuk @remotion/captions.
# Butuh whisper.cpp (bisa via @remotion/install-whisper-cpp). Set WHISPER_BIN & WHISPER_MODEL.
set -euo pipefail
[ $# -eq 1 ] || { echo "usage: $0 <video-or-audio>" >&2; exit 1; }
: "${WHISPER_BIN:?set WHISPER_BIN ke path whisper-cli}"
: "${WHISPER_MODEL:?set WHISPER_MODEL ke path model ggml (mis. ggml-medium.bin)}"
wav="${1%.*}.wav"
ffmpeg -y -i "$1" -ar 16000 -ac 1 -c:a pcm_s16le "$wav"
"$WHISPER_BIN" -m "$WHISPER_MODEL" -l id -ml 1 -ojf -of "${1%.*}" "$wav"
echo "${1%.*}.json"
