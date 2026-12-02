import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "./fonts";
import { Caption, upperTR } from "./timeline";

export const GOLD = "#F5C04A";
export const GOLD_LIGHT = "#FFE3A0";

const WORD_STAGGER = 3; // kare
const EXIT = 12; // kare

/**
 * Kelime kelime giren (yukarı süzülme + bulanıktan netliğe + hafif ölçek) altyazı.
 * Satırlar vuruşlara göre `lineDelay` ile gecikmeli gelir; çıkışta hepsi birlikte
 * yukarı kayıp bulanıklaşarak kaybolur. Vurgulu kelimeler altın renkte ve vuruşta nabız atar.
 */
export const AnimatedCaption: React.FC<{ caption: Caption }> = ({ caption }) => {
  const frame = useCurrentFrame(); // Sequence içinde yerel kare
  const { fps } = useVideoConfig();
  const dur = caption.to - caption.from;
  const size = caption.size ?? 84;
  const lineDelay = caption.lineDelay ?? 18;
  const hl = new Set(caption.highlight.map(upperTR));

  const exitP = interpolate(frame, [dur - EXIT, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Alt vurgu çizgisi
  const lineP = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });


  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 470 }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: size * 0.08,
          transform: `translateY(${-50 * exitP}px)`,
          opacity: 1 - exitP,
          filter: `blur(${10 * exitP}px)`,
        }}
      >
        {caption.lines.map((line, li) => (
          <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.26}px`, maxWidth: 960 }}>
            {line.split(" ").map((word, wi) => {
              const W = upperTR(word);
              const start = li * lineDelay + wi * WORD_STAGGER;
              const sp = spring({ frame: frame - start, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
              const op = interpolate(frame - start, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const isHl = hl.has(W);
              // Vurgulu kelimelerde ~99 BPM vuruşa denk küçük nabız
              const beat = isHl ? 1 + 0.035 * Math.max(0, Math.cos(((frame - start) / 18) * Math.PI * 2)) ** 8 : 1;
              return (
                <span
                  key={wi}
                  style={{
                    display: "inline-block",
                    fontFamily: FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: size,
                    lineHeight: 1.05,
                    letterSpacing: size * 0.01,
                    color: isHl ? GOLD : "#FFFFFF",
                    backgroundImage: isHl ? `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)` : undefined,
                    WebkitBackgroundClip: isHl ? "text" : undefined,
                    WebkitTextFillColor: isHl ? "transparent" : undefined,
                    filter: `blur(${(1 - op) * 12}px) drop-shadow(0 6px 18px rgba(0,0,0,0.75)) drop-shadow(0 2px 3px rgba(0,0,0,0.6))`,
                    opacity: op,
                    transform: `translateY(${(1 - sp) * 60}px) scale(${(0.9 + 0.1 * sp) * beat})`,
                  }}
                >
                  {W}
                </span>
              );
            })}
          </div>
        ))}
        <div
          style={{
            marginTop: 18,
            height: 6,
            width: 220 * lineP,
            borderRadius: 3,
            background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
            boxShadow: `0 0 18px ${GOLD}`,
            opacity: lineP,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
