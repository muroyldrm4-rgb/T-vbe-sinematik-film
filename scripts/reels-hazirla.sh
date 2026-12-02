#!/usr/bin/env bash
# Kaynak videoyu Remotion montajı için hazırlar (FFmpeg).
#  - Üstteki gömülü Arapça başlık bandını (kaynak y≈140–300 px) kırparak çıkarır
#  - 1080x1920 (9:16) lanczos ölçekleme, hafif netleştirme, sinematik renk
#  - Sesi ayrı, Reels standardına (-14 LUFS) normalize eder
# Kullanım: bash scripts/reels-hazirla.sh /yol/kaynak.mp4
set -euo pipefail
SRC="${1:?Kaynak video yolu gerekli}"
OUT=public/media/reels
mkdir -p "$OUT"

# 720x1280 kaynak: x=88, y=306 noktasından 544x967 (9:16) kırp -> başlık bandı tamamen dışarıda kalır
ffmpeg -hide_banner -y -i "$SRC" -an \
  -vf "crop=544:967:88:306,scale=1080:1920:flags=lanczos,unsharp=5:5:0.55:5:5:0.0,eq=contrast=1.06:saturation=1.10:gamma=0.98,colorbalance=rs=0.02:bs=-0.02:rh=0.03:bh=-0.03,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 15 -g 15 -movflags +faststart "$OUT/kaynak_9x16.mp4"

# Ses: iki geçişli loudnorm yerine tek geçiş yeterli; baş/son yumuşatma Remotion tarafında
ffmpeg -hide_banner -y -i "$SRC" -vn \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a pcm_s16le "$OUT/kaynak_ses.wav"

echo "Hazır: $OUT/kaynak_9x16.mp4, $OUT/kaynak_ses.wav"

# Geçiş efektleri (sentez, telifsiz): yumuşak whoosh + derin vuruş
ffmpeg -hide_banner -loglevel error -y -f lavfi -i "anoisesrc=d=0.9:c=pink:a=0.6:r=48000" \
  -af "highpass=f=300,lowpass=f=5000,afade=t=in:d=0.55:curve=exp,afade=t=out:st=0.55:d=0.35,volume=0.9" "$OUT/sfx_whoosh.wav"
ffmpeg -hide_banner -loglevel error -y -f lavfi -i "sine=f=55:d=1.6:r=48000" -f lavfi -i "anoisesrc=d=0.08:c=brown:a=0.5:r=48000" \
  -filter_complex "[0]volume='exp(-3*t)':eval=frame,afade=t=in:d=0.005[s];[1]lowpass=f=900[n];[s][n]amix=inputs=2:normalize=0,volume=1.6" "$OUT/sfx_impact.wav"
echo "Efektler hazır."

# Duyuru 5 sn uzatıldı: sona yakın 8 vuruşluk bölüm (47.832–52.656 sn) vuruş-hizalı olarak
# 52.656 sn'ye yeniden eklenir; birleşimler 10 ms yumuşatmalı. Ses yine doğal sonuyla biter.
A=47.832; B=52.656
ffmpeg -hide_banner -loglevel error -y -i "$OUT/kaynak_ses.wav" -filter_complex \
 "[0]atrim=0:$B,asetpts=N/SR/TB,afade=t=out:st=$(echo "$B-0.01"|bc):d=0.01[a];\
  [0]atrim=$A:$B,asetpts=N/SR/TB,afade=t=in:d=0.01,afade=t=out:st=$(echo "$B-$A-0.01"|bc):d=0.01[b];\
  [0]atrim=start=$B,asetpts=N/SR/TB,afade=t=in:d=0.01[c];[a][b][c]concat=n=3:v=0:a=1" \
 -c:a pcm_s16le "$OUT/kaynak_ses_uzun.wav"
echo "Uzatılmış ses hazır."

# Ek görüntüler (yerel yürüyüş videoları): gece meydanı sahnesinin (kare 849–1143) yerine geçer.
#   kare 849–991  : yuruyus1.mp4, 0.50 sn'den itibaren 142 kare
#   kare 991–1143 : yuruyus2.mp4, 2.50 sn'den itibaren 152 kare (kesme 33.03 sn'deki vuruşta)
# Gündüz çekimleri "şafak tonu"na çekilir (koyu, soğuk gölge, hafif sıcak ışık).
EK=public/media/ek
if [ -f "$EK/yuruyus1.mp4" ] && [ -f "$EK/yuruyus2.mp4" ]; then
  G="fps=30,scale=1080:1944:flags=lanczos,crop=1080:1920:0:12,unsharp=5:5:0.7,eq=brightness=-0.08:contrast=1.08:saturation=0.8:gamma=0.86,colorbalance=rs=-0.06:gs=-0.01:bs=0.10:rm=-0.02:bm=0.05:rh=0.05:gh=0.02:bh=-0.03,vignette=PI/4.5,setsar=1,format=yuv420p"
  ffmpeg -hide_banner -loglevel error -y -i "$OUT/kaynak_9x16.mp4" -ss 0.5 -i "$EK/yuruyus1.mp4" -ss 2.5 -i "$EK/yuruyus2.mp4" -filter_complex \
   "[0]trim=start_frame=0:end_frame=849,setpts=PTS-STARTPTS,setsar=1[a];\
    [1]$G,trim=end_frame=142,setpts=PTS-STARTPTS[b];\
    [2]$G,trim=end_frame=152,setpts=PTS-STARTPTS[c];\
    [0]trim=start_frame=1143,setpts=PTS-STARTPTS,setsar=1[d];\
    [a][b][c][d]concat=n=4:v=1:a=0[v]" -map "[v]" -an \
   -c:v libx264 -preset slow -crf 15 -g 15 -movflags +faststart "$OUT/kaynak_9x16_montaj.mp4"
  echo "Montaj arka planı hazır: $OUT/kaynak_9x16_montaj.mp4"
fi

# 50 sn sürüm: yazısız anlardan, vuruşa denk gelen 4 bölüm çıkarılır (kare, 30 fps; bitiş hariç).
# Aynı aralıklar src/reels/timeline.ts içindeki REMOVED ile birebir aynı olmalıdır.
REMOVED="331:385 548:657 1055:1146 1381:1490"
if [ -f "$OUT/kaynak_9x16_montaj.mp4" ]; then
  SEL="1"; for r in $REMOVED; do a=${r%:*}; b=${r#*:}; SEL="$SEL*not(between(n\,$a\,$((b-1))))"; done
  ffmpeg -hide_banner -loglevel error -y -i "$OUT/kaynak_9x16_montaj.mp4" -vf "select='$SEL',setpts=N/30/TB" -an \
    -c:v libx264 -preset slow -crf 15 -g 15 -movflags +faststart "$OUT/kaynak_9x16_kisa.mp4"
  # Ses: aynı aralıklar saniyeye çevrilip çıkarılır; birleşimler 10 ms yumuşatılır
  FC=""; IN=""; prev=0; k=0
  for r in $REMOVED end; do
    if [ "$r" = end ]; then st=$(echo "scale=6;$prev/30"|bc); FC="$FC[0]atrim=start=$st,asetpts=N/SR/TB,afade=t=in:d=0.01[s$k];"; IN="$IN[s$k]"; k=$((k+1)); break; fi
    a=${r%:*}; b=${r#*:}; st=$(echo "scale=6;$prev/30"|bc); en=$(echo "scale=6;$a/30"|bc); len=$(echo "scale=6;$en-$st-0.01"|bc)
    FC="$FC[0]atrim=$st:$en,asetpts=N/SR/TB,afade=t=in:d=0.01,afade=t=out:st=$len:d=0.01[s$k];"; IN="$IN[s$k]"; k=$((k+1)); prev=$b
  done
  ffmpeg -hide_banner -loglevel error -y -i "$OUT/kaynak_ses_uzun.wav" -filter_complex "${FC}${IN}concat=n=$k:v=0:a=1" -c:a pcm_s16le "$OUT/kaynak_ses_kisa.wav"
  echo "50 sn sürüm kaynakları hazır."
fi
