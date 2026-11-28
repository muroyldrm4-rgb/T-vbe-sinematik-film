# Pollo AI · Baştan Sona Promptlar

**Video:** Kalpler Ancak Allah'ı Anmakla Huzur Bulur (39 sn, 9:16)

Her prompt **kopyala-yapıştır** için hazır; stil bilgisi her birinin içine yazıldı.
**Video bütçesi: 6 klip × 5 sn = 30 sn** (Pollo sınırı). Son 5 sn iki görselden kurguda yapılır.
Sırayla ilerleyin ve her adımın sonucunu kontrol için bana gönderin.

**Genel ayarlar (her üretimde):**

| Ayar | Değer |
|---|---|
| En-boy oranı | **9:16** (yalnızca karakter kartı 16:9) |
| Görsel modeli | Pollo'daki en iyi görsel modeli: GPT-4o Image / Flux / Seedream (hangisi varsa) |
| Video modeli | **Kling** (2.x) veya **Veo**. İlk ve son kare özelliği olan bir model seçin |
| Video süresi | **5 sn** |
| Negatif prompt | Alan varsa aşağıdakini yapıştırın |

**Negatif prompt:**
```
text, letters, words, readable signs, watermark, logo, subtitles, extra limbs, extra fingers, deformed hands, distorted face, photorealistic, live action, cars, modern skyscrapers, crowd, blurry, low quality
```

---

## ADIM 1 · Karakter kartı

- **Araç:** Text to Image · **Oran:** 16:9 · **Sayı:** 4 görsel
- 4 seçeneği bana gönderin, birlikte birini seçelim.

```
Character turnaround sheet of a 16-year-old Turkish boy, short wavy dark brown hair, big expressive brown eyes, soft friendly face, slim build, wearing a dark green hoodie, beige cargo trousers, white sneakers and a small dark backpack. Front view, side view, back view and a walking pose, full body, neutral light grey background. 3D animated film character design, Pixar / Disney style, soft subsurface skin, soft studio lighting, clean and highly detailed, no text.
```

> Seçilen görsel bundan sonra **karakter referansı** olacak. Pollo'da "Reference / Character / Subject" alanı varsa her üretimde bu görseli oraya yükleyin.

---

## ADIM 2 · Ana sokak görseli (A)

- **Araç:** Text to Image, varsa karakter referansıyla · **Oran:** 9:16 · **Sayı:** 4 görsel
- **Kontrol:** İki yanda yedişer fener, simetrik perspektif, sokağın sonunda minare, üstte boş gökyüzü.

```
Night. A narrow old Istanbul-style cobblestone street gently sloping uphill, old two-storey houses with wooden bay windows (cumba) on both sides. Seven pairs of traditional black wrought-iron street lanterns stand along both sides of the street, all glowing warm golden, pools of warm light on the wet cobblestones. At the far end of the street a small mosque dome and one slender minaret against a deep blue starry sky. A 16-year-old boy with short wavy dark hair, dark green hoodie, beige trousers, white sneakers and a small dark backpack walks away from the camera in the middle of the street, seen from behind, lower third of the frame. Symmetrical one-point perspective, empty sky in the upper part of the image. Calm and peaceful mood. 3D animated film still, Pixar / Disney style, cinematic lighting, volumetric light, light haze, rich film color grade, highly detailed, vertical 9:16, no text.
```

---

## ADIM 3 · Düzenlemeler (görseller kredi harcamaz, video saniyesi yemez)

- **Araç:** Image to Image / AI Image Editor. Kaynak her zaman **belirtilen onaylı görsel**.
- Her adımda yalnızca söylenen değişsin; sokak, kamera açısı ve genç aynı kalsın. Pollo'da "benzerlik / strength" ayarı varsa yüksek tutun (kaynağa sadık kalsın).
- Toplam **7 görsel** daha üreteceksiniz: A2, A5, B, C, D, E, F.

**A2 · 2 çift sönük** (kaynak: A)
```
Keep the image exactly the same. Only turn off the two pairs of street lanterns closest to the camera: their glass is dark, no flame, no glow, no light pool under them. The other lanterns keep glowing. Everything else stays unchanged.
```

**A5 · 5 çift sönük** (kaynak: A2)
```
Keep the image exactly the same. Additionally turn off the third, fourth and fifth pairs of street lanterns from the camera. Only the two farthest pairs are still glowing. The street is dark and cold, lit by faint blue moonlight. Everything else unchanged.
```

**B · KARANLIK YOL** (kaynak: A5)
```
Same street, same camera angle, same boy. All lanterns are now off. Cold pale blue moonlight, thick low fog filling the street, the far end of the street disappears into complete darkness, the minaret is barely visible. Wet cobblestones with faint cold reflections. The boy walks alone with his shoulders dropped and head down, small and lonely in the frame. Heavy, empty, oppressive mood. 3D animated Pixar style, vertical 9:16, no text.
```

**C · Neon ışıklar** (kaynak: B)
```
Same dark foggy street, same camera angle, same boy, lanterns still off. On the house walls there are cold flickering neon signs and glowing shop windows in cyan and magenta, with no readable text. Harsh artificial light on the wet cobblestones. The boy turns his head slightly toward them with a tired, empty look. Cold and hollow mood. 3D animated Pixar style, vertical 9:16, no text.
```

**D · Şafak** (kaynak: B)
```
Same street, same camera angle, same boy. No neon lights. First light of dawn: the sky above the minaret turns soft blue and pale gold, the fog is thinning, lanterns still off. The boy has stopped in the middle of the street and is slowly lifting his head toward the sky. Quiet, hopeful mood. 3D animated Pixar style, vertical 9:16, no text.
```

**E · FERAHLIK** (kaynak: D)
```
Same street, same camera angle, same boy, at sunrise. All street lanterns glow warm golden again. Bright golden sunlight pours down the street from behind the minaret, the fog has completely cleared, fresh clean air, a wide bright sky, a few birds flying up. Warm sunlight on the house walls and wooden bay windows, glowing golden dust floating in the air. The boy stands in the middle of the street with his face turned up to the light, eyes gently closed, taking a deep breath with a soft relieved smile. Open, spacious, peaceful and uplifting mood. 3D animated Pixar style, vertical 9:16, no text.
```

**F · Son kare** (kaynak: E)
```
Same sunlit street seen from a higher camera angle, looking down the street toward the sunrise. The boy is small in the middle of the bright street, all lanterns glowing, the street opens toward the golden sun and the minaret, wide open sky. Serene, hopeful ending. 3D animated Pixar style, vertical 9:16, no text.
```

> **E ve F görsellerini de bana gönderin.** Videonun son 5 saniyesini ("Dur ve kendine sor…" ve soru) bu iki görselden, video kredisi harcamadan kurguda kamera hareketiyle yapacağım.

---

## ADIM 4 · Klipler (Image to Video · İlk ve son kare · 5 sn · 9:16)

**Toplam 6 klip × 5 sn = 30 sn.** Kurguda bunları seslendirmenin 36,4 saniyesine yayacağım (bazı klipler hafifçe ağır çekime alınacak).

**Önce yalnızca KLİP 1'i üretip gönderin.** Yürüyüş doğal çıkarsa devam ederiz.

| Klip | İlk → son kare | Seslendirmedeki yeri | Kurguda |
|---|---|---|---|
| K1 | A → A | 0–4,35 sn | normal hız |
| K2 | A → A2 | 4,35–9,6 sn | %95 |
| K3 | A2 → A5 | 9,6–15,0 sn | %93 |
| K4 | A5 → B | 15,0–19,6 sn | normal hız |
| K5 | C → D | 19,6–26,1 sn | %77 (ağır çekim) |
| K6 | D → E | 26,1–31,1 sn | normal hız |
| E + F görselleri | — | 31,1–36,4 sn | kurguda kamera hareketi |

Dosyaları bana bu adlarla gönderin; projeye bu adlarla yerleşecekler.

### KLİP 1 · `zikir_k1_giris.mp4`
**İlk kare:** A · **Son kare:** A (veya boş bırakın)
```
The boy walks slowly and naturally away from the camera up the cobblestone street, steady relaxed steps, arms swinging gently, backpack bouncing slightly. The camera follows smoothly behind him at the same pace. All lanterns glowing, flames flicker softly, light haze in the air. Calm, peaceful. Pixar style 3D animation, smooth motion.
```

### KLİP 2 · `zikir_k2_sabah_kuran.mp4` · 2 fener çifti söner
**İlk kare:** A · **Son kare:** A2
```
The boy keeps walking slowly away from the camera up the street, natural steady steps, the camera follows behind him. Early in the shot the pair of street lanterns closest to the camera flickers and goes out with a thin wisp of smoke. Around the middle of the shot the second pair flickers and goes out too. The street becomes darker step by step. Pixar style 3D animation, smooth motion.
```

### KLİP 3 · `zikir_k3_nafile_dua_gece.mp4` · 3 fener çifti söner
**İlk kare:** A2 · **Son kare:** A5
```
The boy keeps walking slowly away from the camera, his steps getting slower and his shoulders starting to drop, the camera follows behind him. Three more pairs of street lanterns go out one after another, evenly spaced, each one flickering and leaving a thin wisp of smoke. Warm light fades and cold blue moonlight takes over. Only the two farthest pairs are still glowing at the end. Pixar style 3D animation, smooth motion.
```

### KLİP 4 · `zikir_k4_karanlik.mp4` · KARANLIK YOL
**İlk kare:** A5 · **Son kare:** B
```
The boy keeps walking very slowly with his head down and shoulders dropped. Ahead of him the last two pairs of street lanterns go out one by one, darkness and thick fog swallow the street, the end of the street disappears into black. Cold pale blue moonlight on the wet cobblestones. The camera follows slowly from behind and drifts lower. Heavy, lonely, oppressive atmosphere. Pixar style 3D animation, slow smooth motion.
```

### KLİP 5 · `zikir_k5_neon_safak.mp4` · Neon → duruş → şafak
**İlk kare:** C · **Son kare:** D
```
The boy walks slowly through the dark foggy street while cold neon signs flicker on the walls in cyan and magenta, he glances at them with a tired, empty look. Then the neon lights flicker and fade away one by one. He slows down, stops in the middle of the street and slowly lifts his head toward the sky. The first pale light of dawn appears above the minaret and the fog begins to thin. Slow, quiet, hopeful turn. Pixar style 3D animation, slow smooth motion.
```

### KLİP 6 · `zikir_k6_ferahlik.mp4` · FERAHLIK
**İlk kare:** D · **Son kare:** E
```
The street lanterns relight one after another from near to far, warm golden light flows down the street. The sun rises behind the minaret and bright sunlight pours over the boy, the fog clears completely, birds take off into the wide bright sky. The boy closes his eyes and takes a deep breath, his chest rising, a soft relieved smile on his face. The camera slowly pulls back and rises, the narrow street opens up into a wide bright view. Uplifting, spacious, peaceful. Pixar style 3D animation, slow smooth motion.
```

---

## ADIM 5 · Müzik (isteğe bağlı)

Pollo'da müzik üretimi yoksa Suno veya Udio'da üretin. Dosya adı: `zikir_muzik.wav` (veya .mp3).

```
Emotional cinematic ambient, instrumental only, soft ney flute and warm pad. Starts warm and calm, becomes sparse, cold and dark in the middle with only a low drone, then opens up with warm strings and a bright hopeful swell at the end. No vocals, 40 seconds, 65 bpm.
```

---

## Sık karşılaşılan sorunlar

| Sorun | Çözüm |
|---|---|
| Fener sönmüyor ya da yanlış fener sönüyor | İlk ve son kareyi doğru verdiğinizden emin olun; prompta *"only the nearest pair"* ekleyin |
| Ayak kayıyor, yürüyüş tuhaf | Prompta *"slow, natural, grounded steps, feet touching the ground"* ekleyin |
| Karakter değişiyor | Karakter referansını her klipte yükleyin; yüz görünmeyen (arkadan) sahneleri tercih edin |
| Görüntüde yazı çıkıyor | Negatif prompta *"text, letters, signs"* ekli olsun; neon tabelalarda *"no readable text"* yazsın |
| Kamera çok hızlı | *"slow smooth camera"* ekleyin; hareket yoğunluğu (motion) ayarı varsa düşük tutun |
