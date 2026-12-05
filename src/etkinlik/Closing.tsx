import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";
import { BEAT_FRAMES as BT } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r = Math.round;

const LINES = ["Bu sabah biz buradaydık,", "safları çocuklarımız ve", "gençlerimiz doldurdu."];
const CTA = ["Şimdi sıra sende!"];
const BOLD = ["Bir sonraki sabah namazında", "seni de bekliyoruz!"];

/**
 * Kapanış: toplu fotoğraf önce tam ekran gelir, 1 ölçü sonra üstte çerçeveye küçülür;
 * davet metni vuruşlarla satır satır akar, en sonda imza. Sequence içinde yerel kare.
 * Logolar (LogoBar) en altta, y ≈ 1530–1710; metin bloğu onun üstünde biter.
 */
export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Tam ekran → çerçeve (B4 → B6)
  const shrink = interpolate(frame, [r(4 * BT), r(6 * BT)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fullW = 1920 * (4 / 3); // 2560: yükseklik ekranı doldurur
  const cardW = 1000;
  const w = fullW + (cardW - fullW) * shrink;
  const h = w * 0.75;
  const cardTop = 200;
  const top = (1920 - h) / 2 + (cardTop - (1920 - cardW * 0.75) / 2) * shrink;
  const zoomIn = interpolate(frame, [0, r(4 * BT)], [1.06, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const slow = interpolate(frame, [r(6 * BT), durationInFrames], [1.0, 1.05], clamp);
  const radius = 26 * shrink;

  const flash = interpolate(frame, [0, 10], [0.55, 0], clamp);
  const bgIn = shrink;

  // Metin girişleri (vuruşlarda)
  const at = (beat: number) => r(beat * BT);
  const lineStarts = [at(7), at(8), at(9)];
  const ctaStart = at(11);
  const boldStart = at(13);
  const sigStart = at(16);

  const word = (text: string, start: number, i: number, style: React.CSSProperties, key: string) => {
    const st = start + i * 2.5;
    const sp = spring({ frame: frame - st, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
    const op = interpolate(frame - st, [0, 7], [0, 1], clamp);
    return (
      <span
        key={key}
        style={{
          display: "inline-block",
          opacity: op,
          transform: `translateY(${(1 - sp) * 36}px)`,
          filter: `blur(${(1 - op) * 10}px)`,
          ...style,
        }}
      >
        {text}
      </span>
    );
  };
  const line = (text: string, start: number, style: React.CSSProperties, key: string) => (
    <div key={key} style={{ display: "flex", justifyContent: "center", gap: `0 ${(style.fontSize as number) * 0.27}px`, flexWrap: "wrap" }}>
      {text.split(" ").map((wd, i) => word(wd, start, i, style, `${key}-${i}`))}
    </div>
  );

  const ctaSp = spring({ frame: frame - ctaStart, fps, config: { damping: 10, stiffness: 170, mass: 0.6 } });
  const sigP = interpolate(frame, [sigStart, sigStart + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const beatPulse = (s: number) => 1 + 0.03 * Math.max(0, Math.cos(((frame - s) / BT) * Math.PI * 2)) ** 8;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, color: "#fff", backgroundColor: "#05060c" }}>
      {/* Bulanık arka plan */}
      <AbsoluteFill style={{ opacity: bgIn }}>
        <Img src={staticFile("media/etkinlik/hazir/grup_bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + 0.05 * shrink})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,18,0.35) 0%, rgba(5,7,18,0.55) 45%, rgba(4,5,12,0.88) 100%)" }} />
        <AbsoluteFill
          style={{ background: `radial-gradient(ellipse 900px 600px at 50% 560px, rgba(255,170,70,0.22), transparent 70%)` }}
        />
      </AbsoluteFill>

      {/* Altın toz */}
      {new Array(16).fill(0).map((_, i) => {
        const x = random(`cx${i}`) * 1080;
        const sp = 0.6 + random(`cs${i}`) * 1.2;
        const y = 1500 - ((frame * sp * 1.5 + random(`cy${i}`) * 1300) % 1300);
        const s = 2 + random(`cr${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(frame / 25 + i) * 14,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: GOLD_LIGHT,
              boxShadow: `0 0 ${s * 3}px ${GOLD}`,
              opacity: (0.3 + 0.5 * Math.abs(Math.sin(frame / (9 + i) + i))) * bgIn,
            }}
          />
        );
      })}

      {/* Toplu fotoğraf */}
      <div
        style={{
          position: "absolute",
          left: (1080 - w) / 2,
          top,
          width: w,
          height: h,
          borderRadius: radius,
          overflow: "hidden",
          boxShadow: `0 30px 80px rgba(0,0,0,${0.7 * shrink}), 0 0 0 ${4 * shrink}px rgba(245,192,74,${0.85 * shrink}), 0 0 50px rgba(245,192,74,${0.35 * shrink})`,
        }}
      >
        <Img
          src={staticFile("media/etkinlik/hazir/grup.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoomIn * slow})`, transformOrigin: "50% 60%" }}
        />
      </div>

      {/* Davet metni */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: cardTop + 750 + 54 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          {LINES.map((t, i) =>
            line(t, lineStarts[i], { fontSize: 50, fontWeight: 600, lineHeight: 1.22, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }, `l${i}`),
          )}
          <div
            style={{
              marginTop: 22,
              opacity: Math.min(1, ctaSp * 1.5),
              transform: `scale(${(0.6 + 0.4 * ctaSp) * beatPulse(ctaStart)})`,
              padding: "8px 34px 10px",
              borderRadius: 60,
              background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD} 60%, #E09A20)`,
              boxShadow: `0 10px 30px rgba(0,0,0,0.6), 0 0 30px rgba(245,192,74,0.5)`,
              color: "#1a1206",
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            {CTA[0].toLocaleUpperCase("tr-TR")}
          </div>
          <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            {BOLD.map((t, i) =>
              line(
                t.toLocaleUpperCase("tr-TR"),
                boldStart + i * r(BT),
                {
                  fontSize: 50,
                  fontWeight: 900,
                  lineHeight: 1.12,
                  color: i === 1 ? GOLD : "#fff",
                  backgroundImage: i === 1 ? `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)` : undefined,
                  WebkitBackgroundClip: i === 1 ? "text" : undefined,
                  WebkitTextFillColor: i === 1 ? "transparent" : undefined,
                  textShadow: i === 1 ? undefined : "0 4px 14px rgba(0,0,0,0.9)",
                },
                `b${i}`,
              ),
            )}
          </div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, opacity: sigP, transform: `translateY(${(1 - sigP) * 14}px)` }}>
            <div style={{ height: 3, width: 60 * sigP, background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: 5, color: GOLD_LIGHT, textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>
              RICÂLÜ’L-FECR · SABAHIN YİĞİTLERİ
            </span>
            <div style={{ height: 3, width: 60 * sigP, background: `linear-gradient(270deg, transparent, ${GOLD})` }} />
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#fff4e0", opacity: flash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
