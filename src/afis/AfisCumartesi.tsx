import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";

/**
 * Sabah namazı afişi (Instagram gönderisi 1080x1350) — Fecrin Yiğitleri.
 * Font: Uni Sans (kullanıcının verdiği). Renkler iki amblemden:
 * altın #C6A660 (Davet ve Kardeşlik Vakfı), lacivert/mavi #1E4A99 ve kırmızı #E41E24 (Kalem Vakfı), beyaz.
 */
export const UNI = "UniSans";
let started = false;
const ensureUniSans = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const h = delayRender("Uni Sans yükleniyor");
  const faces = [
    ["UniSansSemiBold", "600"],
    ["UniSansBold", "700"],
    ["UniSansHeavy", "900"],
  ].map(([f, w]) => new FontFace(UNI, `url(${staticFile(`media/fonts/unisans/${f}.otf`)}) format('opentype')`, { weight: w }));
  Promise.all(faces.map((f) => f.load()))
    .then((l) => {
      l.forEach((f) => document.fonts.add(f));
      continueRender(h);
    })
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
ensureUniSans();

export const GOLD = "#C6A660";
export const GOLD_HI = "#E3CB8E";
export const NAVY = "#0F2550";
export const NAVY_DEEP = "#0A1A3C";
export const BLUE = "#1E4A99";
export const RED = "#E41E24";

export type AfisProps = {
  gun: string;
  ay: string;
  haftaGunu: string;
  saat: string;
  cami: string;
  ikram: string;
  /** Verilirse tek foto yerine kolaj: [solda büyük, sağ üst, sağ alt] */
  kolaj?: [string, string, string];
};

/** Kolaj: solda büyük dikey foto, sağda üst üste iki yatay foto; ince altın çizgilerle ayrılır. */
const Kolaj: React.FC<{ fotolar: [string, string, string] }> = ({ fotolar }) => {
  const TOP = 488;
  const H = 572;
  const LW = 560;
  const G = 6;
  const tile = (src: string, st: React.CSSProperties) => (
    <div style={{ position: "absolute", overflow: "hidden", ...st }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: TOP, width: 1080, height: H, background: GOLD }}>
      {tile(fotolar[0], { left: 0, top: 0, width: LW, height: H })}
      {tile(fotolar[1], { left: LW + G, top: 0, right: 0, height: (H - G) / 2 })}
      {tile(fotolar[2], { left: LW + G, bottom: 0, right: 0, height: (H - G) / 2 })}
      <div style={{ position: "absolute", left: 0, right: 0, top: -2, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD} 20%, ${GOLD} 80%, transparent)` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(10,26,60,0.35) 0%, rgba(10,26,60,0) 18%, rgba(10,26,60,0) 78%, rgba(10,26,60,0.55) 100%)` }} />
    </div>
  );
};

export const Minare: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.32} height={h} viewBox="0 0 16 50" fill={GOLD}>
    <path d="M8 0c1.6 1.2 2.2 2.6 1.4 4.2A2.6 2.6 0 0 1 8 2.4a2.6 2.6 0 0 1-1.4 1.8C5.8 2.6 6.4 1.2 8 0z" />
    <path d="M7.4 6h1.2v3H7.4z" />
    <path d="M5 9.5L8 7l3 2.5V14H5z" />
    <path d="M3.6 14h8.8v1.6H3.6z" />
    <path d="M5.2 15.6h5.6V30H5.2z" />
    <path d="M3.4 30h9.2v1.6H3.4z" />
    <path d="M4.6 31.6h6.8V50H4.6z" />
  </svg>
);

export const AfisCumartesi: React.FC<AfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, kolaj }) => {
  const shadow = "0 4px 18px rgba(4,10,28,0.55)";
  return (
    <AbsoluteFill style={{ fontFamily: UNI, background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)`, color: "#fff" }}>
      {kolaj ? (
        <Kolaj fotolar={kolaj} />
      ) : (
        <>
      {/* Fotoğraf: mihraplı geniş cami */}
      <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 720 }}>
        <Img src={staticFile("media/afis/cami.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${NAVY} 0%, rgba(15,37,80,0.55) 14%, rgba(15,37,80,0) 34%, rgba(10,26,60,0) 70%, rgba(10,26,60,0.75) 88%, ${NAVY_DEEP} 100%)`,
          }}
        />
      </div>
        </>
      )}
      {/* hafif doku: üstte mavi ışıma */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 30% at 85% 0%, rgba(30,74,153,0.55), transparent 70%)` }} />

      {/* Sol üst: Fecrin Yiğitleri */}
      <div style={{ position: "absolute", left: 64, top: 56, display: "flex", alignItems: "flex-end", gap: 14 }}>
        <Minare h={92} />
        <div>
          <div style={{ fontWeight: 900, fontSize: 50, lineHeight: 0.95, letterSpacing: 1 }}>FECRİN</div>
          <div style={{ fontWeight: 600, fontSize: 25, letterSpacing: 9.6, color: GOLD, marginTop: 4 }}>YİĞİTLERİ</div>
          <div style={{ marginTop: 6, height: 2, width: 176, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
        </div>
      </div>

      {/* Sağ üst rozet: amblemler */}
      <div
        style={{
          position: "absolute",
          right: 56,
          top: 52,
          height: 104,
          padding: "0 26px",
          display: "flex",
          alignItems: "center",
          gap: 20,
          borderRadius: 60,
          border: `2px solid ${GOLD}`,
          background: "rgba(255,255,255,0.06)",
        }}
      >
        <Img src={staticFile("media/logo/dkv.png")} style={{ height: 70, width: "auto" }} />
        <div style={{ width: 2, height: 56, background: "rgba(198,166,96,0.6)" }} />
        <Img src={staticFile("media/logo/kalem.png")} style={{ height: 64, width: "auto" }} />
      </div>

      {/* Başlık */}
      <div style={{ position: "absolute", left: 62, top: 200 }}>
        <div style={{ fontWeight: 900, fontSize: 92, lineHeight: 1, color: GOLD, textShadow: shadow }}>HAYDİ,</div>
        <div style={{ fontWeight: 900, fontSize: 112, lineHeight: 1.02, marginTop: 6, whiteSpace: "nowrap", textShadow: shadow }}>SABAH NAMAZINA!</div>
        <div style={{ fontWeight: 600, fontSize: 40, marginTop: 18, textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}>Tüm kardeşlerimizi bekliyoruz.</div>
      </div>

      {/* Tarih | Saat */}
      <div style={{ position: "absolute", left: 62, top: 1090, display: "flex", alignItems: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 158, lineHeight: 0.8, color: GOLD, letterSpacing: -2 }}>{gun}</div>
        <div style={{ marginLeft: 22 }}>
          <div style={{ fontWeight: 900, fontSize: 60, lineHeight: 1 }}>{ay}</div>
          <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 5, marginTop: 8 }}>{haftaGunu}</div>
        </div>
        <div style={{ width: 3, height: 130, margin: "0 40px", background: `linear-gradient(180deg, transparent, ${GOLD}, transparent)` }} />
        <div>
          <div style={{ fontWeight: 900, fontSize: 104, lineHeight: 0.85 }}>{saat}</div>
          <div style={{ fontWeight: 600, fontSize: 29, letterSpacing: 6, color: GOLD, marginTop: 14 }}>SABAH NAMAZI</div>
        </div>
      </div>

      {/* Cami + ikram */}
      <div style={{ position: "absolute", left: 62, right: 56, top: 1252, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width={36} height={48} viewBox="0 0 24 32">
            <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z" fill={RED} />
            <circle cx="12" cy="11.5" r="4.6" fill="#fff" />
          </svg>
          <div style={{ fontWeight: 700, fontSize: 54, lineHeight: 1, letterSpacing: 0.5 }}>{cami}</div>
        </div>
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
          <svg width={30} height={28} viewBox="0 0 24 22">
            <path d="M12 21.4L10.3 19.8C4.2 14.3 0 10.6 0 6.1 0 2.7 2.7 0 6.1 0 8.1 0 10 .9 12 2.6 14 .9 15.9 0 17.9 0 21.3 0 24 2.7 24 6.1c0 4.5-4.2 8.2-10.3 13.7z" fill={RED} />
          </svg>
          <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: 3, color: GOLD_HI }}>{ikram}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
    </AbsoluteFill>
  );
};
