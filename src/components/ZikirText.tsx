import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { TextVariant } from "../config/zikir";
import { SERIF } from "../fonts";

const WHITE = "#f6f0e4";
const GOLD = "#e3bf72";

const SHADOW = "0 0 28px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.9)";

/**
 * Ekran yazısı (referans videodaki gibi): ilk kısım krem, ikinci kısım altın,
 * italik serif. Bir <Sequence> içinde kullanılır; kare 0 = satırın başlangıcı.
 */
export const ZikirText: React.FC<{ parts: readonly string[]; variant: TextVariant }> = ({ parts, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fade = 12;

  const out = interpolate(frame, [durationInFrames - fade, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enter = (delay: number) =>
    interpolate(frame, [delay, delay + fade + 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

  const isAyet = variant === "ayet";
  const size = isAyet ? 78 : variant === "soru" ? 80 : 70;

  const container: React.CSSProperties = isAyet
    ? { justifyContent: "flex-start", alignItems: "center", paddingTop: 330 }
    : { justifyContent: "flex-start", alignItems: "center", paddingTop: 250 };

  return (
    <AbsoluteFill style={{ ...container, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, padding: "0 60px", textAlign: "center", opacity: out }}>
        {isAyet ? <Ornament progress={enter(0)} /> : null}
        {parts.map((part, idx) => {
          const p = enter(idx * 7);
          const gold = parts.length === 1 ? variant !== "satir" : idx === 1 || isAyet;
          return (
            <div
              key={idx}
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontWeight: gold ? 600 : 500,
                fontSize: size,
                lineHeight: 1.18,
                color: gold ? GOLD : WHITE,
                opacity: p,
                transform: `translateY(${(1 - p) * 16}px)`,
                filter: `blur(${(1 - p) * 6}px)`,
                textShadow: gold ? `${SHADOW}, 0 0 30px rgba(227,191,114,0.35)` : SHADOW,
                margin: "4px 0",
              }}
            >
              {part}
            </div>
          );
        })}
        {isAyet ? <Ornament progress={enter(10)} /> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Ayetin üstünde ve altında ince altın çizgi + baklava süs. */
const Ornament: React.FC<{ progress: number }> = ({ progress }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, margin: "26px 0", opacity: progress }}>
    <div style={{ height: 1.5, width: 160 * progress, background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
    <div style={{ width: 12, height: 12, transform: "rotate(45deg)", border: `1.5px solid ${GOLD}` }} />
    <div style={{ height: 1.5, width: 160 * progress, background: `linear-gradient(270deg, transparent, ${GOLD})` }} />
  </div>
);
