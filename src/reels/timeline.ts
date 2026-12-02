/**
 * Sabah Namazı Reels — zaman çizelgesi.
 * Tüm değerler kaynak videonun analizinden çıkarıldı (30 FPS kare cinsinden):
 *  - Sahne kesmeleri: ffmpeg scene-detect (eşik 0.25)
 *  - Yazı girişleri: sesteki güçlü vuruşlar (spectral-flux onset, ~99 BPM, vuruş ≈ 18 kare)
 *
 * 50 sn sürüm: aşağıdaki değerler kaynak videonun ORİJİNAL kare numaralarıyla yazılır,
 * `REMOVED` aralıkları (yazısız anlar, vuruşa denk gelen kesimler) çıkarılarak
 * `toNew()` ile yeni zamana eşlenir. Yalnızca GÖRÜNTÜ kesilir (kaynak_9x16_kisa.mp4);
 * müzik kesintisiz çalar. Çıkarılan aralıklar tam vuruş sayısı olduğu için yazılar vuruşta kalır.
 */
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

/** Çıkarılan aralıklar [başlangıç, bitiş) — orijinal kare. reels-hazirla.sh ile aynı olmalı. */
export const REMOVED: [number, number][] = [
  [331, 385], // camiye giriş (3 vuruş)
  [548, 657], // yukarıdan saf görüntüsü (6 vuruş)
  [1055, 1146], // yürüyüş videosunun sonu (5 vuruş)
  [1381, 1490], // ışıklı sokak sonu + büyük cami girişi (6 vuruş)
];

/** Orijinal kareyi kısaltılmış zaman çizelgesine eşler (çıkarılan aralığın içi → başına). */
export const toNew = (f: number) => {
  let out = f;
  for (const [a, b] of REMOVED) {
    if (f >= b) out -= b - a;
    else if (f > a) out -= f - a;
  }
  return out;
};
const inRemoved = (f: number) => REMOVED.some(([a, b]) => f > a && f < b);

/** Toplam 50 sn */
export const REELS_DURATION = s(50);

/** Duyuru: orijinal 1490. karede (49.67 sn, vuruşla hizalı) başlar → montaj ≈ 37.6 sn, duyuru ≈ 12.4 sn */
export const ANNOUNCE_START = toNew(1490);
export const ANNOUNCE_DURATION = REELS_DURATION - ANNOUNCE_START;

/**
 * Sahne kesmeleri. Kaynak videonun orijinal kesmeleri + 991 (yuruyus1 → yuruyus2;
 * gece meydanı 849–1143 yerine ek yürüyüş videoları gelir) + kesim birleşim noktaları.
 * Duyuru başlangıcı ayrıca ele alınır.
 */
const ORIGINAL_CUTS = [292, 437, 526, 707, 849, 991, 1143, 1240, 1437];
export const CUTS = Array.from(
  new Set([
    ...ORIGINAL_CUTS.filter((c) => !inRemoved(c)).map(toNew),
    ...REMOVED.map(([a]) => toNew(a)),
  ]),
)
  .filter((c) => c < ANNOUNCE_START)
  .sort((x, y) => x - y);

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

const ORIGINAL_CAPTIONS: Caption[] = [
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
    to: s(35.0),
    lineDelay: s(1.21),
    size: 100,
    // çıkış, 1055. karedeki kesimden önce biter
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

/** Yazılar yeni zamana eşlenmiş hâlde */
export const CAPTIONS: Caption[] = ORIGINAL_CAPTIONS.map((c) => ({ ...c, from: toNew(c.from), to: toNew(c.to) }));

/** Türkçe kurallarına uygun büyük harf (i → İ, ı → I) */
export const upperTR = (t: string) => t.toLocaleUpperCase("tr-TR");
