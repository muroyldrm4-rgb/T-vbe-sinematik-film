# Kalpler Ancak Allah'ı Anmakla Huzur Bulur · Prompt Rehberi

- **Seslendirme:** `public/media/audio/zikir_vo.mp3` (36,4 sn, hazır)
- **Metin:** Seslendirme ve metin kesindir, değiştirilmez. Ekrandaki yazılar birebir bu metinden alınır.
- **Görsel dil:** Referans videodaki gibi 3D animasyon (Pixar/Disney benzeri) stilize karakterler, dikey 9:16 kadraj.
- **Toplam süre:** ~39 sn (36,4 sn seslendirme ve 2,5 sn kapanış kartı)

**İş akışı:**
1. Sahne görseli üretilir (Midjourney / Flux / ChatGPT görsel).
2. Görsel image-to-video ile hareketlendirilir (Kling / Runway / Veo / Hailuo, 5 sn).
3. Klip, aşağıdaki süreye kesilir.
4. Yazılar, ayet ve ses Remotion'da eklenir.

> Yapay zekâya yazı, ayet veya Arapça hat çizdirmeyin. Tüm metinler kurguda gerçek fontla eklenecek.

---

## Görsel fikir: "Sönen kandiller"

Karakterin odasında, kalbinin simgesi olan **küçük, sıcak ışıklı bir kandil (yağ lambası)** var.
- Her ibadet hayatından çıktıkça **kandilin ışığı biraz daha azalır** ve renkler soğur.
- Ayet geldiğinde kandil yeniden parlar, oda altın ışıkla dolar.

Bu motif, referans videodaki harita ve çizgi animasyonu gibi videoya **görsel bir omurga** verir.

**Renk yolculuğu:** sıcak altın → gri-mavi, solgun → soğuk neon (telefon, AVM) → yeniden altın.

---

## 1. Sabit stil bloğu (her görsel promptunun sonuna)

```
3D animated film still, Pixar / Disney style stylized characters, soft subsurface skin,
expressive eyes, cinematic lighting, shallow depth of field, volumetric light,
rich film color grade, highly detailed environment, vertical 9:16 composition,
no text, no letters, no watermark
```
Midjourney parametreleri: `--ar 9:16 --style raw --v 7`. Tüm sahnelerde karakter referansını `--cref <url> --cw 100` ile verin.

**Negatif prompt:**
```
text, letters, arabic calligraphy, watermark, logo, extra fingers, deformed hands,
distorted face, photorealistic, live action, blurry, low quality
```

## 2. Karakter kartı (önce bu üretilecek)

```
Character turnaround sheet of a 30-year-old Turkish man, short neat dark hair, short
trimmed beard, kind brown eyes, wearing a beige knit sweater and dark trousers,
front view, side view, back view, neutral grey background, 3D animated film character
design, Pixar style, soft studio lighting --ar 16:9
```

**Kandil (sabit obje):**
```
A small traditional brass oil lamp (kandil) with a warm glowing flame, ornate Ottoman
details, on a wooden shelf, 3D animated film prop, Pixar style --ar 1:1
```

---

## 3. Sahneler (zamanlamalar seslendirmeden ölçüldü)

### S1 · 0:00–4:20 · `zikir01_giris.mp4`
**VO:** "Bir insanın manevi dünyası, bir anda karanlığa gömülmez…"

**Görsel:**
```
Wide shot of a cozy, warmly lit living room at golden hour, the man sitting peacefully
by the window, a small brass oil lamp glowing brightly on the shelf beside him, prayer
beads and a Quran with a velvet cover on the shelf, warm golden atmosphere, [STİL]
```
**Hareket:**
```
Very slow dolly-in, the flame of the oil lamp gently flickering, sunlight slowly
fading outside the window, calm and quiet
```

### S2 · 4:20–6:60 · `zikir02_sabah_zikri.mp4`
**VO:** "Önce sabah zikirleri terk edilir."

**Görsel:**
```
Early morning, the man rushing out of the apartment door holding his phone and car keys,
in the foreground a wooden prayer bead (tasbih) left behind on the table in soft
morning light, slightly out of focus man in background, [STİL]
```
**Hareket:**
```
Focus pulls from the man leaving to the forgotten prayer beads on the table, the door
closes, the lamp on the shelf dims slightly
```

### S3 · 6:60–9:45 · `zikir03_kuran.mp4`
**VO:** "Sonra Kur’an ile arasına mesafe girer."

**Görsel:**
```
A closed Quran with a velvet cover on a high shelf, a thin layer of dust on it, the man
walking past it in the background looking at his phone without noticing, cooler
greyish light, [STİL]
```
**Hareket:**
```
Dust particles slowly floating in a faint light beam over the closed book, the man
walks past out of frame, slow push-in on the book, the lamp dims further
```

### S4 · 9:45–11:20 · `zikir04_nafile.mp4`
**VO:** "Nafile namazlar azalır."

**Görsel:**
```
A prayer rug neatly folded and pushed into the corner of a room, half covered by a
jacket and a laptop bag, muted desaturated colors, [STİL]
```
**Hareket:**
```
Slow lateral slide across the corner, the light from the window fades to grey
```

### S5 · 11:20–12:65 · `zikir05_dua.mp4`
**VO:** "Dualar kısalır."

**Görsel:**
```
Close-up of the man's hands raised briefly in supplication at a table after a meal,
his phone buzzing next to him, he looks distracted, [STİL]
```
**Hareket:**
```
He quickly wipes his hands over his face and immediately reaches for the buzzing phone,
quick and hurried gesture
```

### S6 · 12:65–14:90 · `zikir06_gece.mp4`
**VO:** "Gece secdeleri unutulur."

**Görsel:**
```
Night, dark bedroom, the man asleep with a phone glowing on the nightstand, an empty
prayer rug lying in the moonlight by the window, cold blue tones, [STİL]
```
**Hareket:**
```
An alarm lights up the phone screen, his hand silences it without waking, camera slowly
moves toward the empty prayer rug in the moonlight
```

### S7 · 14:90–19:35 · `zikir07_kandil_soner.mp4`
**VO:** "Kalbi besleyen her şey, birer birer hayatından çıkar."

**Görsel:**
```
Close-up of the small brass oil lamp on the shelf, its flame weak and nearly out,
beside it the dusty Quran and the prayer beads, the room behind in cold dim grey-blue
light, melancholic, [STİL]
```
**Hareket:**
```
The flame flickers weaker and weaker and finally goes out, a thin wisp of smoke rises,
the room goes darker, very slow and quiet
```

### S8 · 19:35–23:85 · `zikir08_huzur_arayisi.mp4`
**VO:** "Ve insan, bütün bunlara rağmen huzuru başka yerlerde arar."

Kısa bir montaj olarak düşünün: 2 ayrı klip, her biri ~2,2 sn.

**Görsel A:**
```
The man alone in a bright crowded shopping mall at night, surrounded by neon shop
lights and people, holding shopping bags, his face empty and tired, [STİL]
```
**Görsel B:**
```
The man lying on a sofa in a dark room, face lit by the cold glow of his phone,
endlessly scrolling, headphones on, lonely expression, [STİL]
```
**Hareket:** `Slow push-in on his empty face, everything around him busy and blurred`

### S9 · 23:85–25:90 · `zikir09_oysa.mp4`
**VO:** "Oysa Rabbimiz buyuruyor:"

**Görsel:**
```
The man stops in the middle of a quiet street at dawn, looking up, in the distance a
mosque silhouette with minarets against a pale blue and gold sky, first rays of light,
[STİL]
```
**Hareket:**
```
He slowly takes off his headphones and looks up, camera slowly cranes up revealing the
dawn sky behind the minarets
```

### S10 · 25:90–30:70 · `zikir10_ayet.mp4`
**VO:** “Bilesiniz ki kalpler ancak Allah’ı anmakla huzur bulur.”

**Görsel:**
```
Back in his room at sunrise, the man sitting on the prayer rug holding the prayer beads,
eyes closed, peaceful soft smile, the brass oil lamp on the shelf glowing brightly
again, warm golden sunlight flooding the room, floating golden dust particles,
serene and spiritual atmosphere, [STİL]
```
**Hareket:**
```
The oil lamp flame reignites and grows bright, warm golden light spreads across the room
and over the man, slow gentle push-in, prayer beads moving slowly through his fingers
```
**Ekran yazısı:** Ayet metni büyük ve altın renkte, altında *Ra'd Suresi, 28*. İsterseniz Arapça aslı (أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ) Remotion'da hat fontuyla eklenir.

### S11 · 30:70–33:00 · `zikir11_dur.mp4`
**VO:** "Dur ve kendine sor…"

**Görsel:**
```
Extreme close-up of the man's eyes, reflection of the warm lamp flame in his pupils,
thoughtful and emotional expression, dark soft background, [STİL]
```
**Hareket:** `Nearly still shot, slow blink, flame reflection flickering in his eyes`

### S12 · 33:00–36:40 · `zikir12_soru.mp4`
**VO:** "Rabbine yakınlaşmak için bugün ne yaptın?"

**Görsel:**
```
Top-down view of a wooden table with a Quran with velvet cover, prayer beads and the
glowing brass oil lamp, warm golden light, empty space in the upper half for text,
calm and inviting, [STİL]
```
**Hareket:** `Slow rotating top-down camera, gentle flame flicker, dust glowing in light`

**Ekran yazısı:** *Rabbine yakınlaşmak için bugün ne yaptın?*

### S13 · 36:40–39:00 · Kapanış kartı (Remotion)
Siyah zemin, altın tozlar ve küçük bir kandil ikonu. Yalnızca kanal adı veya logo eklenir; seslendirme metni dışında yeni bir yazı eklenmez.

---

## 4. Müzik ve ses

**Müzik (Suno / Udio, seslendirmenin altında alçak seviyede):**
```
Emotional cinematic ambient, instrumental, soft ney flute and warm pad, starts warm,
becomes sparse and cold in the middle, rises gently with warm strings at the end,
no vocals, 39 seconds, 65 bpm
```
Çalgısız tercih ederseniz: *"soft vocal humming only, no instruments, no lyrics"*.

**Efektler:**

| Sahne | Ses |
|---|---|
| S2 | Kapı kapanması |
| S5 | Telefon titreşimi |
| S6 | Alarm |
| S7 | Alev sönmesi "fff" |
| S8 | AVM uğultusu |
| S10 | Kandilin yanması ve sıcak bir "swell" |

## 5. Kurgu ve tutarlılık ipuçları

- Sahne geçişlerini seslendirmedeki duraklamalara oturtun. S2–S6 arası hızlı kesmeler (1,5–2,5 sn) bilinçli bir tercih; düşüşün hızını hissettirir.
- Kandil **her sahnede aynı obje** olmalı. Görsel referansını tutun, gerekirse kompozitle ekleyin.
- Hareket promptlarında *"slow"* ve *"subtle"* kalsın; 3D stilde hızlı hareket titreme yapar.
- Çıktıları 1080x1920'ye ölçekleyip `public/media/video/` klasörüne koyun.
