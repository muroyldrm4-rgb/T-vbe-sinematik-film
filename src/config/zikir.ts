/**
 * "Kalpler Ancak Allah'ı Anmakla Huzur Bulur" — zikir videosu zamanlaması.
 *
 * Tüm süreler saniye cinsindendir ve public/media/audio/zikir_vo.mp3
 * seslendirmesindeki duraklamalar ölçülerek belirlenmiştir.
 * Metinler seslendirme metninin BİREBİR aynısıdır; değiştirmeyin.
 */

export const ZIKIR_VO_DURATION = 36.4;
export const ZIKIR_END_CARD = 3.0;
export const ZIKIR_TOTAL = ZIKIR_VO_DURATION + ZIKIR_END_CARD; // 39.4 sn

/**
 * Görsel fikir: Genç, gece iki yanı fenerli eski bir şehir sokağında yürür. Her bölümde
 * bir fener çifti söner; "birer birer" bölümünde karanlık yol; ayette ferahlık
 * (fenerler yeniden yanar, güneş doğar, kamera açılır).
 */
export type ZikirScene = {
  id: string;
  /** Manifest anahtarı (src/config/media-manifest.json → zikir.<key>) */
  mediaKey: string;
  from: number;
  to: number;
  /** Önizlemede gösterilen kısa sahne tarifi. */
  note: string;
};

export const ZIKIR_SCENES: ZikirScene[] = [
  { id: "S01", mediaKey: "s01", from: 0, to: 4.35, note: "Genç, fenerli eski sokakta yürüyor · bütün fenerler yanıyor" },
  { id: "S02", mediaKey: "s02", from: 4.35, to: 6.75, note: "Yürürken en yakın fener çifti söner (sabah zikirleri)" },
  { id: "S03", mediaKey: "s03", from: 6.75, to: 9.6, note: "2. fener çifti söner (Kur’an)" },
  { id: "S04", mediaKey: "s04", from: 9.6, to: 11.4, note: "3. fener çifti söner (nafile namazlar)" },
  { id: "S05", mediaKey: "s05", from: 11.4, to: 12.85, note: "4. fener çifti söner (dualar)" },
  { id: "S06", mediaKey: "s06", from: 12.85, to: 15.0, note: "5. fener çifti söner (gece secdeleri)" },
  { id: "S07", mediaKey: "s07", from: 15.0, to: 19.6, note: "KARANLIK YOL · son fenerler söner, sis, sonu görünmeyen sokak" },
  { id: "S08", mediaKey: "s08", from: 19.6, to: 24.0, note: "Karanlıkta yürüyor · duvarlarda soğuk, titrek neon tabelalar" },
  { id: "S09", mediaKey: "s09", from: 24.0, to: 26.1, note: "Duruyor, başını kaldırıyor · ufuk ağarıyor" },
  { id: "S10", mediaKey: "s10", from: 26.1, to: 31.1, note: "FERAHLIK · fenerler yanar, güneş doğar, kuşlar, kamera açılır" },
  { id: "S11", mediaKey: "s11", from: 31.1, to: 33.1, note: "Aydınlık sokakta duruyor · derin nefes, hafif gülümseme" },
  { id: "S12", mediaKey: "s12", from: 33.1, to: ZIKIR_VO_DURATION, note: "Kamera yükselir · güneşe açılan aydınlık sokak" },
];

/** Fener çiftleri (0 = kişiye en yakın). Sönme ve yeniden yanma anları (sn). */
export const FENER_CIFTLERI = [
  { off: 5.0, on: 26.4 }, // sabah zikirleri
  { off: 7.6, on: 26.9 }, // Kur’an
  { off: 10.2, on: 27.4 }, // nafile namazlar
  { off: 11.9, on: 27.9 }, // dualar
  { off: 13.6, on: 28.4 }, // gece secdeleri
  { off: 16.3, on: 28.9 }, // birer birer…
  { off: 17.9, on: 29.4 }, // …hayatından çıkar
] as const;

/** Kişinin yürümeyi bıraktığı an (sn). */
export const DURMA_ANI = 24.2;

export type TextVariant = "satir" | "ayet" | "soru";

export type ZikirLine = {
  from: number;
  to: number;
  /** [beyaz kısım, altın kısım] — birleşince seslendirme metninin aynısı. */
  parts: [string] | [string, string];
  variant: TextVariant;
};

export const ZIKIR_LINES: ZikirLine[] = [
  { from: 0.1, to: 4.0, parts: ["Bir insanın manevi dünyası,", "bir anda karanlığa gömülmez…"], variant: "satir" },
  { from: 4.4, to: 6.65, parts: ["Önce", "sabah zikirleri terk edilir."], variant: "satir" },
  { from: 6.8, to: 9.5, parts: ["Sonra", "Kur’an ile arasına mesafe girer."], variant: "satir" },
  { from: 9.7, to: 11.25, parts: ["Nafile namazlar", "azalır."], variant: "satir" },
  { from: 11.45, to: 12.7, parts: ["Dualar", "kısalır."], variant: "satir" },
  { from: 12.9, to: 14.85, parts: ["Gece secdeleri", "unutulur."], variant: "satir" },
  { from: 15.05, to: 19.4, parts: ["Kalbi besleyen her şey,", "birer birer hayatından çıkar."], variant: "satir" },
  { from: 19.65, to: 23.8, parts: ["Ve insan, bütün bunlara rağmen", "huzuru başka yerlerde arar."], variant: "satir" },
  { from: 24.05, to: 25.95, parts: ["Oysa Rabbimiz buyuruyor:"], variant: "satir" },
  { from: 26.15, to: 30.9, parts: ["“Bilesiniz ki", "kalpler ancak Allah’ı anmakla huzur bulur.”"], variant: "ayet" },
  { from: 31.15, to: 32.95, parts: ["Dur ve kendine sor…"], variant: "satir" },
  { from: 33.15, to: 36.2, parts: ["Rabbine yakınlaşmak için", "bugün ne yaptın?"], variant: "soru" },
];

/** Sahneler arası yumuşak geçiş (kare). */
export const ZIKIR_CROSSFADE = 8;
