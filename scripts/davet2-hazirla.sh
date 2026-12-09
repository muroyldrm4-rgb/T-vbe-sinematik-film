#!/usr/bin/env bash
# 2. davet Reels (12 Aralık): geçen haftanın etkinlik görüntülerinden, özet videoda KULLANILMAYAN anlar.
# Müzik: kullanıcının verdiği videonun sesi → public/media/davet2/ham.wav
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/media/etkinlik
OUT=public/media/davet2
mkdir -p "$OUT"

# ad kaynak başlangıç(sn) süre(sn) ton
CLIPS=(
  "d01 v01 15.3 2.7 ic"
  "d02 v14 0.0 1.7 ic"
  "d03 v02 5.0 1.7 gece"
  "d04 v08 0.0 1.4 gece"
  "d05 v06 5.0 1.7 gece"
  "d07 v09 9.6 1.3 gece"
  "d08 v13 3.1 1.3 ic"
)
COVER="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1"
for row in "${CLIPS[@]}"; do
  read -r name src ss dur tone <<<"$row"
  if [ "$tone" = gece ]; then
    GRADE="eq=gamma=1.28:contrast=1.08:saturation=1.12:brightness=0.02,colorbalance=rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03"
  else
    GRADE="eq=gamma=1.04:contrast=1.06:saturation=1.08,colorbalance=rs=0.03:bs=-0.03:rm=0.02:bm=-0.02"
  fi
  ffmpeg -y -v error -ss "$ss" -i "$SRC/$src.mov" -t "$dur" \
    -vf "$COVER,fps=30,$GRADE,unsharp=5:5:0.5,format=yuv420p" \
    -an -c:v libx264 -preset slow -crf 13 -pix_fmt yuv420p "$OUT/$name.mp4"
  echo "hazır: $name"
done

python3 - <<'PY'
from PIL import Image, ImageOps, ImageEnhance
src = "public/media/etkinlik/foto"; out = "public/media/davet2"
def cover(im, W, H):
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))
def grade(im, g=1.15):
    im = im.point(lambda v: 255 * (v / 255) ** (1 / g))
    return ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.06)).enhance(1.1)
for n in ("5681",):
    im = ImageOps.exif_transpose(Image.open(f"{src}/IMG_{n}.jpg")).convert("RGB")
    grade(cover(im, 1296, 2304)).save(f"{out}/f{n}.jpg", quality=94)
g = ImageOps.exif_transpose(Image.open(f"{src}/IMG_5664.jpg")).convert("RGB")
grade(cover(g, 1080, 1920), 1.06).save(f"{out}/grup_9x16.jpg", quality=95)
print("fotoğraflar hazır")
PY
[ -f "$OUT/muzik.wav" ] || ffmpeg -y -v error -i "$OUT/ham.wav" -af loudnorm=I=-14:TP=-1:LRA=11 -ar 48000 "$OUT/muzik.wav"
# Çalar saat sesi: numpy ile sentezlenir (bkz. sohbet) → public/media/davet2/alarm.wav

# Müzik v2: kullanıcının verdiği "Sadık Ol" enstrümantal ekran kaydından (ham2.wav).
# 75 BPM; güçlü ölçü 2.15 sn'de → 2.85 sn'den kesilince videonun 75. karesine oturur.
# ffmpeg -i <kayit.mov> -vn -ac 2 -ar 48000 "$OUT/ham2.wav"
ffmpeg -v error -y -ss 2.85 -t 26 -i "$OUT/ham2.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 "$OUT/muzik2.wav"
