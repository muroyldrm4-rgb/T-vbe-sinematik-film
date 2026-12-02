#!/usr/bin/env bash
# Remotion çıktısını Instagram Reels için son haline getirir (FFmpeg):
# H.264 High, yuv420p, 30 fps, 1080x1920, AAC 48 kHz 192k, +faststart
set -euo pipefail
IN="${1:?giriş}"; OUT="${2:?çıkış}"
ffmpeg -hide_banner -loglevel error -y -i "$IN" \
  -c:v libx264 -profile:v high -level 4.2 -preset slower -tune film -crf 16 -maxrate 15M -bufsize 30M \
  -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$OUT"
echo "Hazır: $OUT"
