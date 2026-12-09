import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";
import { CalendarIcon, PinIcon, SoupIcon } from "../reels/icons";
import { AlarmRowIcon } from "./Alarm";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NAVY = "#0f1a3a";
const PAPER = "#FFF8EA";

/**
 * Son bölüm: toplu fotoğraf net → bulanıklaşır; altın mühürlü zarf düşer, mühür vuruşta kırılır,
 * kapak açılır, davetiye kartı yukarı kayarak çıkar; bilgiler kartın üstüne vuruşlarla yazılır.
 * Sequence içinde yerel kare; vuruşlar yerel 0, 24, 48 … karelerdedir.
 */
export const EnvelopeFinale: React.FC<{ beat: number; bg: string }> = ({ beat: B, bg }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Zaman çizelgesi (vuruş cinsinden)
  const T = {
    blur: 2 * B,
    drop: 2 * B,
    sealPulse: 4 * B,
    sealBreak: 5 * B,
    rise: 6 * B,
    riseEnd: 8 * B,
    title: 8 * B,
    sub: 9 * B,
    rows: 10 * B,
    soup: 13 * B,
  };

  // Arka plan: toplu fotoğraf
  const blur = interpolate(frame, [T.blur, T.blur + B], [0, 12], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dark = interpolate(frame, [T.blur, T.blur + B], [0, 1], clamp);
  const push = interpolate(frame, [0, durationInFrames], [1.0, 1.08], clamp);

  // Zarf
  const ENV_W = 900;
  const ENV_H = 560;
  const ENV_Y = 900; // üst kenar
  const drop = spring({ frame: frame - T.drop, fps, config: { damping: 12, stiffness: 110, mass: 0.9 } });
  const envOut = interpolate(frame, [T.rise + 14, T.rise + 44], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const envY = ENV_Y + (1 - drop) * -1400 + envOut * 1700;
  const envVisible = frame >= T.drop && envOut < 1;
  const envRot = (1 - drop) * -10 + Math.sin(frame / 18) * 0.8 * (1 - envOut);

  // Mühür
  const sealPulse = frame >= T.sealPulse && frame < T.sealBreak ? 1 + 0.12 * Math.max(0, Math.cos(((frame - T.sealPulse) / B) * Math.PI * 2)) ** 6 : 1;
  const brk = interpolate(frame, [T.sealBreak, T.sealBreak + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const flap = interpolate(frame, [T.sealBreak + 2, T.sealBreak + 16], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const burst = interpolate(frame, [T.sealBreak, T.sealBreak + 20], [0, 1], clamp);

  // Kart
  const CARD_W = 860;
  const CARD_H = 1120;
  const CARD_FINAL_Y = 230;
  const rise = interpolate(frame, [T.rise, T.riseEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cardStartY = envY + 40;
  const cardY = cardStartY + (CARD_FINAL_Y - cardStartY) * rise;
  const cardScale = 0.96 + 0.04 * rise;
  // kart zarfın içindeyken zarfın alt kenarının altında görünmesin
  const clipBottom = rise < 1 && envOut < 1 ? Math.max(0, cardY + CARD_H - (envY + ENV_H - 10)) : 0;
  const cardGlow = interpolate(frame, [T.riseEnd - 10, T.riseEnd + 10], [0, 1], clamp);

  const appear = (st: number) => spring({ frame: frame - st, fps, config: { damping: 15, stiffness: 140, mass: 0.7 } });
  const pulse = (st: number) => (frame >= st ? 1 + 0.03 * Math.max(0, Math.cos(((frame - st) / B) * Math.PI * 2)) ** 8 : 1);

  const TITLE = "RICÂLÜ’L-FECR";
  const subP = interpolate(frame, [T.sub, T.sub + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shine = interpolate((frame - T.title - 20) % 90, [0, 36], [-30, 130], clamp);

  const rows = [
    { label: "TARİH", value: "12 Aralık Cumartesi", Icon: CalendarIcon },
    { label: "VAKİT", value: "Sabah Namazında", Icon: AlarmRowIcon },
    { label: "YER", value: "Şehitler Camii", Icon: PinIcon },
  ];
  const soupOpen = interpolate(frame, [T.soup, T.soup + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const soupTxt = interpolate(frame, [T.soup + 6, T.soup + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const flapEl = (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: ENV_W,
        height: ENV_H * 0.62,
        transformOrigin: "50% 0%",
        transform: `perspective(1600px) rotateX(${flap}deg)`,
        backfaceVisibility: "visible",
      }}
    >
      <svg width={ENV_W} height={ENV_H * 0.62} viewBox={`0 0 ${ENV_W} ${ENV_H * 0.62}`}>
        <defs>
          <linearGradient id="flapG" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={flap > 90 ? "#1b2a5c" : "#22356f"} />
            <stop offset="1" stopColor={flap > 90 ? "#121d42" : "#1a2a5a"} />
          </linearGradient>
        </defs>
        <path d={`M0 0H${ENV_W}L${ENV_W / 2} ${ENV_H * 0.6}Z`} fill="url(#flapG)" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </div>
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Arka plan: toplu fotoğraf (önce net) */}
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={staticFile(bg)}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${push * (1 + blur * 0.004)})`, filter: `blur(${blur}px)` }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,22,0.78), rgba(8,12,32,0.6) 45%, rgba(4,6,14,0.88))", opacity: dark }} />
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 900px 700px at 50% 820px, rgba(255,170,70,${0.28 * dark}), transparent 70%)` }}
      />

      {/* Altın toz */}
      {new Array(22).fill(0).map((_, i) => {
        const x = random(`ex${i}`) * 1080;
        const sp = 0.6 + random(`es${i}`) * 1.3;
        const y = 1700 - ((frame * sp * 1.6 + random(`ey${i}`) * 1600) % 1600);
        const s = 2 + random(`er${i}`) * 4;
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
              opacity: (0.3 + 0.5 * Math.abs(Math.sin(frame / (9 + i) + i))) * dark,
            }}
          />
        );
      })}

      {/* Zarf + kart */}
      <div
        style={{
          position: "absolute",
          left: (1080 - ENV_W) / 2,
          top: envY,
          width: ENV_W,
          height: ENV_H,
          transform: `rotate(${envRot}deg)`,
          opacity: (envVisible ? 1 : 0) * (1 - envOut * 0.6),
          filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.6))",
        }}
      >
        {/* zarf arkası */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(180deg, #16234d, #0e1736)", border: `4px solid ${GOLD}` }} />
        {/* kapak açıldıktan sonra kartın arkasında */}
        {flap > 90 ? flapEl : null}
      </div>

      {/* Kart (zarftan çıkar) */}
      <div
        style={{
          position: "absolute",
          left: (1080 - CARD_W) / 2,
          top: cardY,
          width: CARD_W,
          height: CARD_H,
          transform: `scale(${cardScale})`,
          transformOrigin: "50% 0%",
          clipPath: clipBottom > 0 ? `inset(0 0 ${clipBottom}px 0)` : undefined,
          opacity: frame >= T.sealBreak ? 1 : 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 28,
            background: `linear-gradient(180deg, ${PAPER} 0%, #FBEFD6 100%)`,
            boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${60 * cardGlow}px rgba(245,192,74,${0.45 * cardGlow})`,
          }}
        />
        {/* çift altın çerçeve + köşe süsleri */}
        <div style={{ position: "absolute", inset: 18, borderRadius: 20, border: `3px solid ${GOLD}` }} />
        <div style={{ position: "absolute", inset: 30, borderRadius: 14, border: `1.5px solid rgba(201,126,18,0.55)` }} />
        {[
          [44, 44, 0],
          [CARD_W - 44, 44, 90],
          [CARD_W - 44, CARD_H - 44, 180],
          [44, CARD_H - 44, 270],
        ].map(([x, y, r], i) => (
          <svg key={i} width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", left: x - 35, top: y - 35, transform: `rotate(${r}deg)` }}>
            <path d="M8 40Q8 8 40 8M16 40Q16 16 40 16" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
            <circle cx="12" cy="12" r="4" fill={GOLD} />
          </svg>
        ))}

        {/* İçerik */}
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 10 }}>
          {/* hilal + başlık */}
          {(() => {
            const p = appear(T.title);
            return (
              <svg width={110} height={86} viewBox="0 0 90 70" style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                <path d="M50 6a30 30 0 1 0 24 48A25 25 0 1 1 50 6z" fill={GOLD} />
                <path d="M70 18l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#C97E12" />
              </svg>
            );
          })()}
          <div style={{ position: "relative", display: "flex", justifyContent: "center", overflow: "hidden", padding: "6px 4px 2px", marginTop: 8, maxWidth: 800 }}>
            {TITLE.split("").map((ch, i) => {
              const sp = spring({ frame: frame - T.title - i * 1.6, fps, config: { damping: 15, stiffness: 170, mass: 0.6 } });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    fontWeight: 900,
                    fontSize: 80,
                    lineHeight: 1.08,
                    letterSpacing: 1,
                    color: NAVY,
                    transform: `translateY(${(1 - sp) * 110}%)`,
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
                background: `linear-gradient(100deg, transparent ${shine - 15}%, rgba(245,192,74,0.55) ${shine}%, transparent ${shine + 15}%)`,
                mixBlendMode: "screen",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10, opacity: subP }}>
            <div style={{ height: 3, width: 56 * subP, background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
            <span style={{ fontWeight: 800, fontSize: 42, letterSpacing: 4 + 4 * subP, color: "#B07A12" }}>SABAHIN YİĞİTLERİ</span>
            <div style={{ height: 3, width: 56 * subP, background: `linear-gradient(270deg, transparent, ${GOLD})` }} />
          </div>
          {/* süs ayracı */}
          <svg width={300} height={30} viewBox="0 0 300 30" style={{ marginTop: 26, opacity: subP }}>
            <path d={`M10 15H${10 + 120 * subP}M290 15H${290 - 120 * subP}`} stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" />
            <path d="M150 3l7 12-7 12-7-12z" fill={GOLD} />
          </svg>

          {/* Bilgi satırları */}
          <div style={{ display: "flex", flexDirection: "column", gap: 34, marginTop: 40, width: 700 }}>
            {rows.map((r, i) => {
              const st = T.rows + i * B;
              const sp = appear(st);
              const iconP = interpolate(frame, [st + 2, st + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
              const ink = interpolate(frame, [st + 4, st + 22], [0, 100], clamp);
              return (
                <div
                  key={r.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 28,
                    opacity: Math.min(1, sp * 1.4),
                    transform: `translateX(${(1 - sp) * (i % 2 === 0 ? -80 : 80)}px) scale(${pulse(st)})`,
                  }}
                >
                  <div
                    style={{
                      width: 108,
                      height: 108,
                      flexShrink: 0,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: `linear-gradient(145deg, ${GOLD_LIGHT}, ${GOLD} 55%, #E0901C)`,
                      boxShadow: "0 8px 22px rgba(201,126,18,0.4)",
                      transform: `scale(${0.6 + 0.4 * iconP}) rotate(${(1 - iconP) * -30}deg)`,
                    }}
                  >
                    <r.Icon size={60} progress={iconP} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: 5, color: "#B07A12" }}>{r.label}</div>
                    <div
                      style={{
                        fontWeight: 900,
                        fontSize: 56,
                        lineHeight: 1.1,
                        color: NAVY,
                        clipPath: `inset(0 ${100 - ink}% 0 0)`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Çorba notu */}
          <div
            style={{
              marginTop: 56,
              width: 750,
              padding: "18px 26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${NAVY}, #1d2c5e, ${NAVY})`,
              border: `2.5px solid ${GOLD}`,
              boxShadow: `0 0 ${24 * soupOpen}px rgba(245,192,74,${0.45 * soupOpen})`,
              clipPath: `inset(0 ${50 * (1 - soupOpen)}% round 999px)`,
              opacity: soupOpen > 0 ? 1 : 0,
              transform: `scale(${pulse(T.soup)})`,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(145deg, ${GOLD_LIGHT}, ${GOLD} 55%, #E0901C)`,
                opacity: soupTxt,
                flexShrink: 0,
              }}
            >
              <SoupIcon size={42} progress={soupTxt} t={frame} />
            </div>
            <div style={{ fontWeight: 700, fontSize: 27, color: "#fff", whiteSpace: "nowrap", opacity: soupTxt }}>
              Namaz sonrası <span style={{ color: GOLD, fontWeight: 800 }}>çorba ikramımız</span> olacaktır
            </div>
          </div>
        </div>
      </div>

      {/* Zarf ön cebi + kapalı kapak + mühür (kartın önünde) */}
      <div
        style={{
          position: "absolute",
          left: (1080 - ENV_W) / 2,
          top: envY,
          width: ENV_W,
          height: ENV_H,
          transform: `rotate(${envRot}deg)`,
          opacity: (envVisible ? 1 : 0) * (1 - envOut * 0.6),
        }}
      >
        <svg width={ENV_W} height={ENV_H} viewBox={`0 0 ${ENV_W} ${ENV_H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="pocketG" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1f3068" />
              <stop offset="1" stopColor="#111b40" />
            </linearGradient>
          </defs>
          {/* yan ve alt üçgenler (cep) */}
          <path d={`M0 0L${ENV_W * 0.5} ${ENV_H * 0.56}L${ENV_W} 0V${ENV_H}H0Z`} fill="url(#pocketG)" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M0 ${ENV_H}L${ENV_W * 0.5} ${ENV_H * 0.52}L${ENV_W} ${ENV_H}`} fill="none" stroke="rgba(245,192,74,0.6)" strokeWidth={3} />
        </svg>
        {flap <= 90 ? flapEl : null}
        {/* Mühür: vuruşta kırılır, iki parçaya ayrılıp düşer */}
        {[-1, 1].map((side) => (
          <div
            key={side}
            style={{
              position: "absolute",
              left: ENV_W / 2 - 62,
              top: ENV_H * 0.6 - 62,
              width: 124,
              height: 124,
              clipPath: side < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
              transform: `translate(${side * brk * 160}px, ${brk * brk * 500}px) rotate(${side * brk * 60}deg) scale(${sealPulse})`,
              opacity: 1 - brk,
            }}
          >
            <svg width={124} height={124} viewBox="0 0 124 124">
              <defs>
                <radialGradient id={`seal${side}`} cx="0.4" cy="0.35" r="0.7">
                  <stop offset="0" stopColor="#E23B3B" />
                  <stop offset="0.6" stopColor="#A3161E" />
                  <stop offset="1" stopColor="#6E0D12" />
                </radialGradient>
              </defs>
              <path
                d="M62 4l10 8 13-2 6 12 12 6-2 13 8 10-8 10 2 13-12 6-6 12-13-2-10 8-10-8-13 2-6-12-12-6 2-13-8-10 8-10-2-13 12-6 6-12 13 2z"
                fill={`url(#seal${side})`}
              />
              <circle cx="62" cy="62" r="34" fill="none" stroke={GOLD} strokeWidth={4} />
              <path d="M66 40a22 22 0 1 0 16 34A18 18 0 1 1 66 40z" fill={GOLD_LIGHT} />
            </svg>
          </div>
        ))}
        {/* kırılma parıltısı */}
        {burst > 0 && burst < 1
          ? new Array(14).fill(0).map((_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const d = 40 + burst * 260;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: ENV_W / 2 + Math.cos(a) * d - 5,
                    top: ENV_H * 0.6 + Math.sin(a) * d - 5,
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: GOLD_LIGHT,
                    boxShadow: `0 0 18px ${GOLD}`,
                    opacity: 1 - burst,
                  }}
                />
              );
            })
          : null}
      </div>
    </AbsoluteFill>
  );
};
