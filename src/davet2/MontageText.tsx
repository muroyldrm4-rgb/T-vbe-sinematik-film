import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Montaj üstünde (ekranın üst kısmı) kelime kelime gelen büyük yazı; yüzleri kapatmaz. */
export const MontageText: React.FC<{ text: string; gold?: boolean }> = ({ text, gold }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitP = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const halo = interpolate(frame, [0, 10], [0, 1], clamp) * (1 - exitP);
  const words = text.toLocaleUpperCase("tr-TR").split(" ");
  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, alignItems: "center", paddingTop: 250 }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 900px 360px at 50% 330px, rgba(0,0,0,0.6), transparent 75%)", opacity: halo }} />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 26px",
          maxWidth: 980,
          opacity: 1 - exitP,
          transform: `translateY(${-30 * exitP}px)`,
          filter: `blur(${8 * exitP}px)`,
        }}
      >
        {words.map((w, i) => {
          const sp = spring({ frame: frame - i * 3, fps, config: { damping: 12, stiffness: 160, mass: 0.6 } });
          const op = interpolate(frame - i * 3, [0, 6], [0, 1], clamp);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontWeight: 900,
                fontSize: gold ? 112 : 92,
                lineHeight: 1.08,
                color: gold ? GOLD : "#fff",
                backgroundImage: gold ? `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)` : undefined,
                WebkitBackgroundClip: gold ? "text" : undefined,
                WebkitTextFillColor: gold ? "transparent" : undefined,
                filter: `blur(${(1 - op) * 10}px) drop-shadow(0 6px 18px rgba(0,0,0,0.8))`,
                opacity: op,
                transform: `translateY(${(1 - sp) * 50}px) scale(${0.85 + 0.15 * sp})`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
