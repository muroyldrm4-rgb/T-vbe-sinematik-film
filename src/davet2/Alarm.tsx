import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { FONT_FAMILY } from "../reels/fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Klasik iki zilli çalar saat (akrep 6, yelkovan 12 → 06:00). `ring` 0–1 çalma şiddeti. */
export const AlarmClock: React.FC<{ size: number; ring: number; t: number; progress?: number; mono?: boolean }> = ({
  size,
  ring,
  t,
  progress = 1,
  mono = false,
}) => {
  const shake = ring * Math.sin(t * 2.6) * 7; // derece
  const bellL = ring * Math.sin(t * 3.4) * 14;
  const bellR = ring * Math.sin(t * 3.4 + Math.PI) * 14;
  const hammer = ring * Math.sin(t * 3.4) * 18;
  const ink = mono ? "#1a1206" : "#2a1a05";
  const gid = `ag${mono ? "m" : "c"}`;
  const dash = (len: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - progress) });
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" style={{ overflow: "visible", transform: `rotate(${shake}deg)` }}>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={GOLD_LIGHT} />
          <stop offset="0.55" stopColor={GOLD} />
          <stop offset="1" stopColor="#C97E12" />
        </linearGradient>
      </defs>
      {/* ayaklar */}
      <path d="M70 200l-18 26M170 200l18 26" stroke={mono ? ink : `url(#${gid})`} strokeWidth={12} strokeLinecap="round" style={dash(40)} />
      {/* ziller */}
      <g transform={`rotate(${bellL} 62 52)`}>
        <path d="M30 70a42 42 0 0 1 66-42z" fill={mono ? "none" : `url(#${gid})`} stroke={mono ? ink : "none"} strokeWidth={8} strokeLinejoin="round" style={mono ? dash(140) : undefined} />
      </g>
      <g transform={`rotate(${bellR} 178 52)`}>
        <path d="M210 70a42 42 0 0 0-66-42z" fill={mono ? "none" : `url(#${gid})`} stroke={mono ? ink : "none"} strokeWidth={8} strokeLinejoin="round" style={mono ? dash(140) : undefined} />
      </g>
      {/* tokmak */}
      <g transform={`rotate(${hammer} 120 40)`}>
        <path d="M120 40V18" stroke={mono ? ink : GOLD} strokeWidth={7} strokeLinecap="round" />
        <circle cx="120" cy="14" r="8" fill={mono ? ink : GOLD_LIGHT} />
      </g>
      {/* gövde */}
      <circle cx="120" cy="130" r="92" fill={mono ? "none" : `url(#${gid})`} stroke={mono ? ink : "none"} strokeWidth={9} style={mono ? dash(580) : undefined} />
      {!mono && <circle cx="120" cy="130" r="76" fill="#FFF8EA" />}
      {!mono && <circle cx="120" cy="130" r="76" fill="none" stroke="rgba(150,95,10,0.35)" strokeWidth={4} />}
      {/* saat çizgileri */}
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 58 : 64;
        return (
          <line
            key={i}
            x1={120 + Math.sin(a) * r1}
            y1={130 - Math.cos(a) * r1}
            x2={120 + Math.sin(a) * 70}
            y2={130 - Math.cos(a) * 70}
            stroke={ink}
            strokeWidth={i % 3 === 0 ? 6 : 3}
            strokeLinecap="round"
            opacity={mono ? progress : 1}
          />
        );
      })}
      {/* akrep: 6, yelkovan: 12 */}
      <line x1="120" y1="130" x2="120" y2="172" stroke={ink} strokeWidth={9} strokeLinecap="round" opacity={mono ? progress : 1} />
      <line x1="120" y1="130" x2="120" y2="74" stroke={mono ? ink : "#B5121B"} strokeWidth={6} strokeLinecap="round" opacity={mono ? progress : 1} />
      <circle cx="120" cy="130" r="8" fill={ink} opacity={mono ? progress : 1} />
    </svg>
  );
};

/** Bilgi satırı ikonu: küçük çalar saat, sürekli hafif çalar (useCurrentFrame ile) */
export const AlarmRowIcon: React.FC<{ size?: number; progress?: number }> = ({ size = 48, progress = 1 }) => {
  const frame = useCurrentFrame();
  const ring = progress * (0.6 + 0.4 * Math.max(0, Math.sin(frame / 7)));
  return <AlarmClock size={size} ring={ring} t={frame} progress={progress} mono />;
};

/**
 * Giriş (0 → ~5.7 sn): karanlıkta altın çalar saat vuruşlarla çalar.
 * "CUMARTESİ SABAHI…" harf harf → güçlü vuruşta (switchAt) "ALARMINI KUR!" → saat kameraya doğru uçar (outAt).
 */
export const AlarmIntro: React.FC<{ beat: number; phase: number; switchAt: number; outAt: number }> = ({ beat, phase, switchAt, outAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 120, mass: 0.8 } });
  // Çalma: her vuruşta güçlenir
  const k = (frame - phase) / beat;
  const onBeat = Math.exp(-(k - Math.floor(k)) * 4);
  const ring = interpolate(frame, [8, 18], [0, 1], clamp) * (0.55 + 0.45 * onBeat);
  const jump = spring({ frame: frame - switchAt, fps, config: { damping: 9, stiffness: 200, mass: 0.6 } });
  const jumpY = frame >= switchAt ? -60 * Math.sin(Math.min(1, (frame - switchAt) / 10) * Math.PI) : 0;

  // Çıkış: kameraya doğru uçuş
  const out = interpolate(frame, [outAt - 16, outAt], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });

  // Yazı 1: harf harf
  const T1 = "CUMARTESİ SABAHI…";
  const t1Exit = interpolate(frame, [switchAt - 6, switchAt + 2], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  // Yazı 2
  const T2 = "ALARMINI KUR!";
  const t2 = spring({ frame: frame - switchAt, fps, config: { damping: 10, stiffness: 180, mass: 0.6 } });
  const pulse = frame >= switchAt ? 1 + 0.06 * onBeat : 1;

  // Titreşim çizgileri
  const waves = [0, 1, 2].map((i) => {
    const ph = ((frame / 10 + i / 3) % 1 + 1) % 1;
    return { r: 260 + ph * 150, o: (1 - ph) * ring };
  });

  const dawn = interpolate(frame, [0, outAt], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, opacity: 1 - out * 0.9 }}>
      {/* gece → şafak arka planı */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #050816 0%, #0b1230 55%, #1b1a3a 80%, #2a1d2c 100%)" }} />
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 1000px 520px at 50% 1900px, rgba(255,150,60,${0.45 * dawn}), transparent 70%)` }}
      />
      {/* yıldızlar */}
      {new Array(40).fill(0).map((_, i) => {
        const s = 2 + random(`as${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`ax${i}`) * 1080,
              top: random(`ay${i}`) * 1300,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 ${s * 3}px ${GOLD_LIGHT}`,
              opacity: (0.25 + 0.7 * Math.abs(Math.sin(frame / (7 + (i % 6)) + i))) * (1 - dawn * 0.5),
            }}
          />
        );
      })}

      {/* saat + dalgalar */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 720,
          transform: `translate(-50%, -50%) translateY(${(1 - appear) * 300 + jumpY}px) scale(${(0.4 + 0.6 * appear) * (1 + out * 3.5) * (1 + 0.08 * jump * (1 - Math.min(1, (frame - switchAt) / 12)))})`,
          filter: `blur(${out * 14}px) drop-shadow(0 30px 60px rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(245,192,74,${0.35 * ring}))`,
          opacity: Math.min(1, appear * 1.4),
        }}
      >
        <svg width={900} height={900} viewBox="-450 -450 900 900" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -450, marginTop: -450, overflow: "visible" }}>
          {waves.map((w, i) =>
            [0, 1].map((side) => {
              const a0 = side === 0 ? (150 * Math.PI) / 180 : (-30 * Math.PI) / 180;
              const a1 = side === 0 ? (210 * Math.PI) / 180 : (30 * Math.PI) / 180;
              const x0 = Math.cos(a0) * w.r;
              const y0 = Math.sin(a0) * w.r + 30;
              const x1 = Math.cos(a1) * w.r;
              const y1 = Math.sin(a1) * w.r + 30;
              return (
                <path
                  key={`${i}-${side}`}
                  d={`M${x0} ${y0}A${w.r} ${w.r} 0 0 ${side === 0 ? 1 : 1} ${x1} ${y1}`}
                  fill="none"
                  stroke={GOLD}
                  strokeWidth={9}
                  strokeLinecap="round"
                  opacity={0.75 * w.o}
                />
              );
            }),
          )}
        </svg>
        <AlarmClock size={460} ring={ring} t={frame} />
      </div>

      {/* Yazılar */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1080 }}>
        {frame < switchAt + 2 && (
          <div style={{ display: "flex", opacity: 1 - t1Exit, transform: `translateY(${-40 * t1Exit}px)`, filter: `blur(${8 * t1Exit}px)` }}>
            {T1.split("").map((ch, i) => {
              const st = 16 + i * 2;
              const sp = spring({ frame: frame - st, fps, config: { damping: 15, stiffness: 170, mass: 0.6 } });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    whiteSpace: "pre",
                    fontWeight: 900,
                    fontSize: 74,
                    color: "#fff",
                    letterSpacing: 2,
                    transform: `translateY(${(1 - sp) * 60}px)`,
                    opacity: Math.min(1, sp * 1.5),
                    textShadow: "0 6px 20px rgba(0,0,0,0.7)",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        )}
        {frame >= switchAt && (
          <div
            style={{
              fontWeight: 900,
              fontSize: 112,
              whiteSpace: "nowrap",
              textAlign: "center",
              letterSpacing: 2,
              lineHeight: 1.05,
              backgroundImage: `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #E09A20 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: `drop-shadow(0 8px 24px rgba(0,0,0,0.7)) blur(${out * 10}px)`,
              transform: `scale(${(0.5 + 0.5 * t2) * pulse * (1 + out * 0.6)})`,
              opacity: Math.min(1, t2 * 1.5) * (1 - out),
            }}
          >
            {T2}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
