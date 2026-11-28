import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Fener } from "../../components/Fener";
import { GoldDust } from "../../components/GoldDust";
import { SERIF } from "../../fonts";

/**
 * Kapanış kartı: siyah zemin, altın tozlar, yanan fener ve logo / kanal adı.
 * Seslendirme metni dışında yeni bir yazı eklenmez.
 */
export const KapanisKarti: React.FC<{ logoPath?: string; kanalAdi: string }> = ({ logoPath, kanalAdi }) => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame, [6, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050403", justifyContent: "center", alignItems: "center" }}>
      <GoldDust opacity={0.9} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
          opacity: appear,
          transform: `translateY(${(1 - appear) * 20}px)`,
        }}
      >
        {logoPath ? (
          <Img src={staticFile(logoPath)} style={{ width: 600, maxHeight: 420, objectFit: "contain" }} />
        ) : (
          <Fener lit={appear} height={380} seed="kapanis" glowScale={0.8} />
        )}
        {kanalAdi ? (
          <>
            <div style={{ width: 420, height: 1.5, background: "linear-gradient(90deg, transparent, #e3bf72, transparent)" }} />
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 72, color: "#f6f0e4", letterSpacing: 1 }}>
              {kanalAdi}
            </div>
          </>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
