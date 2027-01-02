#!/usr/bin/env bash
# 5. Reels (2 Ocak): ~23.5 sn hatıra. Kaynaklar public/media/etkinlik5/src
# v6497, v6496: 60 fps → temiz ağır çekim; v1768 (yürüyüş) ve vkoridor: normal hız
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/media/etkinlik5/src
OUT=public/media/etkinlik5/hazir
mkdir -p "$OUT"
COVER="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1"
IC="eq=gamma=1.02:contrast=1.08:saturation=1.12,colorbalance=rs=0.035:gs=0.005:bs=-0.035:rm=0.025:bm=-0.025"
GECE="eq=gamma=1.18:contrast=1.06:saturation=1.12,colorbalance=rs=0.02:bs=0.03"
KOR="eq=gamma=0.98:contrast=1.08:saturation=1.1,colorbalance=rs=0.03:bs=-0.03"
# ad kaynak başlangıç kaynak-süre hız ton
CLIPS=(
  "c1 v1768.mov 0.3 4.65 1 gece"
  "c2 v6497.mp4 0.0 1.82 0.6 ic"
  "c3 v6497.mp4 4.0 0.91 0.6 ic"
  "c4 v6496.mp4 0.0 1.97 0.65 ic"
  "c5 vkoridor.mov 5.0 3.04 1 kor"
  "c6 v6497.mp4 13.0 3.13 0.6 ic"
)
for row in "${CLIPS[@]}"; do
  read -r name src ss dur spd tone <<<"$row"
  G=$IC; [ "$tone" = gece ] && G=$GECE; [ "$tone" = kor ] && G=$KOR
  ffmpeg -y -v error -ss "$ss" -t "$dur" -i "$SRC/$src" \
    -vf "setpts=PTS/$spd,fps=30,$COVER,$G,unsharp=5:5:0.45,format=yuv420p" \
    -an -c:v libx264 -preset slow -crf 13 -pix_fmt yuv420p "$OUT/$name.mp4"
  echo "hazır: $name"
done

python3 - <<'PY'
from PIL import Image, ImageOps, ImageEnhance
src="public/media/etkinlik5/src"; out="public/media/etkinlik5/hazir"
im = ImageOps.exif_transpose(Image.open(f"{src}/giris.jpg")).convert("RGB")
im = im.point(lambda v: 255*(v/255)**(1/1.06))
im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.06)).enhance(1.1)
r = max(1296/im.width, 2304/im.height)
im = im.resize((round(im.width*r), round(im.height*r)), Image.LANCZOS)
l,t=(im.width-1296)//2,(im.height-2304)//2
im.crop((l,t,l+1296,t+2304)).save(f"{out}/giris.jpg", quality=94)
print("foto hazır")
PY

# Müzik: ekran kaydından yalnız ses, en baştan. 79.1 BPM, güçlü vuruş 1.617 sn
ffmpeg -y -v error -t 24.2 -i public/media/etkinlik5/ham.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/media/etkinlik5/muzik.wav
echo bitti

# Toplu fotoğraf (yatay): kapanışta tam genişlikte; arka planı bulanık kopyası
python3 - <<'PY'
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
src="public/media/etkinlik5/src/grup.jpg"; out="public/media/etkinlik5/hazir/"
g=ImageOps.exif_transpose(Image.open(src)).convert("RGB")
g=g.point(lambda v:255*(v/255)**(1/1.05)); g=ImageEnhance.Color(ImageEnhance.Contrast(g).enhance(1.05)).enhance(1.06)
g.resize((2160, round(2160*g.height/g.width)), Image.LANCZOS).save(out+"grup.jpg",quality=94)
r=max(540/g.width,960/g.height); bg=g.resize((round(g.width*r),round(g.height*r)))
l,t=(bg.width-540)//2,(bg.height-960)//2
bg=bg.crop((l,t,l+540,t+960)).filter(ImageFilter.GaussianBlur(22))
ImageEnhance.Brightness(bg).enhance(0.45).resize((1080,1920),Image.LANCZOS).save(out+"grup_bg.jpg",quality=90)
PY
