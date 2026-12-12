#!/usr/bin/env bash
# 3. Reels (12 Aralık etkinliği, yazısız hatıra): klipler, fotoğraflar, müzik ve çocuğun sesi.
# Kaynaklar: public/media/etkinlik3/src/vNN.mov (gönderiliş sırası), foto/IMG_*.jpg, ham.wav (müzik kaydı)
# Kurallar: yerde çorba içen çocuklar YOK (v03, v04 kullanılmaz); ağırlık cami içi.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/media/etkinlik3/src
OUT=public/media/etkinlik3/hazir
mkdir -p "$OUT"

# ad kaynak başlangıç(sn) süre(sn) ton
CLIPS=(
  "c01 v13 1.2 2.6 ic"
  "c02 v02 0.0 2.6 ic"
  "c03 v19 3.0 2.6 ic"
  "c04 v17 0.0 3.8 ic"
  "c05 v18 0.0 3.8 ic"
  "c06 v14 3.0 3.8 ic"
  "c07 v15 5.3 3.8 ic"
  "c08 v16 3.4 4.9 ic"
  "c09 v12 0.0 2.6 dis"
  "c10 v01 0.0 3.6 gece"
)
COVER="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1"
for row in "${CLIPS[@]}"; do
  read -r name src ss dur tone <<<"$row"
  case $tone in
    gece) GRADE="eq=gamma=1.22:contrast=1.06:saturation=0.95:brightness=0.02,colorbalance=rs=0.02:bs=-0.01:rm=0.01" ;;
    dis)  GRADE="eq=gamma=1.08:contrast=1.07:saturation=1.1,colorbalance=rs=0.03:bs=-0.03:rm=0.02:bm=-0.02" ;;
    *)    GRADE="eq=gamma=1.02:contrast=1.08:saturation=1.12,colorbalance=rs=0.035:gs=0.005:bs=-0.035:rm=0.025:bm=-0.025" ;;
  esac
  ffmpeg -y -v error -ss "$ss" -i "$SRC/$src.mov" -t "$dur" \
    -vf "$COVER,fps=30,$GRADE,unsharp=5:5:0.45,format=yuv420p" \
    -an -c:v libx264 -preset slow -crf 13 -pix_fmt yuv420p "$OUT/$name.mp4"
  echo "hazır: $name"
done

python3 - <<'PY'
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
src = "public/media/etkinlik3/foto"; out = "public/media/etkinlik3/hazir"
def cover(im, W, H):
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))
def grade(im, gamma=1.06, sat=1.1, con=1.06):
    im = im.point(lambda v: 255 * (v / 255) ** (1 / gamma))
    return ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(con)).enhance(sat)
def load(n): return ImageOps.exif_transpose(Image.open(f"{src}/IMG_{n}.jpg")).convert("RGB")
# Dikey fotoğraflar: Ken Burns payıyla
for n in ("6016", "5996", "6023"):
    grade(cover(load(n), 1296, 2304)).save(f"{out}/f{n}.jpg", quality=94)
# Toplu fotoğraflar (yatay): kart + bulanık arka plan
for n in ("6002", "6003"):
    g = grade(load(n), 1.1, 1.06, 1.05)
    g.resize((1600, 1200), Image.LANCZOS).save(f"{out}/grup{n}.jpg", quality=95)
    bg = cover(g, 540, 960).filter(ImageFilter.GaussianBlur(20))
    ImageEnhance.Brightness(bg).enhance(0.5).resize((1080, 1920), Image.LANCZOS).save(f"{out}/grup{n}_bg.jpg", quality=90)
print("fotoğraflar hazır")
PY

# Müzik: Ömer Karaoğlu "Lâ İlâhe İllallah" kaydı. 105 BPM, güçlü vuruş 2.079 sn → videonun 0. karesi
ffmpeg -y -v error -ss 2.079 -t 52 -i public/media/etkinlik3/ham.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/media/etkinlik3/muzik.wav
# Çocuğun sesi (v01): gürültü azaltma + konuşma bandı + seviye
ffmpeg -y -v error -t 3.6 -i "$SRC/v01.mov" -vn -af "highpass=f=110,lowpass=f=9000,afftdn=nf=-30,loudnorm=I=-15:TP=-1.5:LRA=7" -ar 48000 -ac 2 public/media/etkinlik3/ses.wav
echo bitti
