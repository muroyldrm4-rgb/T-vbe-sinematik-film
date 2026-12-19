import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY, ensureFonts } from "../reels/fonts";

ensureFonts();
const M = "media/etkinlik3/hazir/";

/**
 * Hatıra Reels kapağı (1080x1920). Önemli öğeler Instagram profil ızgarasının
 * gösterdiği orta 3:4 alanda (y ≈ 240–1680) tutulur.
 */
export const HatiraKapak: React.FC<{ bg?: string; grup?: string }> = ({ bg = M + "f6016.jpg", grup = M + "grup6003.jpg" }) => {
  const halo = "0 0 30px rgba(0,0,0,0.9), 0 4px 12px rgba(0,0,0,0.9)";
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", fontFamily: FONT_FAMILY }}>
      {/* Arka plan: caminin içi (mihrap ve avize) */}
      <Img src={staticFile(bg)} style={{ position: "absolute", left: -108, top: -192, width: 1296, height: 2304, filter: "blur(3px) brightness(0.55) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,14,0.75) 0%, rgba(5,6,14,0.35) 30%, rgba(5,6,14,0.35) 60%, rgba(5,6,14,0.9) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 35% at 50% 52%, rgba(255,180,90,0.3), transparent 70%)" }} />

      {/* Başlık */}
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: 10, color: GOLD_LIGHT, textShadow: halo }}>FECRİN</div>
        <div
          style={{
            fontSize: 132,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: 4,
            marginTop: 4,
            color: GOLD,
            backgroundImage: `linear-gradient(180deg, #FFF1C9 0%, ${GOLD_LIGHT} 30%, ${GOLD} 65%, #C98A1E 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.85))",
          }}
        >
          YİĞİTLERİ
        </div>
        <div style={{ margin: "22px auto 0", width: 560, height: 4, background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT}, transparent)` }} />
        <div style={{ marginTop: 18, fontSize: 46, fontWeight: 600, letterSpacing: 3, color: "#fff", textShadow: halo }}>Sabah Namazı Buluşmaları</div>
      </div>

      {/* Toplu fotoğraf */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 690,
          width: 960,
          height: 720,
          borderRadius: 20,
          overflow: "hidden",
          transform: "rotate(-2deg)",
          boxShadow: `0 0 0 8px #fff, 0 0 0 11px ${GOLD}, 0 40px 90px rgba(0,0,0,0.8)`,
        }}
      >
        <Img src={staticFile(grup)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Alt bilgi */}
      <div style={{ position: "absolute", top: 1490, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: "#fff", textShadow: halo }}>Her Cumartesi</div>
        <div style={{ fontSize: 58, fontWeight: 900, color: GOLD, textShadow: halo, marginTop: 2 }}>Sabah Namazında</div>
        <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 4, color: GOLD_LIGHT, marginTop: 10, textShadow: halo }}>📍 ŞEHİTLER CAMİİ</div>
      </div>
    </AbsoluteFill>
  );
};
