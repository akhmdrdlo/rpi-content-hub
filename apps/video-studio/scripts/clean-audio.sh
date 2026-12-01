#!/usr/bin/env bash
# Tipe D: buang jeda hening > 0.6s dan normalkan loudness ke -14 LUFS.
# Catatan: silenceremove hanya memotong audio; untuk jump-cut video yang sinkron,
# pakai timestamp silencedetect lalu potong di Remotion/FFmpeg.
set -euo pipefail
[ $# -eq 1 ] || { echo "usage: $0 <input>" >&2; exit 1; }
out="${1%.*}-clean.m4a"
ffmpeg -y -i "$1" -vn \
  -af "silenceremove=stop_periods=-1:stop_duration=0.6:stop_threshold=-40dB,loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:a aac -b:a 192k "$out"
echo "$out"
