# Tövbe – 3D Örnek Film (36 sn)

Three.js ile kodla kurulmuş 3D sahne. Headless Chromium'da kare kare render edilip ffmpeg ile MP4'e çevrilir.
Çıktı 1080x1920 (9:16), 30 fps, H.264 + AAC.

## Senaryo

| Süre | Sahne | Altyazı |
|---|---|---|
| 0–9 sn | Gece, yağmur. Titreyen sokak lambasının altında başı önünde duran kapüşonlu genç. Kamera yavaşça yaklaşır. | *Kaç defa söz verdin Rabbine?* / *"Bir daha yapmayacağım" dedin...* |
| 9–18 sn | Islak, boş caddede ağır adımlarla yürüyor. Kamera arkadan takip eder. Uzaktaki caminin ışıkları yanar. | *Ve yine düştün.* / *Ama O'nun kapısı hiç kapanmadı.* |
| 18–27 sn | Omuz üstü çekim: yolun sonunda cami. Genç durur, başını kaldırır. Yağmur diner, ufuk ağarır. | *Bir adım at...* / *"Allah'ın rahmetinden ümidinizi kesmeyin."* (Zümer, 53) |
| 27–36 sn | Şafak. Güneş caminin arkasından doğar. Genç ellerini duaya açar, kamera yükselir. | **TÖVBE** – *Dönmek için geç değil.* |

**Ses:** yağmur (sahne 3'te diner), uzak gök gürültüsü, La minör ambiyans, ardından La majör'e geçiş, başlıkta yumuşak çan. Tamamı ffmpeg ile üretilir (`audio.mjs`).

## Kullanım

```bash
cd film3d
npm install
node render.mjs                        # out/tovbe_3d.mp4
node render.mjs --stills 3,12,24,33    # kontrol kareleri: out/kare_<sn>.jpg
```

Playwright ve Chromium kurulu olmalıdır. GPU yoksa SwiftShader kullanılır, kare başına yaklaşık 1 sn sürer.

## Dosyalar

- `scene.js`: sahne (gökyüzü, ıslak yol yansıması, binalar, lambalar, cami, karakter, yağmur), kamera, yazılar, gren/vinyet
- `render.mjs`: kare kare render ve ffmpeg'e aktarım
- `audio.mjs`: ses kuşağı
- `../onizleme/tovbe_3d_ornek.mp4`: hazır çıktı
