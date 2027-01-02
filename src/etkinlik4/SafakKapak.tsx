import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY, ensureFonts } from "../reels/fonts";

ensureFonts();

/** 19 Aralık kapağı: şafakta Şehitler Camii tabelası tam ekran, yazılar üzerinde (orta 3:4 alanda) */
export const SafakKapak: React.FC<{ bg?: string }> = ({ bg = "media/etkinlik4/hazir/kapak_safak.jpg" }) => {
  const halo = "0 0 30px rgba(0,0,0,0.9), 0 4px 12px rgba(0,0,0,0.9)";
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", fontFamily: FONT_FAMILY }}>
      <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,22,0.55) 0%, rgba(4,8,22,0.15) 34%, transparent 50%, rgba(4,6,14,0.35) 68%, rgba(4,6,14,0.88) 88%, rgba(4,6,14,0.95) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 30% at 50% 22%, rgba(255,190,110,0.18), transparent 70%)" }} />
      <div style={{ position: "absolute", top: 280, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: 10, color: GOLD_LIGHT, textShadow: halo }}>FECRİN</div>
        <div
          style={{
            fontSize: 132,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: 4,
            marginTop: 4,
            backgroundImage: `linear-gradient(180deg, #FFF1C9 0%, ${GOLD_LIGHT} 30%, ${GOLD} 65%, #C98A1E 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.9))",
          }}
        >
          YİĞİTLERİ
        </div>
        <div style={{ margin: "22px auto 0", width: 560, height: 4, background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT}, transparent)` }} />
        <div style={{ marginTop: 18, fontSize: 46, fontWeight: 600, letterSpacing: 3, color: "#fff", textShadow: halo }}>Sabah Namazı Buluşmaları</div>
      </div>
      <div style={{ position: "absolute", top: 1450, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 46, fontWeight: 700, color: "#fff", textShadow: halo }}>Her Cumartesi</div>
        <div style={{ fontSize: 66, fontWeight: 900, color: GOLD, textShadow: halo, marginTop: 2 }}>Sabah Namazında</div>
        <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 4, color: GOLD_LIGHT, marginTop: 12, textShadow: halo }}>📍 ŞEHİTLER CAMİİ</div>
      </div>
    </AbsoluteFill>
  );
};
