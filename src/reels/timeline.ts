/**
 * Sabah Namazı Reels — zaman çizelgesi.
 * Tüm değerler kaynak videonun analizinden çıkarıldı (30 FPS kare cinsinden):
 *  - Sahne kesmeleri: ffmpeg scene-detect (eşik 0.25)
 *  - Yazı girişleri: sesteki güçlü vuruşlar (spectral-flux onset, ~99 BPM, vuruş ≈ 18 kare)
 * Orijinal ses kesintisiz kullanılır; görüntü kaynakla birebir senkron kalır.
 */
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

/** Kaynak video 57.67 sn (1730 kare) + duyuru için 5 sn uzatma = 1880 kare (62.67 sn) */
export const SOURCE_VIDEO_FRAMES = 1730;
export const REELS_DURATION = SOURCE_VIDEO_FRAMES + s(5);

/** Son 13 saniye: etkinlik duyurusu (49.67 sn'de başlar, vuruş 49.62 sn ile hizalı) */
export const ANNOUNCE_DURATION = s(13);
export const ANNOUNCE_START = REELS_DURATION - ANNOUNCE_DURATION;

/**
 * Sahne kesmeleri (kare). Kaynak videonun orijinal kesmeleri + 991:
 * gece meydanı sahnesi (849–1143) yerine ek yürüyüş videoları gelir
 * (849–991 yuruyus1, 991–1143 yuruyus2; bkz. scripts/reels-hazirla.sh).
 */
export const CUTS = [292, 437, 526, 707, 849, 991, 1143, 1240, 1437];

export type Caption = {
  /** Satırlar; her satır kelimelere bölünüp sırayla canlandırılır */
  lines: string[];
  /** Altın renkle vurgulanacak kelimeler (büyük harf karşılaştırma) */
  highlight: string[];
  from: number;
  to: number;
  /** Satırlar arası gecikme (kare) — vuruşa oturtmak için */
  lineDelay?: number;
  size?: number;
};

export const CAPTIONS: Caption[] = [
  {
    // Gece sokakta yürüyen kalabalık
    lines: ["Dünyanın dört bir yanında", "bir nesil uyanıyor…"],
    highlight: ["NESİL", "UYANIYOR…"],
    from: s(0.93),
    to: s(5.55),
    lineDelay: 18,
    size: 76,
  },
  {
    // Yan yana yürüyen çocuklar
    lines: ["Çocuklar, gençler,", "omuz omuza…"],
    highlight: ["OMUZ", "OMUZA…"],
    from: s(6.15),
    to: s(9.5),
    lineDelay: 18,
  },
  {
    // Camiye giriş + dolu cami
    lines: ["Güneş doğmadan", "camiler doluyor."],
    highlight: ["CAMİLER", "DOLUYOR."],
    from: s(12.82),
    to: s(17.3),
    lineDelay: 18,
  },
  {
    // Safta duran küçük çocuklar
    lines: ["Şimdi", "sıra bizde!"],
    highlight: ["SIRA", "BİZDE!"],
    from: s(24.26),
    to: s(28.1),
    lineDelay: 15,
    size: 116,
  },
  {
    // Yerel yürüyüş videoları (ek görüntüler)
    lines: ["Haydi çocuklar!", "Haydi gençler!"],
    highlight: ["ÇOCUKLAR!", "GENÇLER!"],
    from: s(29.12),
    to: s(35.6),
    lineDelay: s(1.21),
    size: 100,
  },
  {
    // Coşkulu çocuklar + ışıklı sokakta kalabalık
    lines: ["Biz de", "sabah namazında", "buluşuyoruz!"],
    highlight: ["SABAH", "NAMAZINDA"],
    from: s(38.75),
    to: s(45.4),
    lineDelay: 18,
    size: 80,
  },
];

/** Türkçe kurallarına uygun büyük harf (i → İ, ı → I) */
export const upperTR = (t: string) => t.toLocaleUpperCase("tr-TR");
