/**
 * Etkinlik özeti Reels ("Sabahın Yiğitleri") — zaman çizelgesi.
 * Kullanıcının verdiği müzik analiz edildi (spectral-flux onset + otokorelasyon):
 *  ~103.5 BPM, vuruş = 0.5795 sn ≈ 17.385 kare, ilk vuruş 0.39 sn. Ölçü (4 vuruş) başları en güçlü.
 * Tüm kesmeler B(k) vuruş karelerine oturur. Kapanış, müziğin yoğunlaştığı B(64) ≈ 37.5 sn.
 * Kural: her kaynak video ve her fotoğraf yalnızca BİR kez; çocuklar/gençler öne çıkar.
 */
export const FPS = 30;
export const DURATION = 50 * FPS;

const BEAT = 17.385;
const PHASE = 11.7;
export const B = (k: number) => Math.round(PHASE + BEAT * k);
export const BEAT_FRAMES = BEAT;

/** Kesme geçiş türleri */
export type Transition = "punch" | "whip" | "leak" | "wipe";

export type Shot = { from: number; to: number; transition?: Transition } & (
  | { kind: "video"; src: string }
  | { kind: "photo"; src: string; dir: 1 | -1 }
  | { kind: "triptych"; srcs: [string, string, string] }
);

const H = "media/etkinlik/hazir/";
const v = (src: string, a: number, b: number, transition?: Transition): Shot => ({ kind: "video", src: `${H}${src}.mp4`, from: a, to: b, transition });
const p = (src: string, a: number, b: number, dir: 1 | -1, transition?: Transition): Shot => ({ kind: "photo", src: `${H}${src}.jpg`, from: a, to: b, dir, transition });

export const SHOTS: Shot[] = [
  // 1) Giriş — "Herkes uyurken…" + başlık
  v("k01", 0, B(12)), // v01: ışık huzmeleri arasında camiye giren çocuklar
  // 2) Saflar — "Çünkü biliyorlar ki…"
  v("k02", B(12), B(21), "whip"), // v15: sütunlar arasından çocuk safı
  v("k03", B(21), B(27)), // v14: arkadan çocuk safı
  // 3) Çorba — "Küçük yaşta, büyük bir irade…"
  v("k04", B(27), B(31), "leak"), // v05: çocuklu çorba kuyruğu
  p("f5690", B(31), B(34), 1), // genç, kepçe
  v("k05", B(34), B(39)), // v08: kapüşonlu çocuk + kamuflajlı çocuk
  p("f5686", B(39), B(42), -1), // kamuflajlı çocuk, çorba + ekmek
  // 4) "Bugünün sabah yiğitleri…"
  v("k06", B(42), B(47), "wipe"), // v10: gözlüklü çocuk çorbasıyla
  { kind: "triptych", srcs: [`${H}f5689.jpg`, `${H}f5684.jpg`, `${H}f5692.jpg`], from: B(47), to: B(50) },
  v("k07", B(50), B(53)), // v02: bardaklı çocuklar
  // 5) "Çocuklarımızı ve gençlerimizi…"
  v("k08", B(53), B(58), "leak"), // v13: duvar dibinde çorba içen çocuklar
  p("f5691", B(58), B(61), 1), // masadaki çocuklar
  p("f5680", B(61), B(64), -1), // genç, buharı tüten çorba
];

export const CLOSING_START = B(64);
export const CUTS: { at: number; type: Transition }[] = SHOTS.slice(1).map((s) => ({ at: s.from, type: s.transition ?? "punch" }));

/** Ekrandaki yazılar (geçiş vuruşlarında girer). `gold`: altın vurgulu satır; `at`: satırın giriş vuruşu (bloğun başına göre). */
export type TextLine = { t: string; gold?: boolean; at: number };
export type TextBlock = { from: number; to: number; size: number; icon: "crescent" | "sunrise" | "heart" | "stars" | "mosque"; lines: TextLine[] };

export const TEXTS: TextBlock[] = [
  {
    from: B(1),
    to: B(7) - 2,
    size: 92,
    icon: "crescent",
    lines: [
      { t: "Herkes uyurken", at: 0 },
      { t: "onlar uyandı…", gold: true, at: 3 },
    ],
  },
  {
    from: B(12) + 2,
    to: B(26),
    size: 62,
    icon: "sunrise",
    lines: [
      { t: "Çünkü biliyorlar ki,", at: 0 },
      { t: "güne başlamanın en güzel yolu", at: 1 },
      { t: "Rabbimizin huzurunda", gold: true, at: 3 },
      { t: "saf tutmaktır.", gold: true, at: 4 },
    ],
  },
  {
    from: B(27) + 2,
    to: B(41),
    size: 70,
    icon: "heart",
    lines: [
      { t: "Küçük yaşta,", at: 0 },
      { t: "büyük bir irade…", gold: true, at: 1 },
      { t: "Küçük yüreklerde", at: 4 },
      { t: "kocaman bir iman!", gold: true, at: 5 },
    ],
  },
  {
    from: B(42) + 2,
    to: B(52),
    size: 72,
    icon: "stars",
    lines: [
      { t: "Bugünün", at: 0 },
      { t: "sabah yiğitleri,", gold: true, at: 1 },
      { t: "yarının umut dolu", at: 3 },
      { t: "nesilleri…", gold: true, at: 4 },
    ],
  },
  {
    from: B(53) + 2,
    to: B(63) + 6,
    size: 56,
    icon: "mosque",
    lines: [
      { t: "Çocuklarımızı ve gençlerimizi", at: 0 },
      { t: "camilerimizle buluşturalım.", gold: true, at: 1 },
      { t: "Çünkü camiyle büyüyen nesil,", at: 4 },
      { t: "değerleriyle güçlü olur.", gold: true, at: 5 },
    ],
  },
];

/** Başlık: "Herkes uyurken…" yazısından sonra */
export const TITLE_FROM = B(7);
export const TITLE_TO = B(12);
