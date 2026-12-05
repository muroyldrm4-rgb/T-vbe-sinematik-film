import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";
import { BEAT_FRAMES, TextBlock } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EXIT = 12;
const dash = (p: number, len: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - p) });

/** Çizgi animasyonlu altın ikonlar (stroke çizimi + parıltı) */
const Icon: React.FC<{ name: TextBlock["icon"]; p: number; t: number }> = ({ name, p, t }) => {
  const common = { fill: "none", stroke: GOLD, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const glow = { filter: `drop-shadow(0 0 10px rgba(245,192,74,0.8)) drop-shadow(0 4px 10px rgba(0,0,0,0.7))` };
  if (name === "sunrise") {
    return (
      <svg width={170} height={100} viewBox="0 0 170 100" style={glow}>
        <path d="M45 82a40 40 0 0 1 80 0" {...common} style={dash(p, 130)} />
        <path d="M15 86h140" {...common} style={dash(p, 140)} />
        {new Array(7).fill(0).map((_, i) => {
          const a = Math.PI + ((i + 1) / 8) * Math.PI;
          const l = 14 * interpolate(p, [0.5, 1], [0, 1], clamp) * (1 + 0.15 * Math.sin(t / 6 + i));
          return <line key={i} x1={85 + Math.cos(a) * 52} y1={82 + Math.sin(a) * 52} x2={85 + Math.cos(a) * (52 + l)} y2={82 + Math.sin(a) * (52 + l)} {...common} />;
        })}
      </svg>
    );
  }
  if (name === "heart") {
    const beat = 1 + 0.08 * Math.max(0, Math.cos((t / BEAT_FRAMES) * Math.PI * 2)) ** 10;
    return (
      <svg width={120} height={110} viewBox="0 0 120 110" style={{ ...glow, transform: `scale(${beat})` }}>
        <path d="M60 98S12 68 12 38a24 24 0 0 1 48-8 24 24 0 0 1 48 8c0 30-48 60-48 60z" {...common} style={dash(p, 300)} />
        <path d="M60 98S12 68 12 38a24 24 0 0 1 48-8 24 24 0 0 1 48 8c0 30-48 60-48 60z" fill={GOLD} stroke="none" opacity={0.25 * interpolate(p, [0.7, 1], [0, 1], clamp)} />
      </svg>
    );
  }
  if (name === "stars") {
    const star = (cx: number, cy: number, r: number, k: number) => {
      const tw = 0.75 + 0.25 * Math.sin(t / 5 + k * 2);
      const s = interpolate(p, [k * 0.2, k * 0.2 + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) * tw;
      return (
        <path
          key={k}
          d={`M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}z`}
          fill={k === 0 ? GOLD_LIGHT : GOLD}
          transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}
        />
      );
    };
    return (
      <svg width={180} height={110} viewBox="0 0 180 110" style={glow}>
        {star(90, 55, 40, 0)}
        {star(40, 35, 18, 1)}
        {star(142, 40, 22, 2)}
        {star(135, 88, 12, 3)}
      </svg>
    );
  }
  if (name === "mosque") {
    return (
      <svg width={200} height={120} viewBox="0 0 200 120" style={glow}>
        {/* kubbe */}
        <path d="M60 100V78a40 40 0 0 1 80 0v22" {...common} style={dash(p, 200)} />
        <path d="M100 38v-12M95 22a6 6 0 1 0 8 0" {...common} style={dash(p, 40)} />
        {/* minareler */}
        <path d="M30 100V40l6-14 6 14v60M158 100V40l6-14 6 14v60" {...common} style={dash(p, 200)} />
        <path d="M30 56h12M158 56h12" {...common} style={dash(p, 30)} />
        {/* kapı ve zemin */}
        <path d="M90 100V86a10 10 0 0 1 20 0v14" {...common} style={dash(p, 60)} />
        <path d="M10 102h180" {...common} style={dash(p, 180)} />
      </svg>
    );
  }
  // crescent: hilal + yıldız
  return (
    <svg width={130} height={120} viewBox="0 0 130 120" style={glow}>
      <path d="M70 12a46 46 0 1 0 38 72A38 38 0 1 1 70 12z" {...common} style={dash(p, 260)} />
      <path
        d="M98 30l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"
        fill={GOLD_LIGHT}
        stroke="none"
        opacity={interpolate(p, [0.6, 1], [0, 1], clamp) * (0.8 + 0.2 * Math.sin(t / 5))}
      />
    </svg>
  );
};

/**
 * Geçiş yazısı (üstte, y ≈ 210–700: çocukların yüzleri kapanmaz): geçiş vuruşunda girer; satırlar vuruşlara göre gelir (kelime kelime, bulanıktan netliğe),
 * altın satırlar vuruşta nabız atar. Üstte çizilen animasyonlu ikon, arkada okunurluk için yumuşak koyu hale.
 * Sequence içinde yerel kare.
 */
export const TransitionText: React.FC<{ block: TextBlock }> = ({ block }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = block.to - block.from;
  const exitP = interpolate(frame, [dur - EXIT, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const inP = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const iconP = interpolate(frame, [0, 28], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lineP = interpolate(frame, [6, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const size = block.size;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, justifyContent: "flex-start", alignItems: "center", paddingTop: 210 }}>
      {/* okunurluk halesi */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 820px 460px at 50% 420px, rgba(0,0,0,0.62), rgba(0,0,0,0.3) 55%, transparent 80%)",
          opacity: inP * (1 - exitP),
        }}
      />
      {/* parıltı tozu */}
      {new Array(10).fill(0).map((_, i) => {
        const x = 140 + random(`tx${i}${block.from}`) * 800;
        const y = 680 - ((frame * (1 + random(`ts${i}`)) * 1.4 + random(`ty${i}${block.from}`) * 420) % 420);
        const s = 2 + random(`tr${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: GOLD_LIGHT,
              boxShadow: `0 0 ${s * 3}px ${GOLD}`,
              opacity: inP * (1 - exitP) * (0.3 + 0.5 * Math.abs(Math.sin(frame / (8 + i) + i))),
            }}
          />
        );
      })}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: size * 0.1,
          transform: `translateY(${-40 * exitP}px)`,
          opacity: 1 - exitP,
          filter: `blur(${10 * exitP}px)`,
        }}
      >
        <div style={{ marginBottom: 14, opacity: iconP, transform: `translateY(${(1 - iconP) * 20}px)` }}>
          <Icon name={block.icon} p={iconP} t={frame} />
        </div>
        {block.lines.map((ln, li) => {
          const start = Math.round(ln.at * BEAT_FRAMES);
          return (
            <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.26}px`, maxWidth: 1000 }}>
              {ln.t.toLocaleUpperCase("tr-TR").split(" ").map((w, wi) => {
                const st = start + wi * 3;
                const sp = spring({ frame: frame - st, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
                const op = interpolate(frame - st, [0, 7], [0, 1], clamp);
                const beat = ln.gold ? 1 + 0.035 * Math.max(0, Math.cos(((frame - st) / BEAT_FRAMES) * Math.PI * 2)) ** 8 : 1;
                return (
                  <span
                    key={wi}
                    style={{
                      display: "inline-block",
                      fontWeight: 900,
                      fontSize: ln.gold ? size * 1.06 : size,
                      lineHeight: 1.1,
                      letterSpacing: size * 0.01,
                      color: ln.gold ? GOLD : "#fff",
                      backgroundImage: ln.gold ? `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)` : undefined,
                      WebkitBackgroundClip: ln.gold ? "text" : undefined,
                      WebkitTextFillColor: ln.gold ? "transparent" : undefined,
                      filter: `blur(${(1 - op) * 12}px) drop-shadow(0 6px 18px rgba(0,0,0,0.8)) drop-shadow(0 2px 3px rgba(0,0,0,0.6))`,
                      opacity: op,
                      transform: `translateY(${(1 - sp) * 50}px) scale(${(0.9 + 0.1 * sp) * beat})`,
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 16,
            height: 5,
            width: 240 * lineP,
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
