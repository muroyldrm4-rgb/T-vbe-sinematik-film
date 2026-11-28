# Kalpler Ancak Allah'ı Anmakla Huzur Bulur · Prompt Rehberi

> **Güncel üretim planı:** Pollo AI'nin 30 sn sınırı nedeniyle video **6 klip × 5 sn** ve **2 görsel** ile üretiliyor.
> Kopyala-yapıştır promptlar ve geçerli dosya adları [`POLLO_AI_PROMPTLAR.md`](POLLO_AI_PROMPTLAR.md) dosyasında.
> Bu dosya konsept, karakter ve müzik için başvuru belgesi. Aşağıdaki 12 sahnelik tablo eski planı gösteriyor; dosya adları için kullanmayın.

- **Seslendirme:** `public/media/audio/zikir_vo.mp3` (36,4 sn, hazır)
- **Metin:** Seslendirme ve metin kesindir, değiştirilmez. Ekrandaki yazılar birebir bu metinden alınır.
- **Görsel dil:** Örnek videodaki gibi 3D animasyon (Pixar/Disney benzeri), dikey 9:16 kadraj.
- **Toplam süre:** ~39,4 sn (36,4 sn seslendirme ve 3 sn kapanış kartı)
- **Remotion:** `Zikir` (etiketli önizleme) ve `Zikir-Temiz` kompozisyonları. Klipler gelene kadar prosedürel sokak sahnesi görünür.

## Konsept

Bir genç, gece **eski bir şehir sokağında** yürüyor. Sokağın iki yanında fenerler var. **Her bölümde bir fener çifti söner.**

| Bölüm | His | Ne oluyor |
|---|---|---|
| Giriş | Sıcak, sakin | Bütün fenerler yanıyor, genç yürüyor |
| Sabah zikirleri … gece secdeleri | Azalan ışık | Her cümlede en yakın fener çifti söner |
| **"Kalbi besleyen her şey…"** | **Karanlık yol** | Son fenerler söner. Sis, soğuk ay ışığı; sokağın sonu görünmez. Genç omuzları düşük, yalnız yürüyor |
| "Huzuru başka yerlerde arar" | Soğuk, boş | Duvarlarda titrek neon tabelalar ve vitrinler |
| "Oysa Rabbimiz buyuruyor" | Umut | Duruyor, başını kaldırıyor, ufuk ağarıyor |
| **Ayet** | **Ferahlık** | Fenerler sırayla yanar, sis dağılır, güneş minarenin arkasından doğar, kuşlar havalanır. Genç derin nefes alır, hafifçe gülümser. Kamera geri çekilip yükselir; dar sokak aydınlık bir manzaraya açılır |
| "Dur ve kendine sor…" ve soru | Huzurlu, düşündürücü | Aydınlık sokakta duruyor |

**Fener zamanlaması** (`src/config/zikir.ts` → `FENER_CIFTLERI`, 1 = gence en yakın çift):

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

## 1. Karakter: genç (önce bu üretilecek)

Örnek videodaki oğul karakterinin **tarzında**, ama size ait bir tasarım.

```
Character turnaround sheet of a 16-year-old Turkish boy, short wavy dark brown hair,
big expressive brown eyes, soft friendly face, slim build, wearing a dark green hoodie,
beige cargo trousers, white sneakers and a small dark backpack, front view, side view,
back view, walking pose, neutral grey background, 3D animated film character design,
Pixar / Disney style, soft studio lighting --ar 16:9
```

- Bu görseli **karakter referansı** olarak saklayın: Midjourney'de `--cref <url> --cw 100`, Kling'de "Elements / Character", Runway'de "References".
- Kıyafet her sahnede aynı kalmalı: **koyu yeşil kapüşonlu, bej pantolon, beyaz ayakkabı, küçük sırt çantası**.

## 2. Sabit stil bloğu ve negatif prompt

```
3D animated film still, Pixar / Disney style, stylized, cinematic lighting,
volumetric light, atmospheric haze, wet cobblestones with reflections,
rich film color grade, highly detailed, vertical 9:16 composition,
no text, no letters, no watermark
```
Midjourney parametreleri: `--ar 9:16 --style raw --v 7`

```
text, letters, readable signs, watermark, logo, extra limbs, deformed hands, distorted
face, photorealistic, live action, cars, modern skyscrapers, crowd
```

## 3. Ana görseller

Tutarlılık için sokak her sahnede **aynı** olmalı. Önce A görselini üretin, diğerlerini A'yı **düzenleyerek** elde edin. Midjourney Editor / Vary Region, Photoshop Generative Fill, ChatGPT görsel düzenleme veya Flux Kontext kullanabilirsiniz.

**A · Sokak, bütün fenerler yanıyor (ana görsel)**
```
Night, a narrow old Istanbul-style cobblestone street gently sloping uphill, old
two-storey houses with wooden bay windows (cumba) on both sides, seven pairs of
traditional wrought-iron street lanterns along both sides of the street all glowing warm
golden, pools of warm light on the wet cobblestones, at the far end of the street a small
mosque dome and a slender minaret against a deep blue starry sky, the boy in a dark green
hoodie and small backpack walking away from camera in the middle of the street, seen from
behind, calm and peaceful, symmetrical one-point perspective, [STİL]
```

**A1–A5 · Azalan fenerler:** A'yı düzenleyin, her adımda gence en yakın **bir fener çifti daha** sönük olsun.
```
Edit: turn off the nearest [N] pairs of street lanterns, they are dark and cold, everything
else stays exactly the same
```

**B · KARANLIK YOL (bütün fenerler sönük)**
```
Same street, all lanterns extinguished, cold pale blue moonlight, thick low fog filling the
street, the far end of the street disappears into complete darkness, wet cobblestones with
faint cold reflections, the boy walking alone with lowered shoulders and head down, seen
from behind, small and lonely in the frame, heavy, empty and oppressive mood, [STİL]
```

**C · Sahte ışıklar**
```
Same dark foggy street, on the house walls cold flickering neon signs and shop windows in
cyan and magenta (no readable text), harsh artificial light, the boy walking slowly and
glancing at them with an empty, tired expression, [STİL]
```

**D · Şafak**
```
Same street at the first light of dawn, lanterns still dark, fog starting to thin, the sky
above the minaret turning soft blue and pale gold, the boy has stopped in the middle of the
street and is slowly lifting his head toward the sky, [STİL]
```

**E · FERAHLIK (ayet)**
```
Same street at sunrise, all lanterns glowing warm again, golden sunlight pouring down the
street from behind the minaret, the fog has cleared, clean fresh air, birds flying up into
a wide bright sky, warm light on the house walls and wooden bay windows, glowing golden dust
in the air, the boy standing in the middle of the street, face turned up to the light,
eyes gently closed, taking a deep breath with a soft relieved smile, open, spacious,
peaceful and uplifting mood, [STİL]
```

**F · Son kare (yüksek açı)**
```
Same sunlit street seen from a higher camera angle, the boy small in the middle of the
bright street, all lanterns glowing, the street opening toward the golden sunrise and the
minaret, wide open sky, serene and hopeful, [STİL]
```

---

## 4. Sahneler ve yürüme promptları (Kling / Veo / Runway)

Her klipte **karakter referansını** ve **ilk kare / son kare** görsellerini verin. Klipleri 5 sn üretin; Remotion sahne süresine göre keser.

| Sahne | Süre | Dosya | İlk → son kare | Hareket promptu |
|---|---|---|---|---|
| S01 | 0–4,35 | `zikir01_giris.mp4` | A → A | Y1 |
| S02 | 4,35–6,75 | `zikir02_sabah_zikri.mp4` | A → A1 | Y1 + S |
| S03 | 6,75–9,6 | `zikir03_kuran.mp4` | A1 → A2 | Y1 + S |
| S04 | 9,6–11,4 | `zikir04_nafile.mp4` | A2 → A3 | Y1 + S |
| S05 | 11,4–12,85 | `zikir05_dua.mp4` | A3 → A4 | Y1 + S |
| S06 | 12,85–15,0 | `zikir06_gece.mp4` | A4 → A5 | Y1 + S |
| S07 | 15,0–19,6 | `zikir07_karanlik.mp4` | A5 → B | **Y2** |
| S08 | 19,6–24,0 | `zikir08_huzur.mp4` | B → C | Y3 |
| S09 | 24,0–26,1 | `zikir09_oysa.mp4` | C → D | Y4 |
| S10 | 26,1–31,1 | `zikir10_ayet.mp4` | D → E | **Y5** |
| S11 | 31,1–33,1 | `zikir11_dur.mp4` | E → E | Y6 |
| S12 | 33,1–36,4 | `zikir12_soru.mp4` | E → F | Y7 |

**Y1 · Normal yürüyüş**
```
The boy walks slowly and naturally away from the camera up the cobblestone street, steady
relaxed steps, arms swinging gently, backpack bouncing slightly, camera follows smoothly
behind him at the same pace, lantern flames flickering softly
```
**+ S · Fener sönmesi** (Y1'in sonuna ekleyin)
```
as he walks, the nearest pair of street lanterns flickers twice and goes out, a thin wisp
of smoke rises, that part of the street becomes darker
```
**Y2 · KARANLIK YOL**
```
The boy keeps walking slowly with his head down and shoulders dropped, the last lanterns
go out one by one ahead of him, darkness and fog swallow the street, the end of the street
disappears into black, cold blue moonlight, camera follows slowly from behind and drifts
lower, heavy and lonely atmosphere, slow motion feeling
```
**Y3 · Sahte ışıklar**
```
The boy walks through the dark foggy street, neon signs flicker on the walls in cyan and
magenta, he turns his head to look at them with an empty expression and walks on,
cold harsh light on his face
```
**Y4 · Duruş**
```
The boy slows down and stops, slowly lifts his head toward the sky, the first pale light
of dawn appears above the minaret, the fog begins to thin, camera slowly circles to his side
```
**Y5 · FERAHLIK**
```
The lanterns relight one after another from near to far, warm golden light flows down the
street, the sun rises behind the minaret and sunlight pours over the boy, fog clears, birds
take off into the bright sky, he closes his eyes and takes a deep breath, chest rising,
a soft relieved smile, camera slowly pulls back and rises, the narrow street opens up into
a wide bright view, uplifting and spacious
```
**Y6 · Dur**
```
The boy stands still in the warm sunlight, gentle breeze moving his hair and hoodie,
he opens his eyes and looks ahead thoughtfully, almost still, very calm
```
**Y7 · Son**
```
Slow crane up and back, the boy small in the middle of the bright golden street, lanterns
glowing, sunrise behind the minaret, peaceful ending
```

Kapanış kartı (36,4–39,4) Remotion'da üretilir: siyah zemin, altın tozlar ve yanan bir fener. Logo `public/media/zikir_logo.png` olarak konursa fenerin yerine logo görünür; ya da `kanalAdi` ayarına kanal adı yazılabilir.

---

## 5. Müzik ve efektler

**Müzik (Suno / Udio):**
```
Emotional cinematic ambient, instrumental, soft ney flute and warm pad, starts warm,
becomes sparse, cold and dark in the middle with only a low drone, then opens up with
warm strings and a bright hopeful swell at the end, no vocals, 40 seconds, 65 bpm
```
Çalgısız tercih ederseniz: *"soft vocal humming only, no instruments, no lyrics"*.
Dosyayı `public/media/audio/zikir_muzik.wav` olarak koyun.

**Efektler:**
- Baştan sona ayak sesleri (ıslak taş)
- Her fener sönüşünde yumuşak bir "fff"
- Karanlık yol: rüzgâr, uzak bir köpek havlaması, müzik neredeyse sessiz
- Neon bölümü: elektrik vızıltısı
- Ferahlık: kuş sesleri, açılan rüzgâr, sıcak bir "swell"

## 6. İpuçları

- Fener sönüşleri seslendirmeyle senkron. Klipteki sönme anı tutmazsa klibi Remotion'da kaydırın ya da `FENER_CIFTLERI` zamanlarını güncelleyin.
- Yürüme kliplerinde *"slow, natural, steady steps"* kalsın. Hızlı hareket 3D stilde ayak kaymasına yol açar.
- Genç çoğu sahnede arkadan görünüyor. Yüzü yalnızca S09–S11'de görünür; bu da karakter tutarlılığını kolaylaştırır.
- Çıktıları 1080x1920'ye ölçekleyip `public/media/video/` klasörüne yukarıdaki adlarla koyun, sonra `npm run check-media` çalıştırın.
