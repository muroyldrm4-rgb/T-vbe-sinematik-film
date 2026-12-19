import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { LogoBar } from "../reels/LogoBar";
import { FONT_FAMILY, ensureFonts } from "../reels/fonts";
import { SeriesTitle } from "../etkinlik3/HatiraReels";
import { SES_SEVIYE } from "./sesSeviye";

ensureFonts();

/**
 * 4. Reels — 19 Aralık hatırası, 40 sn. Az görüntü → ağır çekim.
 * Şafak → saf → çorba → çıkış → gencin sesi → toplu fotoğraf + "Her Cumartesi sabah namazında buluşalım!"
 * Müzik: "İbrahim Gibi" — 107 BPM (vuruş 16.82 kare), güçlü vuruş videonun 14.7. karesinde.
 */
export const HATIRA19_DURATION = 1200;
const BT = (30 * 60) / 107;
const PH = 0.491 * 30;
const b = (k: number) => Math.round(PH + k * BT);
const lb = (k: number) => Math.round(k * BT);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const M = "media/etkinlik4/hazir/";

type Cut = "fade" | "punch" | "whip" | "leak";
const SHOTS: { from: number; to: number; src: string; cut: Cut }[] = [
  { from: 0, to: b(9), src: M + "c1.mp4", cut: "fade" }, // şafak, tabela
  { from: b(9), to: b(18), src: M + "c2.mp4", cut: "leak" }, // saf
  { from: b(18), to: b(27), src: M + "c3.mp4", cut: "whip" },
  { from: b(27), to: b(37), src: M + "c4.mp4", cut: "punch" }, // çorba (müzik burada açılır)
  { from: b(37), to: b(49), src: M + "c5.mp4", cut: "whip" }, // çıkış
];
const VOICE_AT = b(49);
const CLOSE_AT = b(59);
const CUTS: { at: number; type: Cut }[] = [...SHOTS.slice(1).map((s) => ({ at: s.from, type: s.cut })), { at: VOICE_AT, type: "leak" }, { at: CLOSE_AT, type: "punch" }];

const cutFx = (frame: number) => {
  let scale = 0, blur = 0, flash = 0, whipX = 0, whipBlur = 0, leak = 0;
  for (const c of CUTS) {
    const d = frame - c.at;
    if (c.type === "whip") {
      if (d >= -7 && d < 0) {
        const p = interpolate(d, [-7, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        whipX -= 520 * p;
        whipBlur += 60 * p;
      } else if (d >= 0 && d < 9) {
        const p = interpolate(d, [0, 9], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
        whipX += 520 * p;
        whipBlur += 60 * p;
      }
      continue;
    }
    const strong = Math.round((c.at - PH) / BT) % 4 === 0;
    if (d >= -6 && d < 0) {
      const p = interpolate(d, [-6, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      scale += 0.05 * p;
      blur += 5 * p;
    } else if (d >= 0 && d < 14) {
      const p = interpolate(d, [0, 14], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      scale += 0.06 * p;
      blur += 5 * p;
      flash += interpolate(d, [0, 8], [strong ? 0.42 : 0.24, 0], clamp);
    }
    if (c.type === "leak" && d >= -10 && d < 26) leak = Math.max(leak, interpolate(d, [-10, 0, 26], [0, 1, 0], clamp));
  }
  return { scale, blur, flash, whipX, whipBlur, leak };
};

const Clip: React.FC<{ src: string; len: number; zoom?: [number, number] }> = ({ src, len, zoom = [1.0, 1.06] }) => {
  const frame = useCurrentFrame();
  const kb = interpolate(frame, [0, len], zoom, clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${kb})` }}>
      <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

/** Gencin sesi: bulanık arka plan üzerinde altın çerçeveli kart + sesine göre oynayan dalga çubukları */
const VoiceCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110, mass: 0.8 } });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 1.04], clamp);
  const W = 780, H = 1160, top = 290;
  const slow = interpolate(frame, [0, durationInFrames], [1.02, 1.1], clamp);
  const lvl = (f: number) => SES_SEVIYE[Math.max(0, Math.min(SES_SEVIYE.length - 1, f))] ?? 0;
  const ring = 0.5 + 0.5 * lvl(frame);
  const video = <OffthreadVideo src={staticFile(M + "c6.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c" }}>
      <AbsoluteFill style={{ filter: "blur(36px) brightness(0.45) saturate(1.2)", transform: "scale(1.2)" }}>{video}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 48%, rgba(255,180,90,0.28), transparent 70%)" }} />
      <div
        style={{
          position: "absolute",
          left: (1080 - W) / 2,
          top,
          width: W,
          height: H,
          borderRadius: 34,
          overflow: "hidden",
          transform: `scale(${(0.82 + 0.18 * enter) * exit}) rotate(${(1 - enter) * -4}deg)`,
          opacity: Math.min(1, enter * 1.6),
          boxShadow: `0 0 0 4px ${GOLD}, 0 0 ${30 + 40 * ring}px rgba(245,192,74,${0.25 + 0.35 * ring}), 0 40px 90px rgba(0,0,0,0.8)`,
        }}
      >
        <AbsoluteFill style={{ transform: `scale(${slow})` }}>{video}</AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 62%, rgba(0,0,0,0.65) 100%)" }} />
        {/* ses dalgası */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center", alignItems: "center", gap: 9, height: 110 }}>
          {new Array(23).fill(0).map((_, i) => {
            const c = Math.abs(i - 11);
            const v = lvl(frame - c);
            const h = 10 + 96 * v * (1 - c / 15) * (0.75 + 0.25 * Math.sin(frame / 2.3 + i * 1.7));
            return <div key={i} style={{ width: 10, height: Math.max(8, h), borderRadius: 6, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})`, boxShadow: `0 0 12px rgba(245,192,74,0.6)`, opacity: enter }} />;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Kapanış: dikey toplu fotoğraf tam genişlikte; zemin (boş taş) üstünde tek cümle */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 100, mass: 0.9 } });
  const slow = interpolate(frame, [0, durationInFrames], [1.0, 1.06], clamp);
  const words: { t: string; line: 0 | 1 | 2 }[] = [
    { t: "Her", line: 0 },
    { t: "Cumartesi", line: 0 },
    { t: "sabah", line: 1 },
    { t: "namazında", line: 1 },
    { t: "buluşalım!", line: 2 },
  ];
  const word = (w: { t: string; line: 0 | 1 | 2 }, i: number) => {
    const st = lb(2) + lb(0.5) * i;
    const sp = spring({ frame: frame - st, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
    const op = interpolate(frame - st, [0, 7], [0, 1], clamp);
    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          opacity: op,
          transform: `translateY(${(1 - sp) * 40}px)`,
          filter: `blur(${(1 - op) * 10}px)`,
          color: w.line > 0 ? GOLD : "#fff",
          textShadow: "0 0 24px rgba(0,0,0,0.9), 0 4px 14px rgba(0,0,0,0.9)",
        }}
      >
        {w.t}
      </span>
    );
  };
  const lineOf = (l: 0 | 1 | 2, size: number) => (
    <div style={{ display: "flex", justifyContent: "center", gap: `0 ${size * 0.27}px`, fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>
      {words.map((w, i) => (w.line === l ? word(w, i) : null))}
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", fontFamily: FONT_FAMILY }}>
      <Img src={staticFile(M + "grup_bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 0, top: 160, width: 1080, height: 1440, overflow: "hidden", transform: `scale(${1.15 - 0.15 * enter})`, opacity: enter }}>
        <Img src={staticFile(M + "grup.jpg")} style={{ width: "100%", height: "100%", transform: `scale(${slow})`, transformOrigin: "50% 40%" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,12,0.75) 0%, transparent 14%, transparent 64%, rgba(5,6,12,0.55) 82%, rgba(5,6,12,0.95) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210 }}>
        {lineOf(0, 62)}
        {lineOf(1, 74)}
        {lineOf(2, 92)}
      </div>
    </AbsoluteFill>
  );
};

export const Hatira19: React.FC = () => {
  const frame = useCurrentFrame();
  const { scale, blur, flash, whipX, whipBlur, leak } = cutFx(frame);
  const fadeIn = interpolate(frame, [0, 24], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const fadeOut = interpolate(frame, [HATIRA19_DURATION - 20, HATIRA19_DURATION - 1], [0, 1], clamp);
  const ambient = frame < CLOSE_AT ? 0.1 + 0.07 * Math.sin(frame / 40) : 0;
  const ambX = 50 + 40 * Math.sin(frame / 70);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whipBlur19" x="-10%" y="0%" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${whipBlur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translateX(${whipX}px) scale(${1 + scale + (whipBlur > 0 ? 0.04 : 0)})`,
          filter: `${whipBlur > 0.5 ? "url(#whipBlur19) " : ""}blur(${blur}px)`,
        }}
      >
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
            <Clip src={s.src} len={s.to - s.from} zoom={i === 0 ? [1.12, 1.0] : [1.0, 1.06]} />
          </Sequence>
        ))}
        <Sequence from={VOICE_AT} durationInFrames={CLOSE_AT - VOICE_AT} layout="none">
          <VoiceCard />
        </Sequence>
        <Sequence from={CLOSE_AT} layout="none">
          <Closing />
        </Sequence>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.2) 0%, transparent 16%, transparent 70%, rgba(0,0,0,0.3) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 700px 900px at ${ambX}% -5%, rgba(255,170,80,0.9), transparent 70%)`, opacity: ambient, mixBlendMode: "screen" }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${100 + leak * 40}deg, transparent ${10 + 60 * (1 - leak)}%, rgba(255,150,60,0.85) ${40 + 30 * (1 - leak)}%, rgba(255,220,160,0.9) ${55 + 20 * (1 - leak)}%, transparent 95%)`,
          opacity: leak * 0.7,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,236,200,1), rgba(255,190,110,0.6) 50%, rgba(255,160,80,0) 80%)", opacity: flash, mixBlendMode: "screen" }} />

      <SeriesTitle />
      <LogoBar />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fadeIn, fadeOut) }} />

      {/* Müzik baştan sona kesintisiz; genç konuşurken kısılır */}
      <Audio
        src={staticFile("media/etkinlik4/muzik.wav")}
        volume={(f) =>
          0.55 *
          interpolate(f, [0, 6], [0, 1], clamp) *
          interpolate(f, [VOICE_AT - 8, VOICE_AT + 4, CLOSE_AT - 6, CLOSE_AT + 10], [1, 0.2, 0.2, 1], clamp) *
          interpolate(f, [HATIRA19_DURATION - 50, HATIRA19_DURATION - 1], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) })
        }
      />
      <Sequence from={VOICE_AT} durationInFrames={CLOSE_AT - VOICE_AT}>
        <Audio src={staticFile("media/etkinlik4/ses.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};
