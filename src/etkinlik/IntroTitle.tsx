import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";
import { BEAT_FRAMES } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TITLE = "RICÂLÜ’L-FECR";
const SUB = "SABAHIN YİĞİTLERİ";

/** Açılış başlığı: harf harf yükselen altın başlık + iki yanında çizgilerle alt başlık. Sequence içinde yerel kare. */
export const IntroTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames;
  const exitP = interpolate(frame, [dur - 14, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const subP = interpolate(frame, [BEAT_FRAMES, BEAT_FRAMES + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const kickP = interpolate(frame, [2 * BEAT_FRAMES, 2 * BEAT_FRAMES + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shine = interpolate(frame, [20, 60], [-40, 140], clamp);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, alignItems: "center", paddingTop: 300 }}>
      {/* Okunurluk için üstte yumuşak koyu hale */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 900px 420px at 50% 400px, rgba(0,0,0,0.55), transparent 75%)",
          opacity: (1 - exitP) * interpolate(frame, [0, 12], [0, 1], clamp),
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${-40 * exitP}px)`,
          opacity: 1 - exitP,
          filter: `blur(${12 * exitP}px)`,
        }}
      >
        <div style={{ position: "relative", display: "flex", overflow: "hidden", padding: "14px 10px 6px" }}>
          {TITLE.split("").map((ch, i) => {
            const sp = spring({ frame: frame - i * 1.6, fps, config: { damping: 15, stiffness: 170, mass: 0.6 } });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  fontSize: 112,
                  fontWeight: 900,
                  letterSpacing: 2,
                  lineHeight: 1.05,
                  backgroundImage: `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.8))",
                  transform: `translateY(${(1 - sp) * 120}%)`,
                  opacity: Math.min(1, sp * 1.4),
                }}
              >
                {ch}
              </span>
            );
          })}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(100deg, transparent ${shine - 20}%, rgba(255,255,255,0.55) ${shine}%, transparent ${shine + 20}%)`,
              mixBlendMode: "overlay",
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 10, opacity: subP }}>
          <div style={{ height: 4, width: 90 * subP, background: `linear-gradient(90deg, transparent, ${GOLD})`, borderRadius: 2 }} />
          <span
            style={{
              fontSize: 46,
              fontWeight: 800,
              letterSpacing: 8 + 4 * (1 - subP),
              color: "#fff",
              textShadow: "0 4px 14px rgba(0,0,0,0.85)",
            }}
          >
            {SUB}
          </span>
          <div style={{ height: 4, width: 90 * subP, background: `linear-gradient(270deg, transparent, ${GOLD})`, borderRadius: 2 }} />
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: 5,
            color: GOLD_LIGHT,
            opacity: kickP,
            transform: `translateY(${(1 - kickP) * 16}px)`,
            textShadow: "0 3px 10px rgba(0,0,0,0.9)",
          }}
        >
          5 ARALIK · ŞEHİTLER CAMİİ
        </div>
      </div>
    </AbsoluteFill>
  );
};
