/**
 * Sabah Namazı Reels — zaman çizelgesi.
 * Tüm değerler kaynak videonun analizinden çıkarıldı (30 FPS kare cinsinden):
 *  - Sahne kesmeleri: ffmpeg scene-detect (eşik 0.25)
 *  - Yazı girişleri: sesteki güçlü vuruşlar (spectral-flux onset, ~99 BPM, vuruş ≈ 18 kare)
 * Orijinal ses kesintisiz kullanılır; görüntü kaynakla birebir senkron kalır.
 */
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

/** Kaynağın (hazırlanmış) uzunluğu: 57.67 sn = 1730 kare */
export const REELS_DURATION = 1730;

/** Son 8 saniye: etkinlik duyurusu (49.67 sn, vuruş 49.62 sn ile hizalı) */
export const ANNOUNCE_DURATION = s(8);
export const ANNOUNCE_START = REELS_DURATION - ANNOUNCE_DURATION;

/** Kaynak videodaki orijinal sahne kesmeleri (kare) */
export const CUTS = [292, 437, 526, 707, 849, 1143, 1240, 1437];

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
    // Meydanda koşan çocuklar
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
