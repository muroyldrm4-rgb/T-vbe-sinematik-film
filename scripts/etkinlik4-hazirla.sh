#!/usr/bin/env bash
# 4. Reels (19 Aralık): az görüntü → ağır çekimli 40 sn hatıra. Kaynaklar public/media/etkinlik4/src
# 6184/6187: 60 fps (temiz ağır çekim); 6195: 30 fps → normal hız (ara kare tahmini çift görüntü yaptığı için kullanılmaz); 6188: gencin sesi
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/media/etkinlik4/src
OUT=public/media/etkinlik4/hazir
mkdir -p "$OUT"
COVER="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1"
IC="eq=gamma=1.02:contrast=1.08:saturation=1.12,colorbalance=rs=0.035:gs=0.005:bs=-0.035:rm=0.025:bm=-0.025"
DIS="eq=gamma=1.12:contrast=1.07:saturation=1.1,colorbalance=rs=0.03:bs=-0.02:rm=0.02:bm=-0.02"
# ad kaynak başlangıç süre hız(1=normal) ton interp(0/1)
CLIPS=(
  "c1 v6195.mp4 14.3 5.7 1 safak 0"
  "c2 v6184.mov 0.3 4.6 0.9 ic 0"
  "c3 v6184.mov 5.2 4.6 0.9 ic 0"
  "c4 v6187.mp4 0.0 4.4 0.75 dis 0"
  "c5 v6195.mp4 0.3 5.3 1 dis 0"
  "c6 v6188.mp4 0.0 11.87 1 ic 0"
)
for row in "${CLIPS[@]}"; do
  read -r name src ss dur spd tone interp <<<"$row"
  G=$IC; [ "$tone" = dis ] && G=$DIS; [ "$tone" = safak ] && G="eq=gamma=1.35:contrast=1.05:saturation=1.15:brightness=0.03,colorbalance=rs=0.03:bs=0.02"
  if [ "$interp" = 1 ]; then
    SLOW="minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=PTS/$spd,fps=30"
  else
    SLOW="setpts=PTS/$spd,fps=30"
  fi
  ffmpeg -y -v error -ss "$ss" -t "$dur" -i "$SRC/$src" \
    -vf "$SLOW,$COVER,$G,unsharp=5:5:0.45,format=yuv420p" \
    -an -c:v libx264 -preset slow -crf 13 -pix_fmt yuv420p "$OUT/$name.mp4"
  echo "hazır: $name"
done

python3 - <<'PY'
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
src="public/media/etkinlik4/foto"; out="public/media/etkinlik4/hazir"
g = ImageOps.exif_transpose(Image.open(f"{src}/IMG_6189.jpg")).convert("RGB")
g = g.point(lambda v: 255*(v/255)**(1/1.08))
g = ImageEnhance.Color(ImageEnhance.Contrast(g).enhance(1.06)).enhance(1.06)
g.resize((1080, round(1080*g.height/g.width)), Image.LANCZOS).save(f"{out}/grup.jpg", quality=95)
r = max(540/g.width, 960/g.height)
bg = g.resize((round(g.width*r), round(g.height*r)))
l,t=(bg.width-540)//2,(bg.height-960)//2
bg = bg.crop((l,t,l+540,t+960)).filter(ImageFilter.GaussianBlur(22))
ImageEnhance.Brightness(bg).enhance(0.5).resize((1080,1920), Image.LANCZOS).save(f"{out}/grup_bg.jpg", quality=90)
# Cami fotoğrafları: dikey (6217) tam ekran; yatay (6215, 6216) yükseklik 1920'ye ölçeklenir, kaydırmalı gösterilir
for n in ("6217", "6215", "6216"):
    im = ImageOps.exif_transpose(Image.open(f"{src}/IMG_{n}.jpg")).convert("RGB")
    im = im.point(lambda v: 255*(v/255)**(1/1.12))
    im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.06)).enhance(1.12)
    if im.width < im.height:
        r = max(1296/im.width, 2304/im.height)
        im = im.resize((round(im.width*r), round(im.height*r)), Image.LANCZOS)
        l,t=(im.width-1296)//2,(im.height-2304)//2
        im = im.crop((l,t,l+1296,t+2304))
    else:
        im = im.resize((round(im.width*1920/im.height), 1920), Image.LANCZOS)
    im.save(f"{out}/f{n}.jpg", quality=94)
    print(n, im.size)
print("foto hazır", g.size)
PY

# Müzik: "İbrahim Gibi" kaydı, en baştan (ilk 0.35 sn sessizlik atlanır). 107 BPM, güçlü vuruş 0.841 sn
ffmpeg -y -v error -ss 0.35 -t 42 -i public/media/etkinlik4/ham.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/media/etkinlik4/muzik.wav
# Gencin sesi: konuşmanın tamamı (0–11.87 sn), hiçbir işlem yapılmadan (ham ses)
ffmpeg -y -v error -t 11.87 -i "$SRC/v6188.mp4" -vn -c:a pcm_s16le -ar 48000 public/media/etkinlik4/ses.wav
echo bitti
