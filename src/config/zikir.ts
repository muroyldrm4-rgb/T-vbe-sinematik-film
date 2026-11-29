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
  /**
   * "klip": Pollo AI'dan gelen 5 sn'lik video; sahne süresine göre gerekirse yavaşlatılır.
   * "gorsel": video kredisi harcamadan, iki görsel (mediaKey → mediaKey2) üzerinde kamera hareketi.
   */
  kind: "klip" | "gorsel";
  /** Manifest anahtarı (src/config/media-manifest.json → zikir.<key>) */
  mediaKey: string;
  /** Yalnızca "gorsel": geçiş yapılacak ikinci görsel. */
  mediaKey2?: string;
  from: number;
  to: number;
  /** Önizlemede gösterilen kısa sahne tarifi. */
  note: string;
  /** Yalnızca "klip": klibin ilk bu kadar saniyesi kullanılır, sonra `sonGorselKey` görseline geçilir. */
  kesSaniye?: number;
  /** Yalnızca "klip": kesSaniye'den sonra geçilecek görsel (yavaş yaklaşma + sis). */
  sonGorselKey?: string;
  /** Klibe uygulanacak CSS renk filtresi (ör. karanlık yol için karartma). */
  filtre?: string;
};

/** Pollo AI klip uzunluğu (sn). Toplam 6 klip × 5 sn = 30 sn. */
export const KLIP_SANIYE = 5;

export const ZIKIR_SCENES: ZikirScene[] = [
  { id: "K1", kind: "klip", mediaKey: "k1", from: 0, to: 4.35, note: "Genç fenerli sokakta yürüyor · bütün fenerler yanıyor" },
  { id: "K2", kind: "klip", mediaKey: "k2", from: 4.35, to: 9.6, note: "Sabah zikirleri + Kur’an · 2 fener çifti söner" },
  { id: "K3", kind: "klip", mediaKey: "k3", from: 9.6, to: 15.0, note: "Nafile + dua + gece secdeleri · 3 fener çifti söner" },
  {
    id: "K4",
    kind: "klip",
    mediaKey: "k4",
    from: 15.0,
    to: 19.6,
    note: "KARANLIK YOL · klibin ilk 2,6 sn'si (karartılmış) → B görseli + sis",
    kesSaniye: 2.6,
    sonGorselKey: "gB",
    filtre: "brightness(0.62) saturate(0.55) contrast(1.05) hue-rotate(-10deg)",
  },
  { id: "K5", kind: "klip", mediaKey: "k5", from: 19.6, to: 26.1, note: "Neon ışıklar söner · duruyor, başını kaldırıyor, şafak" },
  { id: "K6", kind: "klip", mediaKey: "k6", from: 26.1, to: 31.1, note: "FERAHLIK · fenerler yanar, güneş doğar, kuşlar, kamera açılır" },
  { id: "G1", kind: "gorsel", mediaKey: "gE", from: 31.1, to: ZIKIR_VO_DURATION, note: "Görsel E · aydınlık sokak, kamera yavaşça geri çekilip yükselir" },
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
export const ZIKIR_CROSSFADE = 12;
