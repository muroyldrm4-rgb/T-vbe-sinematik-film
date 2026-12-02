# Tövbe – Dönmek İçin Geç Değil

Remotion + TypeScript ile hazırlanan dikey (9:16) sinematik video projesi.
**Etap 1:** yalnızca 8 saniyelik açılış sahnesi.

| Ayar | Değer |
|---|---|
| Çözünürlük | 1080 x 1920 (9:16) |
| FPS | 30 |
| Süre | 8 sn (240 kare) |
| Kompozisyonlar | `AcilisSahnesi` (eksik medya etiketi görünür), `AcilisSahnesi-Temiz` (etiketsiz) |

## Açılış sahnesi

- **Görüntü:** Gece, karanlık yatak odası. Yatağın kenarında sırtı kameraya dönük oturan genç. Pencerede yağmur, soğuk mavi ışık, dramatik gölgeler. Kamera yavaşça gence yaklaşır (katmanlı paralaks dolly-in + hafif el kamerası titreşimi), sığ alan derinliği, film greni, vinyet.
- **Seslendirme / altyazı:**
  - 0:00.9 – 0:03.9 → *Kaç defa söz verdin Rabbine?*
  - 0:04.4 – 0:07.7 → *"Bir daha yapmayacağım" dedin...*

## ⚠ Eksik medya dosyaları (henüz yok)

| Dosya (public/ altında) | Şu an yerine kullanılan |
|---|---|
| `media/video/sahne01_yatak_odasi.mp4` | Prosedürel SVG sahne (`src/components/ProceduralBedroom.tsx`) |
| `media/audio/vo_sahne01.wav` | Ses yok, yalnızca zamanlanmış altyazı |
| `media/audio/ambiyans_yagmur.wav` | `placeholders/yagmur_gecici.wav` (ffmpeg ile üretilmiş gürültü) |
| `media/audio/muzik_acilis.wav` | Yok |

Ayrıntılar: [`public/media/README.md`](public/media/README.md). Durumu görmek için: `npm run check-media`.

## Kurulum ve kullanım

```bash
npm install
npm run check-media      # eksik dosyaları listeler, manifest'i günceller
npm run studio           # tarayıcıda canlı önizleme (http://localhost:3000)
npm run render:acilis    # out/acilis_sahnesi_onizleme.mp4 üretir
npm run typecheck        # TypeScript kontrolü
npm run placeholders     # geçici yağmur sesini yeniden üretir (ffmpeg gerekir)
```

Etiketsiz sürüm: `npx remotion render AcilisSahnesi-Temiz out/acilis_temiz.mp4`

İnternetsiz ortamda Remotion Chrome indiremezse:
`REMOTION_BROWSER_EXECUTABLE=/yol/chrome-headless-shell npm run render:acilis`

## Hazır önizleme

`onizleme/acilis_sahnesi_onizleme.mp4` — geçici görüntü ve geçici yağmur sesiyle üretilmiş 8 sn'lik MP4 (H.264 + AAC, 1080x1920, 30 fps).

## Yapı

```
src/
  index.ts / Root.tsx              # Kompozisyon kaydı
  config/video.ts                  # 1080x1920, 30 fps, süreler
  config/media-manifest.json       # Medya yer tutucuları (yol, açıklama, ready)
  scenes/AcilisSahnesi.tsx         # Sahne 1: gerçek medya varsa onu, yoksa geçiciyi kullanır
  components/ProceduralBedroom.tsx # Geçici görüntü: oda, genç, yatak, toz
  components/RainWindow.tsx        # Yağmurlu pencere
  components/camera.ts             # Dolly-in kamera hareketi
  components/CinematicGrade.tsx    # Renk, vinyet, gren, açılış karartması
  components/Subtitle.tsx          # Altyazı
  components/PlaceholderBadge.tsx  # Kadrajdaki "eksik medya" etiketi
scripts/check-media.mjs, make-placeholders.mjs
```

---

# Reels: RICÂLÜ’L-FECR — Sabah Namazı Daveti

Yüklenen orijinal videodan (yeni görüntü/hikâye yok) hazırlanan 9:16 Reels. Gece meydanı sahnesinin (28,3–38,1 sn) yerine yerel yürüyüş videoları (`public/media/ek/`, şafak tonu renk ayarıyla) kullanılır. Kompozisyon: `SabahNamaziReels` (1080×1920, 30 fps, 50 sn). Montaj ≈ 37,6 sn (yazısız anlardan vuruş-hizalı 4 kesim, bkz. `REMOVED`), son ≈ 12,4 sn duyuru (çorba ikramı notu şeridiyle); arka planı Şehitler Camii fotoğrafı (`public/media/foto/`).

**Hazır çıktı:** `onizleme/ricalul_fecr_reels.mp4` (kapak resmi gömülü) · **Kapak:** `onizleme/ricalul_fecr_kapak.jpg` (son bölüm, 1080×1920)

Altta baştan sona kurum logoları (`public/media/logo/`: Davet ve Kardeşlik Vakfı Adana, Kalem Vakfı) zeminsiz olarak durur.

| Adım | Araç | Ne yapar |
|---|---|---|
| Analiz | FFmpeg | Sahne kesmeleri (scene-detect), ses ritmi (~99 BPM, vuruş ≈ 18 kare), ses seviyesi |
| Hazırlık | `scripts/reels-hazirla.sh` (FFmpeg) | Gömülü Arapça başlık bandını kırpar, 1080×1920 lanczos ölçekler, renk/netlik, sesi -14 LUFS'a normalize eder, duyuru için sesi 8 vuruş (vuruş-hizalı) uzatır, whoosh/vuruş efektlerini sentezler |
| Montaj | Remotion (`src/reels/`) | Kesmelerde zoom-through + sıcak flaş geçişler, Ken Burns, vuruşa oturan kelime kelime yazılar, son ≈ 12,4 sn duyuru (cami fotoğrafı üzerinde) |
| Son | `scripts/reels-son.sh` (FFmpeg) | Remotion PNG kare + CRF 12 ara çıktı → H.264 High CRF 16 (≈10 Mbps), AAC 256k, faststart; kapak `attached_pic` olarak gömülür |

```bash
npm install
npm run reels:hazirla -- /yol/kaynak.mp4
REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell npm run render:reels
npx remotion still SabahNamaziReels out/kapak.png --frame=1499   # kapak
```

Yazı zamanlamaları ve kesmeler: `src/reels/timeline.ts`. Font: Montserrat (OFL, Uni Sans tarzı geometrik sans; `public/fonts/`). Duyuru ekranının alt bölümü (y ≈ 1460–1920) amblem için boş bırakılmıştır.
