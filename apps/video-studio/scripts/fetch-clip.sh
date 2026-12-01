#!/usr/bin/env bash
# Tipe A: unduh segmen kajian lalu crop tengah ke 9:16.
# Usage: fetch-clip.sh <url> <start HH:MM:SS> <end HH:MM:SS> <out-name>
set -euo pipefail
[ $# -eq 4 ] || { echo "usage: $0 <url> <start> <end> <out-name>" >&2; exit 1; }
cd "$(dirname "$0")/.." && mkdir -p tmp
yt-dlp -f "bv*[height<=1080]+ba/b" --download-sections "*$2-$3" -o "tmp/$4-src.%(ext)s" "$1"
src=$(ls tmp/"$4"-src.* | head -1)
# Crop tengah. Untuk wajah yang tidak di tengah, ubah offset x secara manual.
ffmpeg -y -i "$src" -vf "crop=ih*9/16:ih,scale=1080:1920" -r 30 -c:v libx264 -pix_fmt yuv420p -c:a aac "tmp/$4.mp4"
echo "tmp/$4.mp4"
