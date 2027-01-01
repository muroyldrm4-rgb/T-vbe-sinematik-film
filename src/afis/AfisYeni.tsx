import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BLUE, GOLD, GOLD_HI, Minare, NAVY, NAVY_DEEP, RED, UNI } from "./AfisCumartesi";

/**
 * Üç farklı afiş tasarımı (Instagram gönderisi 1080x1350):
 *  A) AfisSafak   — şafak gökyüzü, ortada büyük saat, altta üç foto kartı
 *  B) AfisTamFoto — tam ekran mihrap fotoğrafı, iki eğik polaroid
 *  C) AfisBilet   — "giriş kartı" görünümü, arkasından çıkan foto kartları
 */
export type YeniAfisProps = {
  gun: string;
  ay: string;
  haftaGunu: string;
  saat: string;
  cami: string;
  ikram: string;
  /** [mihrap (dikey), toplu foto, oturan çocuklar] */
  fotolar: [string, string, string];
  /** Telefon kilit ekranındaki alarm saati (yalnız F) */
  alarm?: string;
  /** F: animasyonlu sürüm (15 sn, alarm + bildirim sesleri) */
  anim?: boolean;
};

export const SHADOW = "0 4px 18px rgba(4,10,28,0.6)";

export const Baslik: React.FC<{ top?: number }> = ({ top = 56 }) => (
  <div style={{ position: "absolute", left: 64, top, display: "flex", alignItems: "flex-end", gap: 14 }}>
    <Minare h={92} />
    <div>
      <div style={{ fontWeight: 900, fontSize: 50, lineHeight: 0.95, letterSpacing: 1, color: "#fff" }}>FECRİN</div>
      <div style={{ fontWeight: 600, fontSize: 25, letterSpacing: 9.6, color: GOLD, marginTop: 4 }}>YİĞİTLERİ</div>
      <div style={{ marginTop: 6, height: 2, width: 176, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>
  </div>
);

export const LogoRozet: React.FC<{ koyu?: boolean; top?: number }> = ({ koyu, top = 52 }) => (
  <div
    style={{
      position: "absolute",
      right: 56,
      top,
      height: 104,
      padding: "0 26px",
      display: "flex",
      alignItems: "center",
      gap: 20,
      borderRadius: 60,
      border: `2px solid ${GOLD}`,
      background: koyu ? "rgba(10,26,60,0.55)" : "rgba(255,255,255,0.06)",
    }}
  >
    <Img src={staticFile("media/logo/dkv.png")} style={{ height: 70, width: "auto" }} />
    <div style={{ width: 2, height: 56, background: "rgba(198,166,96,0.6)" }} />
    <Img src={staticFile("media/logo/kalem.png")} style={{ height: 64, width: "auto" }} />
  </div>
);

const Konum: React.FC<{ size?: number; color?: string }> = ({ size = 36, color = RED }) => (
  <svg width={size} height={size * 1.33} viewBox="0 0 24 32">
    <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z" fill={color} />
    <circle cx="12" cy="11.5" r="4.6" fill="#fff" />
  </svg>
);

const Kalp: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 24 22">
    <path d="M12 21.4L10.3 19.8C4.2 14.3 0 10.6 0 6.1 0 2.7 2.7 0 6.1 0 8.1 0 10 .9 12 2.6 14 .9 15.9 0 17.9 0 21.3 0 24 2.7 24 6.1c0 4.5-4.2 8.2-10.3 13.7z" fill={RED} />
  </svg>
);

const IkramRozet: React.FC<{ ikram: string }> = ({ ikram }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      height: 62,
      padding: "0 26px",
      borderRadius: 40,
      border: `2px solid ${GOLD}`,
      background: "rgba(30,74,153,0.35)",
    }}
  >
    <Kalp />
    <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: 3, color: GOLD_HI }}>{ikram}</div>
  </div>
);

export const Foto: React.FC<{ src: string; pos?: string; style?: React.CSSProperties }> = ({ src, pos = "center", style }) => (
  <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block", ...style }} />
);

/* ─────────────────────────── A) ŞAFAK SAATİ ─────────────────────────── */
export const AfisSafak: React.FC<YeniAfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, fotolar }) => {
  const CX = 540;
  const CY = 600;
  const rays = Array.from({ length: 23 }, (_, i) => -99 + i * 9);
  const kart = (src: string, pos: string, x: number, y: number, w: number, h: number, rot: number) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 26,
        overflow: "hidden",
        border: `4px solid ${GOLD}`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        transform: `rotate(${rot}deg)`,
      }}
    >
      <Foto src={src} pos={pos} />
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        fontFamily: UNI,
        color: "#fff",
        background: `linear-gradient(180deg, ${NAVY_DEEP} 0%, ${NAVY} 30%, #1B3F86 50%, #3D5C9A 60%, #8C7A6A 70%, #1B3570 80%, ${NAVY_DEEP} 100%)`,
      }}
    >
      {/* ufuk parıltısı */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 20% at 50% ${(CY + 80) / 13.5}%, rgba(227,203,142,0.85), rgba(198,166,96,0.25) 45%, transparent 75%)` }} />
      {/* yıldızlar */}
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        {[
          [120, 200, 2.4], [260, 160, 1.6], [420, 230, 2], [700, 190, 1.8], [860, 240, 2.6], [980, 320, 1.6],
          [80, 330, 1.6], [330, 310, 1.4], [760, 300, 1.4], [600, 150, 1.6], [190, 420, 1.2], [930, 430, 1.3],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.75} />
        ))}
        {/* hilal */}
        <path d="M950 318a34 34 0 1 0 22 60 28 28 0 1 1-22-60z" fill={GOLD_HI} opacity={0.9} />
      </svg>
      {/* ışınlar + güneş */}
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="ray" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={GOLD_HI} stopOpacity="0.55" />
            <stop offset="1" stopColor={GOLD_HI} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="sun" cx="0.5" cy="1" r="1">
            <stop offset="0" stopColor="#FFF3D1" />
            <stop offset="0.55" stopColor={GOLD_HI} />
            <stop offset="1" stopColor={GOLD} />
          </radialGradient>
          <clipPath id="ust">
            <rect x="0" y="0" width="1080" height={CY + 120} />
          </clipPath>
        </defs>
        <g clipPath="url(#ust)">
          {rays.map((a) => {
            const r1 = 210;
            const r2 = 620;
            const d = (a * Math.PI) / 180;
            const w = 0.018;
            const p = (r: number, t: number) => `${CX + 0 + r * Math.sin(t)},${CY + 120 - r * Math.cos(t)}`;
            return <polygon key={a} points={`${p(r1, d - w)} ${p(r2, d - w * 2.2)} ${p(r2, d + w * 2.2)} ${p(r1, d + w)}`} fill="url(#ray)" />;
          })}
          <circle cx={CX} cy={CY + 120} r={170} fill="url(#sun)" opacity={0.95} />
        </g>
        <rect x="0" y={CY + 118} width="1080" height="3" fill={GOLD_HI} opacity={0.9} />
      </svg>

      <Baslik />
      <LogoRozet />

      {/* başlık */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 196, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 78, lineHeight: 1, textShadow: SHADOW }}>
          <span style={{ color: GOLD }}>HAYDİ, </span>SABAH NAMAZINA!
        </div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 18, letterSpacing: 1, textShadow: SHADOW }}>Güne en güzel saatte başlayalım.</div>
      </div>

      {/* büyük saat, güneşin önünde */}
      <div style={{ position: "absolute", left: 0, right: 0, top: CY - 150, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 230, lineHeight: 1, color: NAVY_DEEP, letterSpacing: -4, textShadow: "0 0 40px rgba(255,243,209,0.55)" }}>{saat}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CY + 136, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 58, lineHeight: 1, textShadow: SHADOW }}>
          <span style={{ color: GOLD_HI }}>{gun} {ay}</span> {haftaGunu}
        </div>
        <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: 10, marginTop: 12, color: GOLD_HI }}>SABAH NAMAZI</div>
      </div>

      {/* üç foto kartı */}
      {kart(fotolar[1], "50% 55%", 46, 900, 320, 270, -5)}
      {kart(fotolar[2], "50% 40%", 714, 900, 320, 270, 5)}
      {kart(fotolar[0], "50% 48%", 370, 872, 340, 316, 0)}

      {/* alt satır */}
      <div style={{ position: "absolute", left: 62, right: 56, top: 1240, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Konum />
          <div style={{ fontWeight: 700, fontSize: 50, lineHeight: 1 }}>{cami}</div>
        </div>
        <IkramRozet ikram={ikram} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
    </AbsoluteFill>
  );
};

/* ─────────────────────────── B) TAM EKRAN FOTO ─────────────────────────── */
export const AfisTamFoto: React.FC<YeniAfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, fotolar }) => {
  const polaroid = (src: string, pos: string, x: number, y: number, rot: number) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 290,
        padding: "12px 12px 40px",
        background: "#FBF8F1",
        boxShadow: "0 16px 36px rgba(0,0,0,0.55)",
        transform: `rotate(${rot}deg)`,
      }}
    >
      <div style={{ width: 266, height: 200, overflow: "hidden" }}>
        <Foto src={src} pos={pos} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: UNI, color: "#fff", background: NAVY_DEEP }}>
      <AbsoluteFill>
        <Foto src={fotolar[0]} pos="50% 42%" />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(10,26,60,0.85) 0%, rgba(10,26,60,0.35) 16%, rgba(10,26,60,0.05) 30%, rgba(10,26,60,0.25) 44%, rgba(10,26,60,0.88) 58%, ${NAVY_DEEP} 74%)`,
        }}
      />

      <Baslik />
      <LogoRozet koyu />

      {polaroid(fotolar[1], "50% 60%", 44, 250, -7)}
      {polaroid(fotolar[2], "50% 38%", 746, 270, 6)}

      {/* ortalanmış başlık */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 100, lineHeight: 1, color: GOLD, textShadow: SHADOW }}>HAYDİ,</div>
        <div style={{ fontWeight: 900, fontSize: 118, lineHeight: 1.04, marginTop: 4, textShadow: SHADOW }}>SABAH NAMAZINA!</div>
        <div style={{ fontWeight: 600, fontSize: 40, marginTop: 20, textShadow: SHADOW }}>Tüm kardeşlerimizi bekliyoruz.</div>
      </div>

      {/* tarih | saat */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 130, lineHeight: 0.8, color: GOLD }}>{gun}</div>
        <div style={{ marginLeft: 20 }}>
          <div style={{ fontWeight: 900, fontSize: 54, lineHeight: 1 }}>{ay}</div>
          <div style={{ fontWeight: 600, fontSize: 27, letterSpacing: 5, marginTop: 6 }}>{haftaGunu}</div>
        </div>
        <div style={{ width: 3, height: 110, margin: "0 38px", background: `linear-gradient(180deg, transparent, ${GOLD}, transparent)` }} />
        <div>
          <div style={{ fontWeight: 900, fontSize: 92, lineHeight: 0.85 }}>{saat}</div>
          <div style={{ fontWeight: 600, fontSize: 26, letterSpacing: 6, color: GOLD, marginTop: 12 }}>SABAH NAMAZI</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Konum size={32} />
          <div style={{ fontWeight: 700, fontSize: 46, lineHeight: 1 }}>{cami}</div>
        </div>
        <IkramRozet ikram={ikram} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
    </AbsoluteFill>
  );
};

/* ─────────────────────────── C) GİRİŞ KARTI (BİLET) ─────────────────────────── */
export const AfisBilet: React.FC<YeniAfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, fotolar }) => {
  const CREAM = "#FBF6EA";
  const kart = (src: string, pos: string, x: number, y: number, rot: number) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 330,
        height: 420,
        padding: 10,
        background: CREAM,
        borderRadius: 18,
        boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        transform: `rotate(${rot}deg)`,
        transformOrigin: "50% 100%",
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 10 }}>
        <Foto src={src} pos={pos} />
      </div>
    </div>
  );
  const TX = 70;
  const TY = 640;
  const TW = 940;
  const TH = 560;
  const STUB = 250;
  const alan = (etiket: string, deger: React.ReactNode, w: number) => (
    <div style={{ width: w }}>
      <div style={{ fontWeight: 600, fontSize: 22, letterSpacing: 5, color: BLUE }}>{etiket}</div>
      <div style={{ fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: NAVY_DEEP, marginTop: 6 }}>{deger}</div>
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        fontFamily: UNI,
        color: "#fff",
        background: `radial-gradient(ellipse 80% 50% at 50% 38%, #1B3F86 0%, ${NAVY} 55%, ${NAVY_DEEP} 100%)`,
      }}
    >
      <Baslik />
      <LogoRozet />

      {/* biletin arkasından çıkan foto kartları */}
      {kart(fotolar[1], "50% 92%", 110, 250, -14)}
      {kart(fotolar[2], "45% 40%", 640, 250, 14)}
      {kart(fotolar[0], "50% 48%", 375, 190, 0)}

      {/* bilet */}
      <div style={{ position: "absolute", left: TX, top: TY, width: TW, height: TH, transform: "rotate(-2deg)", filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.55))" }}>
        <svg width={TW} height={TH} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <mask id="delik">
              <rect width={TW} height={TH} rx="28" fill="#fff" />
              <circle cx={TW - STUB} cy="0" r="30" fill="#000" />
              <circle cx={TW - STUB} cy={TH} r="30" fill="#000" />
            </mask>
          </defs>
          <rect width={TW} height={TH} rx="28" fill={CREAM} mask="url(#delik)" />
          <rect x="0" y="0" width={TW} height="92" fill={NAVY} mask="url(#delik)" />
          <line x1={TW - STUB} y1="40" x2={TW - STUB} y2={TH - 40} stroke={GOLD} strokeWidth="4" strokeDasharray="4 14" strokeLinecap="round" />
          {/* barkod */}
          {Array.from({ length: 34 }, (_, i) => {
            const w = [3, 6, 2, 4, 8, 2, 5, 3][i % 8];
            return <rect key={i} x={TW - STUB + 44 + i * 5} y={TH - 110} width={w * 0.6} height="66" fill={NAVY_DEEP} />;
          })}
        </svg>

        {/* üst şerit */}
        <div style={{ position: "absolute", left: 40, top: 0, height: 92, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontWeight: 900, fontSize: 34, letterSpacing: 4, color: GOLD_HI }}>FECRİN YİĞİTLERİ</div>
          <div style={{ fontWeight: 600, fontSize: 26, letterSpacing: 6, color: "#fff", opacity: 0.85 }}>· GİRİŞ KARTI</div>
        </div>
        <div style={{ position: "absolute", left: TW - STUB, width: STUB, top: 0, height: 92, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontWeight: 600, fontSize: 22, letterSpacing: 5, color: GOLD_HI }}>NO: 0600</div>
        </div>

        {/* ana gövde */}
        <div style={{ position: "absolute", left: 44, top: 124, width: TW - STUB - 80 }}>
          <div style={{ fontWeight: 900, fontSize: 60, lineHeight: 1, color: RED }}>HAYDİ,</div>
          <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 1.04, color: NAVY_DEEP, whiteSpace: "nowrap" }}>SABAH NAMAZINA!</div>
          <div style={{ height: 3, width: 240, background: `linear-gradient(90deg, ${GOLD}, transparent)`, margin: "22px 0 24px" }} />
          <div style={{ display: "flex", gap: 20 }}>
            {alan("TARİH", <>{gun} {ay}<div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 4, color: BLUE }}>{haftaGunu}</div></>, 270)}
            {alan("SAAT", <>{saat}<div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 4, color: BLUE }}>SABAH NAMAZI</div></>, 330)}
          </div>
          <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 12 }}>
            <Konum size={28} />
            <div style={{ fontWeight: 900, fontSize: 44, color: NAVY_DEEP }}>{cami}</div>
          </div>
        </div>

        {/* koçan */}
        <div style={{ position: "absolute", left: TW - STUB, width: STUB, top: 124, textAlign: "center", color: NAVY_DEEP }}>
          <div style={{ fontWeight: 600, fontSize: 22, letterSpacing: 4, color: BLUE }}>KİŞİ</div>
          <div style={{ fontWeight: 900, fontSize: 38, lineHeight: 1.05, marginTop: 6 }}>SEN</div>
          <div style={{ fontWeight: 700, fontSize: 24, lineHeight: 1.1, marginTop: 2 }}>+ ARKADAŞLARIN</div>
        </div>
        {/* damga */}
        <div
          style={{
            position: "absolute",
            left: TW - STUB + 28,
            top: 280,
            width: 194,
            padding: "10px 0",
            border: `4px solid ${RED}`,
            borderRadius: 14,
            color: RED,
            textAlign: "center",
            transform: "rotate(-12deg)",
            opacity: 0.92,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 30, lineHeight: 1 }}>{ikram.replace(" İKRAMI", "")}</div>
          <div style={{ fontWeight: 700, fontSize: 22, letterSpacing: 3, marginTop: 4 }}>DAHİL ✓</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 44, textShadow: SHADOW }}>
          Tüm kardeşlerimizi <span style={{ color: GOLD }}>bekliyoruz.</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
    </AbsoluteFill>
  );
};

/* ─────────────────────────── F) TELEFON BİLDİRİMİ ─────────────────────────── */
export const AlarmIkon: React.FC = () => (
  <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round">
    <circle cx="12" cy="13" r="7.5" />
    <path d="M12 9v4l2.6 2" />
    <path d="M4 5.5L6.8 3M20 5.5L17.2 3" />
  </svg>
);
export const KisilerIkon: React.FC = () => (
  <svg width={36} height={36} viewBox="0 0 24 24" fill="#fff">
    <circle cx="9" cy="8" r="3.4" />
    <path d="M2.5 19c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" />
    <circle cx="16.8" cy="9" r="2.7" opacity={0.8} />
    <path d="M16.2 13.2c3.2 0 5.3 2.1 5.3 5.8h-4.6c0-2.3-.3-4.1-.7-5.8z" opacity={0.8} />
  </svg>
);

export const AfisBildirim: React.FC<YeniAfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, fotolar, alarm = "06:00", anim = false }) => {
  const { height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  // Zamanlama (kare, 30 fps) — ses dosyasıyla aynı: alarm 3,0 sn; bildirimler 5,5 / 8,0 sn; kapanış 10 sn
  const T = { telefon: 0, baslik: 10, uyan: 40, saat: 75, alarm: 90, alarmBitis: 228, fecrin: 165, kardes: 240, kapanis: 300 };
  const sp = (at: number, damping = 14) => (anim ? spring({ frame: frame - at, fps, config: { damping, mass: 0.8 } }) : 1);
  const lin = (at: number, dur: number) => (anim ? interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 1);
  const alarmAktif = anim && frame >= T.alarm && frame < T.alarmBitis;
  const sallan = alarmAktif ? Math.sin((frame - T.alarm) * 2.4) * 1.3 * (Math.floor((frame - T.alarm) / 11) % 2 === 0 ? 1 : 0.25) : 0;
  const yayOp = anim ? (alarmAktif ? 0.55 + 0.45 * Math.sin((frame - T.alarm) * 0.5) : 0) : 1;
  const saatMetni = anim && frame < T.saat ? "05:59" : alarm;
  const telefonY = (1 - sp(T.telefon, 16)) * 1500;
  const ekranKarartma = 1 - lin(T.uyan, 18);
  const zoom = anim ? interpolate(frame, [0, 450], [1.0, 1.08]) : 1;
  const giris = (at: number) => {
    const v = sp(at, 13);
    return { opacity: Math.min(1, v * 1.4), transform: `translateY(${(1 - v) * -60}px) scale(${0.92 + 0.08 * v})` };
  };
  const story = height > 1500; // 1080x1920 Story
  const SC = story ? 1.14 : 1;
  const UST = story ? 150 : 0;
  const PX = 250;
  const PY = story ? 500 : 292;
  const PW = 580;
  const PH = 968;
  const gunAdi = haftaGunu.charAt(0) + haftaGunu.slice(1).toLocaleLowerCase("tr");
  const ayAdi = ay.charAt(0) + ay.slice(1).toLocaleLowerCase("tr");
  const camiAdi = cami
    .split(" ")
    .map((w) => w.charAt(0) + w.slice(1).toLocaleLowerCase("tr"))
    .join(" ");
  const ikramMetni = ikram.charAt(0) + ikram.slice(1).toLocaleLowerCase("tr");

  const bildirim = (ikon: React.ReactNode, ikonBg: string, uygulama: string, zaman: string, baslik: string, govde: React.ReactNode, ek?: React.ReactNode) => (
    <div
      style={{
        margin: "0 18px 14px",
        padding: "18px 20px",
        borderRadius: 30,
        background: "rgba(245,245,250,0.82)",
        color: "#121826",
        boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
        display: "flex",
        gap: 16,
      }}
    >
      <div style={{ width: 60, height: 60, flexShrink: 0, borderRadius: 15, background: ikonBg, display: "flex", alignItems: "center", justifyContent: "center" }}>{ikon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 19, letterSpacing: 1.5, color: "#5B6273" }}>
          <span>{uygulama}</span>
          <span style={{ letterSpacing: 0 }}>{zaman}</span>
        </div>
        <div style={{ fontWeight: 900, fontSize: 27, lineHeight: 1.15, marginTop: 4 }}>{baslik}</div>
        <div style={{ fontWeight: 600, fontSize: 22, lineHeight: 1.3, marginTop: 4, color: "#2A3142" }}>{govde}</div>
        {ek}
      </div>
    </div>
  );

  const yaylar = (sag: boolean) => (
    <svg width={200} height={300} viewBox="0 0 200 300" style={{ position: "absolute", top: PY + 300 * SC, left: sag ? PX + PW + ((SC - 1) * PW) / 2 + 14 : PX - ((SC - 1) * PW) / 2 - 214, transform: sag ? undefined : "scaleX(-1)" }}>
      {[40, 80, 120].map((r, k) => (
        <path key={r} d={`M20 ${150 - r} A ${r} ${r} 0 0 1 20 ${150 + r}`} fill="none" stroke={GOLD} strokeWidth={7 - k * 1.5} strokeLinecap="round" opacity={0.9 - k * 0.25} />
      ))}
    </svg>
  );

  return (
    <AbsoluteFill
      style={{
        fontFamily: UNI,
        color: "#fff",
        background: `radial-gradient(ellipse 70% 55% at 50% 58%, #1E4A99 0%, ${NAVY} 55%, ${NAVY_DEEP} 100%)`,
      }}
    >
      {anim && <Audio src={staticFile("media/afis/bildirim_ses.wav")} />}
      <div style={{ opacity: lin(T.baslik, 20) }}>
        <Baslik top={56 + UST} />
        <LogoRozet top={52 + UST} />
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: story ? 372 : 192, textAlign: "center", opacity: lin(T.baslik + 8, 20), transform: `translateY(${(1 - lin(T.baslik + 8, 20)) * 30}px)` }}>
        <div style={{ fontWeight: 900, fontSize: 74, lineHeight: 1, textShadow: SHADOW }}>
          <span style={{ color: GOLD }}>HAYDİ, </span>SABAH NAMAZINA!
        </div>
      </div>


      <div style={{ opacity: yayOp }}>
        {yaylar(false)}
        {yaylar(true)}
      </div>

      {/* telefon */}
      <div
        style={{
          position: "absolute",
          left: PX,
          top: PY,
          width: PW,
          height: PH,
          borderRadius: 86,
          background: "linear-gradient(145deg, #3A4152, #12151D 40%, #2A2F3B)",
          padding: 14,
          boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.12)",
          transform: `translateY(${telefonY}px) scale(${SC}) rotate(${-3 + sallan}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 72, overflow: "hidden", background: "#000" }}>
          {/* duvar kâğıdı */}
          <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
            <Foto src={fotolar[0]} pos="50% 40%" />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,16,40,0.55) 0%, rgba(8,16,40,0.25) 30%, rgba(8,16,40,0.55) 60%, rgba(8,16,40,0.85) 100%)" }} />

          {/* ekran uyanmadan önce karanlık */}
          <AbsoluteFill style={{ background: "#000", opacity: ekranKarartma }} />

          {/* dinamik ada */}
          <div style={{ position: "absolute", left: "50%", top: 20, width: 160, height: 44, marginLeft: -80, borderRadius: 24, background: "#000" }} />

          {/* tarih + saat */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 82, textAlign: "center", opacity: 1 - ekranKarartma, textShadow: "0 2px 14px rgba(0,0,0,0.5)" }}>
            <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 1 }}>
              {gunAdi}, {gun} {ayAdi}
            </div>
            <div style={{ fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: -2, marginTop: 2 }}>{saatMetni}</div>
          </div>

          {/* bildirimler */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 54 }}>
            <div style={giris(T.alarm)}>{bildirim(<AlarmIkon />, "#F2994A", "ALARM", "şimdi", "Sabah namazı vakti!", <>Kalk yiğidim, namaz {saat}'da.</>)}</div>
            <div style={giris(T.fecrin)}>{bildirim(
              <Minare h={46} />,
              NAVY,
              "FECRİN YİĞİTLERİ",
              "1 dk önce",
              `${camiAdi}'nde buluşuyoruz`,
              <>
                {gun} {ayAdi} {gunAdi} · {saat} sabah namazı.
                <br />
                <span style={{ color: RED, fontWeight: 700 }}>{ikramMetni} var!</span>
              </>,
            )}</div>
            <div style={giris(T.kardes)}>{bildirim(
              <KisilerIkon />,
              BLUE,
              "KARDEŞLERİN",
              "2 dk önce",
              "Seni bekliyoruz!",
              <>Arkadaşını da getir.</>,
              <div style={{ height: 138, borderRadius: 14, overflow: "hidden", marginTop: 10 }}>
                <Foto src={fotolar[0]} pos="50% 58%" />
              </div>,
            )}</div>
          </div>

          {/* alt çubuk */}
          <div style={{ position: "absolute", left: "50%", bottom: 18, width: 180, height: 8, marginLeft: -90, borderRadius: 4, background: "#fff", opacity: 0.9 }} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: story ? 1640 : 1276, textAlign: "center", opacity: lin(T.kapanis, 18), transform: `translateY(${(1 - sp(T.kapanis, 12)) * 40}px)` }}>
        <div style={{ fontWeight: 700, fontSize: 40, textShadow: SHADOW }}>
          Alarmını kur, <span style={{ color: GOLD }}>kardeşini de uyandır!</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
    </AbsoluteFill>
  );
};
