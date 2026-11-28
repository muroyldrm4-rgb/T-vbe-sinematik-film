# Tövbe – Dönmek İçin Geç Değil · Yapay Zekâ Prompt Rehberi

Görsel dil, referans videodaki gibi **3D animasyon (Pixar/Disney benzeri) stilize karakterler**: sinematik ışık ve dikey 9:16 kadraj.
Senaryo bu projeye ait: tövbe, umutsuzluktan rahmete dönüş.

**İş akışı:**
1. Her sahne için önce **görsel** üretilir (Midjourney / Flux / Ideogram / ChatGPT görsel).
2. Görsel, **image-to-video** ile hareketlendirilir (Kling / Runway / Veo / Hailuo).
3. Yazı, altyazı, seslendirme ve müzik **Remotion'da** eklenir. Yapay zekâya yazı yazdırmayın, harfler bozuk çıkar.

> Promptlar İngilizce yazıldı, çünkü bu araçlar İngilizcede daha tutarlı sonuç veriyor. Ekranda görünecek metinler Türkçe ve ayrı tutuldu.

---

## 1. Sabit stil bloğu (her görsel promptunun sonuna ekleyin)

```
3D animated film still, Pixar / Disney style stylized characters, soft subsurface skin,
expressive large eyes, cinematic lighting, shallow depth of field, volumetric light,
rich film color grade, highly detailed environment, vertical 9:16 composition,
no text, no letters, no watermark
```

Midjourney parametreleri: `--ar 9:16 --style raw --v 7`. Karakter tutarlılığı için ilk karakter görselini `--cref <url> --cw 100` ile verin.

**Negatif prompt** (destekleyen araçlarda):
```
text, letters, subtitles, watermark, logo, extra fingers, deformed hands, distorted face,
photorealistic, live action, blurry, low quality, oversaturated
```

## 2. Ana karakter kartı (önce bu üretilecek)

Karakteri bir kez üretip **referans** olarak saklayın; diğer tüm sahnelerde bu görseli kullanın.

```
Character turnaround sheet of a 22-year-old Turkish young man, short dark wavy hair,
light stubble, warm brown eyes, slightly tired expression, wearing a dark grey hoodie
and black sweatpants, front view, side view, back view, neutral grey background,
3D animated film character design, Pixar style, soft studio lighting --ar 16:9
```

Sahnelerdeki kıyafet: **koyu gri kapüşonlu sweatshirt**. Abdest ve namaz sahnelerinde: **beyaz, sade bir takke ve açık renk tişört/gömlek** (isteğe bağlı).

---

## 3. Sahneler (toplam ~52 sn)

Renk yolculuğu şöyle ilerliyor: **soğuk mavi (gece, pişmanlık) → loş, karışık ışık (sorgulama) → sıcak altın (umut, sabah)**.

### Sahne 1 · Açılış · 0:00–0:08 · `sahne01_yatak_odasi.mp4`

**Görsel:**
```
Night, dark small bedroom, a young man in a dark grey hoodie sitting on the edge of an
unmade bed with his back to the camera, head lowered, hands clasped, rain streaking
down a large window, cold blue moonlight casting long dramatic shadows, dust particles
in the light beam, melancholic and lonely mood, [STİL BLOĞU]
```
**Video (hareket):**
```
Slow dolly-in toward the young man's back, subtle handheld sway, rain drops sliding
down the window glass, his shoulders rise and fall with a heavy breath,
very slow and calm motion, cinematic
```
**Seslendirme:** *"Kaç defa söz verdin Rabbine?"* … *"'Bir daha yapmayacağım' dedin..."*

### Sahne 2 · Yine düştün · 0:08–0:14 · `sahne02_telefon.mp4`

**Görsel:**
```
Close-up of the same young man lying in bed in the dark, his face lit only by the cold
glow of a smartphone screen, eyes tired and empty, the phone screen facing away from
camera (screen not visible), clock on nightstand glowing 03:12, blue and teal tones,
[STİL BLOĞU]
```
**Video:**
```
He slowly lowers the phone onto his chest and closes his eyes in regret, the screen
light dims, a single slow push-in on his face, subtle breathing
```
**Seslendirme:** *"Sonra yine düştün... Ve her seferinde biraz daha uzaklaştığını sandın."*

### Sahne 3 · Ayna / yansıma · 0:14–0:20 · `sahne03_yansima.mp4`

**Görsel:**
```
The young man standing in front of a dark rainy window, his faint reflection visible in
the glass overlapping the night city lights, he looks at himself with sadness and doubt,
rain drops on the glass, cold blue light with a tiny warm city glow far away,
[STİL BLOĞU]
```
**Video:**
```
Slow rack focus from the rain drops on the glass to his reflected face, he slightly
turns his gaze down, gentle camera drift to the right
```
**Seslendirme:** *"'Benim gibi birini affeder mi?' diye sordun kendine."*

### Sahne 4 · Uzaktan ezan · 0:20–0:27 · `sahne04_ezan.mp4`

**Görsel:**
```
Over-the-shoulder shot of the young man looking out of the window, rain getting lighter,
in the distance a mosque with illuminated minarets glowing softly in the night city,
first hint of deep blue pre-dawn sky on the horizon, warm golden light from the
minarets contrasting the cold room, sense of hope, [STİL BLOĞU]
```
**Video:**
```
He slowly lifts his head as if hearing something far away, camera slowly pushes past
his shoulder toward the glowing minarets, rain fades, soft light bloom on the minarets
```
**Seslendirme:** *"Oysa O buyuruyor: 'Ey kendilerine karşı haddi aşan kullarım! Allah'ın rahmetinden ümidinizi kesmeyin.'"*
**Ekran yazısı:** *Zümer Suresi, 53*

### Sahne 5 · Abdest · 0:27–0:34 · `sahne05_abdest.mp4`

**Görsel:**
```
Close-up of the young man's hands under a running tap, performing ablution (wudu),
clear water splashing in slow motion, simple clean bathroom, warm soft light coming in
for the first time, droplets sparkling, peaceful mood, [STİL BLOĞU]
```
**Video:**
```
Slow motion water flowing over his hands, droplets catching warm light, then tilt up to
his face as he washes it, calm expression, eyes closed
```
**Seslendirme:** *"Tövbe kapısı, güneş batıdan doğana kadar açık."*

### Sahne 6 · Secde · 0:34–0:41 · `sahne06_secde.mp4`

**Görsel:**
```
The young man in prostration (sujood) on a simple prayer rug in his dim bedroom, seen
from the side at floor level, a soft beam of warm golden pre-dawn light falling through
the window onto him, dust particles glowing, a single tear on his cheek, deeply humble
and emotional atmosphere, [STİL BLOĞU]
```
**Video:**
```
Very slow lateral camera slide at floor level, the golden light beam slowly widens and
grows warmer over him, floating dust particles, no fast motion
```
**Seslendirme:** *"Sen O'na bir adım at... O sana koşarak gelir."*

### Sahne 7 · Sabah · 0:41–0:47 · `sahne07_sabah.mp4`

**Görsel:**
```
Sunrise, the young man opening the bedroom window, rain has stopped, fresh morning air,
golden sunlight flooding the room and his face, a calm, light and grateful smile,
wet rooftops shining, birds in the sky, warm gold and soft peach tones, [STİL BLOĞU]
```
**Video:**
```
He pushes the window open, curtains gently blow inward, sunlight sweeps across the room,
camera slowly pulls back revealing the bright room, peaceful and hopeful
```
**Ekran yazısı (büyük):** *Dönmek için geç değil.*

### Sahne 8 · Kapanış kartı · 0:47–0:52 · Remotion'da üretilir

Siyah zemin üzerinde yavaşça parlayan altın tozlar ve yıldızlar. Görsel üretmeye gerek yok, Remotion'da hazırlanır.
- Başlık: **TÖVBE**
- Alt başlık: *Dönmek İçin Geç Değil*
- Kendi logonuz veya kanal adınız

İsterseniz arka plan için bu görsel kullanılabilir:
```
Pure black background with sparse floating golden dust particles and tiny four-point
sparkles, elegant, minimal, cinematic, no text --ar 9:16
```

---

## 4. Ses promptları

**Seslendirme (ElevenLabs vb.):** Erkek, 30–40 yaş, derin, sakin ve şefkatli bir ton; fısıltıya yakın, acele etmeyen bir anlatım. Cümle aralarında 0,5–0,8 sn boşluk bırakın.

**Müzik (Suno / Udio):**
```
Emotional cinematic ambient, instrumental only, no vocals, starts with dark low drone
and soft rain, slowly evolves into warm strings and gentle ney flute, hopeful
resolution at the end, 52 seconds, 70 bpm
```
Çalgısız tercih ederseniz: *"vocal humming only, no instruments, soft nasheed style, no lyrics"*.

**Ambiyans:** yağmur ve oda tonu (Sahne 1–3), uzaktan ezan (Sahne 4, alçak seviyede), akan su (5), kuş sesleri ve sabah (7).

---

## 5. Tutarlılık ve kalite ipuçları

- Tüm sahnelerde **aynı karakter referansını** (`--cref`) ve aynı kıyafeti kullanın.
- Video araçlarında süreyi **5 sn** seçip gerekirse iki klip birleştirin. Uzun klipte yüz bozulabilir.
- Hareket istemlerinde *"slow"* ve *"subtle"* kelimelerini tutun. Hızlı hareket, 3D stilde titreme yapar.
- Telefon ekranını kameraya **göstermeyin**; ekranda ne olduğu izleyicinin hayal gücüne kalsın.
- Kur'an'ı, ayet hatlarını veya Arapça yazıları yapay zekâya çizdirmeyin. Ayet metnini Remotion'da gerçek fontla ekleyin.
- Çıktıları 1080x1920'ye ölçekleyip `public/media/video/` klasörüne yukarıdaki adlarla koyun.
