import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

/**
 * Videonun başından sonuna kadar altta duran kurum logoları (yazılarıyla birlikte).
 * Zemin yok: logolar kendi şeffaf arka planlarıyla doğrudan görüntünün üzerinde durur.
 * Okunurluk için yalnızca altta hafif koyu degrade ve logolarda yumuşak gölge vardır.
 * Konum: y ≈ 1530–1710 (Reels arayüzünün en alt bölgesinin üstünde).
 */
export const LogoBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const H = 150;
  const shadow = "drop-shadow(0 4px 10px rgba(0,0,0,0.85)) drop-shadow(0 0 2px rgba(0,0,0,0.6))";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, transparent 72%, rgba(0,0,0,0.55) 84%, rgba(0,0,0,0.7) 100%)", opacity: p }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 210 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 44, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
          <Img src={staticFile("media/logo/dkv.png")} style={{ height: H, width: "auto", filter: shadow }} />
          <div style={{ width: 2, height: H * 0.75, background: "rgba(245,192,74,0.55)" }} />
          <Img src={staticFile("media/logo/kalem.png")} style={{ height: H * 0.92, width: "auto", filter: shadow }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
