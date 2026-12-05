/**
 * Etkinlik özeti Reels ("Sabahın Yiğitleri") — zaman çizelgesi.
 * Kullanıcının verdiği müzik analiz edildi (spectral-flux onset + otokorelasyon):
 *  ~103.5 BPM, vuruş = 0.5795 sn ≈ 17.385 kare, ilk vuruş 0.39 sn. Ölçü (4 vuruş) başları en güçlü.
 * Tüm kesmeler B(k) vuruş karelerine oturur. Kapanış, müziğin yoğunlaştığı B(64) ≈ 37.5 sn ölçü başında.
 */
export const FPS = 30;
export const DURATION = 50 * FPS;

const BEAT = 17.385;
const PHASE = 11.7;
export const B = (k: number) => Math.round(PHASE + BEAT * k);
export const BEAT_FRAMES = BEAT;

export type Shot =
  | { kind: "video"; src: string; from: number; to: number }
  | { kind: "photo"; src: string; from: number; to: number; dir: 1 | -1 };

const v = (src: string, a: number, b: number): Shot => ({ kind: "video", src: `media/etkinlik/hazir/${src}.mp4`, from: a, to: b });
const p = (src: string, a: number, b: number, dir: 1 | -1): Shot => ({ kind: "photo", src: `media/etkinlik/hazir/${src}.jpg`, from: a, to: b, dir });

/** Montaj: çocuk odaklı, her an yalnızca bir kez. */
export const SHOTS: Shot[] = [
  v("c01", 0, B(8)), // ışık huzmeleri arasında camiye giriş
  v("c02", B(8), B(12)), // halıya yürüyen çocuk
  v("c03", B(12), B(16)), // içeri dolan çocuklar
  v("c04", B(16), B(20)), // sütunlar arasından çocuk safı
  v("c05", B(20), B(24)), // arkadan çocuk safı
  v("c06", B(24), B(27)), // avizeli geniş saf
  v("c07", B(27), B(31)), // çorba kuyruğu
  p("f5690", B(31), B(34), 1), // kepçe
  v("c08", B(34), B(37)), // mavi montlu çocuk
  v("c09", B(37), B(41)), // kapüşonlu çocuk çorbasıyla
  p("f5686", B(41), B(44), -1), // kamuflajlı çocuk, çorba + ekmek
  v("c10", B(44), B(49)), // gözlüklü çocuk çorbasıyla yürüyor
  p("f5689", B(49), B(52), 1), // gülümseyen çocuk
  v("c11", B(52), B(56)), // bardaklı çocuklar
  v("c12", B(56), B(60)), // duvar dibinde çorba içen çocuklar
  v("c13", B(60), B(62)), // kaşıklı çocuk
  p("f5691", B(62), B(64), -1), // masadaki çocuklar
];

export const CLOSING_START = B(64);
export const CUTS = SHOTS.slice(1).map((s) => s.from).concat(CLOSING_START);

/** Başlık: 2–3 sn sonra (B(4) ≈ 2.7 sn) gelir, B(12)'de çıkar */
export const TITLE_FROM = B(4);
export const TITLE_TO = B(12);
