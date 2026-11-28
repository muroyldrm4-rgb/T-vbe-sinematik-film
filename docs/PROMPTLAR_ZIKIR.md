# Kalpler Ancak Allah'ı Anmakla Huzur Bulur · Prompt Rehberi

- **Seslendirme:** `public/media/audio/zikir_vo.mp3` (36,4 sn, hazır)
- **Metin:** Seslendirme ve metin kesindir, değiştirilmez. Ekrandaki yazılar birebir bu metinden alınır.
- **Görsel dil:** Referans videodaki gibi 3D animasyon (Pixar/Disney benzeri), dikey 9:16 kadraj.
- **Toplam süre:** ~39,4 sn (36,4 sn seslendirme ve 3 sn kapanış kartı)
- **Remotion:** `Zikir` (etiketli önizleme) ve `Zikir-Temiz` kompozisyonları. Klipler gelene kadar prosedürel yol sahnesi görünür.

## Konsept: "Sönen fenerler"

Bir kişi, iki yanında fenerler dizili bir yolda sırtı kameraya dönük yürüyor. **Her bölümde bir fener çifti söner.**

1. Sabah zikirleri, Kur'an, nafile namazlar, dualar ve gece secdeleri bölümlerinin her birinde, en yakındaki fener çifti söner.
2. "Birer birer hayatından çıkar" denirken kalan fenerler de söner ve yol karanlıkta kalır.
3. "Huzuru başka yerlerde arar" bölümünde yolun dışında soğuk, titrek, neon ışıklar belirir.
4. "Oysa Rabbimiz buyuruyor" denince kişi durur ve ufuk ağarmaya başlar.
5. Ayette fenerler yakından uzağa doğru **sırayla yeniden yanar**, gökyüzü altın rengine döner.
6. Son soruda kişi aydınlık yolda durur, kamera hafifçe yükselir.

**Yolda 7 fener çifti var** (0 = kişiye en yakın). Zamanlamalar `src/config/zikir.ts` → `FENER_CIFTLERI` içinde:

| Çift | Söner | Bölüm | Yeniden yanar |
|---|---|---|---|
| 1 | 5,0 sn | Sabah zikirleri | 26,4 sn |
| 2 | 7,6 sn | Kur'an | 26,9 sn |
| 3 | 10,2 sn | Nafile namazlar | 27,4 sn |
| 4 | 11,9 sn | Dualar | 27,9 sn |
| 5 | 13,6 sn | Gece secdeleri | 28,4 sn |
| 6 | 16,3 sn | Birer birer… | 28,9 sn |
| 7 | 17,9 sn | …hayatından çıkar | 29,4 sn |

---

## Önerilen üretim yöntemi: tek ana görsel + düzenleme

Tutarlılık için her sahneyi sıfırdan üretmeyin; yol, fenerler ve kişi her sahnede aynı kalmalı.

1. **Ana görseli** üretin: bütün fenerler yanıyor (aşağıdaki A promptu).
2. Bu görseli bir düzenleme aracında (Midjourney Editor / Vary Region, Photoshop Generative Fill, ChatGPT görsel düzenleme, Flux Kontext) adım adım değiştirin. Her adımda **bir fener çifti daha sönük** olsun. Sonuçta 8 kare elde edersiniz: 7 yanık → 0 yanık.
3. Kling veya Runway'de **ilk kare / son kare (start & end frame)** özelliğini kullanın. Ardışık iki görseli verince fenerin sönüşünü animasyonla üretir.
4. Ayet sahnesi için aynı işlemi tersine yapın: karanlık görselden aydınlık görsele.

### Sabit stil bloğu

```
3D animated film still, Pixar / Disney style, stylized, cinematic lighting,
volumetric light, atmospheric haze, rich film color grade, highly detailed,
vertical 9:16 composition, no text, no letters, no watermark
```
Midjourney parametreleri: `--ar 9:16 --style raw --v 7`

**Negatif prompt:**
```
text, letters, watermark, logo, face visible, extra limbs, deformed, photorealistic,
live action, blurry, modern street lamps, cars
```

### A · Ana görsel (bütün fenerler yanıyor)

```
A lone man seen from behind walking slowly on a long straight stone path at night,
the path stretches to the horizon, on both sides of the path a row of seven pairs of
traditional Ottoman style lanterns on dark iron posts, all lanterns glowing warm golden,
pools of warm light on the stones, dark hills on the horizon, deep blue starry night sky,
the man wears a simple beige coat and dark trousers, calm and peaceful mood, symmetrical
one-point perspective, [STİL]
```

### B · Karanlık yol (bütün fenerler sönük)

```
Same scene, all lanterns extinguished, cold dark path, the man walking alone in darkness,
only faint blue moonlight, thin smoke rising from the nearest lanterns, lonely and heavy
mood, [STİL]
```

### C · Sahte ışıklar

```
Same dark path with extinguished lanterns, in the fields far off to both sides of the
path cold flickering neon lights in cyan and magenta, like distant distractions, the man
walking and glancing toward them, cold and empty mood, [STİL]
```

### D · Şafak ve yeniden yanan fenerler

```
Same path at dawn, the man has stopped and is looking up at the horizon, the sky turning
soft gold and peach behind the hills, the lanterns relighting one after another from the
nearest to the farthest, warm golden light returning to the path, floating golden dust
particles, hopeful and serene mood, [STİL]
```

### E · Son kare (kamera yükselir)

```
Same scene, slightly higher camera angle, the man standing still in the middle of the
fully lit path, all lanterns glowing, the path shining all the way to the golden sunrise
horizon, peaceful and inviting, [STİL]
```

---

## Sahneler ve hareket promptları

Her sahnede ilk ve son kareyi, yukarıdaki ana görselin ilgili düzenlenmiş halinden verin.

| Sahne | Süre | Dosya | Başlangıç → Bitiş karesi | Hareket promptu |
|---|---|---|---|---|
| S01 | 0–4,35 | `zikir01_giris.mp4` | A → A | `slow dolly forward behind the walking man, lantern flames gently flickering` |
| S02 | 4,35–6,75 | `zikir02_sabah_zikri.mp4` | 7 yanık → 6 yanık | `the man keeps walking, the nearest pair of lanterns flickers and goes out, thin smoke` |
| S03 | 6,75–9,6 | `zikir03_kuran.mp4` | 6 → 5 | aynı (sönen çift: 2.) |
| S04 | 9,6–11,4 | `zikir04_nafile.mp4` | 5 → 4 | aynı (3. çift) |
| S05 | 11,4–12,85 | `zikir05_dua.mp4` | 4 → 3 | aynı (4. çift) |
| S06 | 12,85–15,0 | `zikir06_gece.mp4` | 3 → 2 | aynı (5. çift) |
| S07 | 15,0–19,6 | `zikir07_karanlik.mp4` | 2 → B | `the last lanterns go out one by one, darkness falls over the path, slow` |
| S08 | 19,6–24,0 | `zikir08_huzur.mp4` | B → C | `cold neon lights flicker in the distance, the man walks on in the dark, glancing at them` |
| S09 | 24,0–26,1 | `zikir09_oysa.mp4` | C → D (fenerler sönük) | `the man stops and slowly lifts his head toward the horizon, the sky begins to brighten` |
| S10 | 26,1–31,1 | `zikir10_ayet.mp4` | B (şafak) → D | `the lanterns relight one after another from near to far, warm golden light flows down the path` |
| S11 | 31,1–33,1 | `zikir11_dur.mp4` | D → D | `the man stands still, gentle breeze, flames flickering, very calm` |
| S12 | 33,1–36,4 | `zikir12_soru.mp4` | D → E | `slow crane up revealing the fully lit path to the sunrise` |


Kapanış kartı (36,4–39,4) Remotion'da üretilir. Siyah zemin, altın tozlar ve yanan bir fener ikonu var. Logo `public/media/zikir_logo.png` olarak konursa fenerin yerine logo görünür; ya da kompozisyonun `kanalAdi` ayarına kanal adı yazılabilir.

---

## Müzik ve efektler

**Müzik (Suno / Udio, seslendirmenin altında alçak seviyede):**
```
Emotional cinematic ambient, instrumental, soft ney flute and warm pad, starts warm,
becomes sparse and cold in the middle, rises gently with warm strings at the end,
no vocals, 40 seconds, 65 bpm
```
Çalgısız tercih ederseniz: *"soft vocal humming only, no instruments, no lyrics"*.
Dosyayı `public/media/audio/zikir_muzik.wav` olarak koyun; Remotion kendiliğinden ekler.

**Efekt önerileri:**
- Her fener sönüşünde yumuşak bir "fff" ve hafif bir düşük ton
- S08'de uzak, elektrikli bir uğultu
- S10'da her fener yanarken küçük, sıcak bir çınlama ve "swell"

## Kurgu ipuçları

- Fener sönüşleri seslendirmeyle senkron. Sahne süresi değişirse `FENER_CIFTLERI` zamanlarını da güncelleyin.
- Hareket promptlarında *"slow"* ve *"subtle"* kalsın; 3D stilde hızlı hareket titreme yapar.
- Kişinin yüzü hiç görünmüyor; bu sayede sahneler arası karakter tutarlılığı sorunu büyük ölçüde ortadan kalkıyor.
- Çıktıları 1080x1920'ye ölçekleyip `public/media/video/` klasörüne yukarıdaki adlarla koyun, sonra `npm run check-media` çalıştırın.
