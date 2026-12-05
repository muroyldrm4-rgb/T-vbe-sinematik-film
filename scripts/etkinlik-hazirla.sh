#!/usr/bin/env bash
# Etkinlik özeti Reels: seçilen video parçalarını ve fotoğrafları 1080x1920'ye hazırlar.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/media/etkinlik
OUT=public/media/etkinlik/hazir
# Müzik: kullanıcının verdiği videonun sesi → $SRC/muzik/ham.wav (ffmpeg -i video -vn -ac 2 -ar 48000)
mkdir -p "$OUT"

# ad kaynak başlangıç(sn) süre(sn) ton(gece|ic)
CLIPS=(
  "c01 v01 0.3 5.2 ic"
  "c02 v01 7.8 3.3 ic"
  "c03 v01 15.5 2.7 ic"
  "c04 v15 1.5 3.3 ic"
  "c05 v14 11.5 3.3 ic"
  "c06 v15 4.6 2.1 ic"
  "c07 v05 1.0 2.7 gece"
  "c08 v08 0.0 2.1 gece"
  "c09 v08 5.8 2.7 gece"
  "c10 v10 15.8 3.3 gece"
  "c11 v02 17.0 2.7 gece"
  "c12 v13 0.0 3.3 ic"
  "c13 v13 3.1 1.5 ic"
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
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
src = "public/media/etkinlik/foto"; out = "public/media/etkinlik/hazir"
def cover(im, W=1080, H=1920):
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))
def grade(im, gamma=1.15):
    im = im.point(lambda v: 255 * (v / 255) ** (1 / gamma))
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.1)
    return im
for n in ("5690", "5686", "5689", "5691", "5684", "5692"):
    im = ImageOps.exif_transpose(Image.open(f"{src}/IMG_{n}.jpg")).convert("RGB")
    # Ken Burns payı için biraz büyük kaydet
    grade(cover(im, 1296, 2304)).save(f"{out}/f{n}.jpg", quality=94)
g = ImageOps.exif_transpose(Image.open(f"{src}/IMG_5663.jpg")).convert("RGB")
g = ImageEnhance.Contrast(g.point(lambda v: 255 * (v / 255) ** (1 / 1.06))).enhance(1.05)
g.save(f"{out}/grup.jpg", quality=95)
bg = cover(g, 540, 960).filter(ImageFilter.GaussianBlur(18))
ImageEnhance.Brightness(bg).enhance(0.55).resize((1080, 1920), Image.LANCZOS).save(f"{out}/grup_bg.jpg", quality=90)
print("fotoğraflar hazır")
PY
ffmpeg -y -v error -i "$SRC/muzik/ham.wav" -af loudnorm=I=-14:TP=-1:LRA=11 -ar 48000 "$SRC/muzik/muzik.wav"
