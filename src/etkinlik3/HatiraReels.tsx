import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { LogoBar } from "../reels/LogoBar";
import { FONT_FAMILY, ensureFonts } from "../reels/fonts";

ensureFonts();

/**
 * 3. Reels — 12 Aralık etkinliği hatırası (yazısız; yalnızca kapanışta tek cümle).
 * Toplu fotoğrafla açılır ("geri sarma" ile sabaha döner), toplu fotoğrafla kapanır.
 * Müzik: Ömer Karaoğlu "Lâ İlâhe İllallah" — 105 BPM, vuruş = 17.14 kare; kesmeler vuruşlarda.
 */
export const HATIRA_DURATION = 1500; // 50 sn
const BT = (30 * 60) / 105;
/** Müzik kaydın en başından başlar; ilk vuruş 0.365 sn'de (≈11. kare) */
const PH = 0.365 * 30;
const b = (k: number) => Math.round(PH + k * BT);
/** Sequence içi (yerel) vuruş */
const lb = (k: number) => Math.round(k * BT);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const M = "media/etkinlik3/hazir/";

type Cut = "punch" | "whip" | "leak";
type Shot = { from: number; to: number; cut: Cut } & ({ kind: "video"; src: string } | { kind: "photo"; src: string; move: "down" | "left" | "right" });

const OPEN_END = b(8);
const VOICE_AT = b(70);
const CLOSE_AT = b(76);

const SHOTS: Shot[] = [
  // Caminin içi
  { from: b(8), to: b(14), cut: "punch", kind: "photo", src: M + "f6016.jpg", move: "down" },
  { from: b(14), to: b(18), cut: "whip", kind: "video", src: M + "c01.mp4" },
  { from: b(18), to: b(22), cut: "punch", kind: "video", src: M + "c02.mp4" },
  { from: b(22), to: b(26), cut: "whip", kind: "video", src: M + "c03.mp4" },
  // Bekleyiş
  { from: b(26), to: b(32), cut: "leak", kind: "video", src: M + "c04.mp4" },
  { from: b(32), to: b(36), cut: "punch", kind: "photo", src: M + "f5996.jpg", move: "left" },
  // Saf / namaz
  { from: b(36), to: b(42), cut: "leak", kind: "video", src: M + "c05.mp4" },
  { from: b(42), to: b(48), cut: "whip", kind: "video", src: M + "c06.mp4" },
  { from: b(48), to: b(54), cut: "punch", kind: "video", src: M + "c07.mp4" },
  { from: b(54), to: b(62), cut: "whip", kind: "video", src: M + "c08.mp4" },
  // Çorba dağıtımı (kısa)
  { from: b(62), to: b(66), cut: "leak", kind: "video", src: M + "c09.mp4" },
  { from: b(66), to: b(70), cut: "punch", kind: "photo", src: M + "f6023.jpg", move: "right" },
  // Çocuğun daveti (sesli)
  { from: VOICE_AT, to: CLOSE_AT, cut: "leak", kind: "video", src: M + "c10.mp4" },
];

const CUTS: { at: number; type: Cut }[] = [...SHOTS.map((s) => ({ at: s.from, type: s.cut })), { at: CLOSE_AT, type: "punch" }];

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
    const strong = Math.round((c.at - PH) / BT) % 4 === 3;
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

const PhotoKB: React.FC<{ src: string; move: "down" | "left" | "right"; len: number }> = ({ src, move, len }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const tf =
    move === "down"
      ? `translateY(${170 - 340 * t}px) scale(${1.0 + 0.05 * t})`
      : `translateX(${(move === "left" ? 1 : -1) * (50 - 100 * t)}px) scale(${1.03 + 0.06 * t})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: -108, top: -192, width: 1296, height: 2304, transform: tf }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot; len: number }> = ({ shot, len }) => {
  const frame = useCurrentFrame();
  if (shot.kind === "photo") return <PhotoKB src={shot.src} move={shot.move} len={len} />;
  const kb = interpolate(frame, [0, len], [1.0, 1.05], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${kb})` }}>
      <OffthreadVideo src={staticFile(shot.src)} muted style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

/** Toplu fotoğraf kartı (yatay, 4:3) */
const GroupCard: React.FC<{ src: string; top: number; style?: React.CSSProperties; inner?: number }> = ({ src, top, style, inner = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      top,
      width: 1000,
      height: 750,
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: "0 0 0 3px rgba(255,227,160,0.55), 0 30px 80px rgba(0,0,0,0.75)",
      ...style,
    }}
  >
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${inner})` }} />
  </div>
);

/** Açılış: toplu fotoğraf → "geri sarma" (VHS titreşimi, RGB kayması, tarama çizgileri) ile sabaha dönüş */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 90, mass: 0.9 } });
  const rw = interpolate(frame, [b(5), OPEN_END], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const step = Math.floor(frame / 2);
  const jitter = rw > 0 ? (random(`j${step}`) - 0.5) * 46 * rw : 0;
  const zoom = 1 + 2.6 * rw ** 3;
  const split = 26 * rw;
  const band = ((frame * 37) % 2300) - 200;
  const slow = interpolate(frame, [0, OPEN_END], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="rgbSplit" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
          <feOffset in="r" dx={split} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bl" />
          <feOffset in="bl" dx={-split} result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${jitter}px) scale(${zoom})`, filter: rw > 0.02 ? `url(#rgbSplit) saturate(${1 - 0.5 * rw}) contrast(${1 + 0.35 * rw})` : undefined }}>
        <Img src={staticFile(M + "grup6002_bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 * slow})` }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 42%, rgba(255,190,110,0.22), transparent 70%)" }} />
        <GroupCard
          src={M + "grup6002.jpg"}
          top={460}
          inner={slow}
          style={{ transform: `scale(${1.12 - 0.12 * enter}) rotate(${-1.5 * enter}deg)`, opacity: enter }}
        />
      </AbsoluteFill>
      {/* Tarama çizgileri + kayan parazit bandı */}
      <AbsoluteFill
        style={{
          opacity: 0.55 * rw,
          background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 2px, transparent 2px, transparent 6px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: band,
          width: 1080,
          height: 120,
          opacity: 0.6 * rw,
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.55) 45%, rgba(255,255,255,0.2) 60%, transparent)",
          filter: "blur(6px)",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(frame, [OPEN_END - 5, OPEN_END], [0, 0.85], clamp) }} />
    </AbsoluteFill>
  );
};

/** Kapanış: toplu fotoğraf flaşla gelir, altında tek cümle (kelime kelime, vuruşlarla) */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 120, mass: 0.8 } });
  const slow = interpolate(frame, [0, durationInFrames], [1.0, 1.07], clamp);
  const lineW = interpolate(frame, [lb(1.5), lb(2.5)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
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
    const last = i === words.length - 1;
    const pulse = last ? 1 + 0.06 * Math.exp(-Math.max(0, frame - st - 6) / 8) * (frame > st + 6 ? 1 : 0) : 1;
    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          opacity: op,
          transform: `translateY(${(1 - sp) * 40}px) scale(${pulse})`,
          filter: `blur(${(1 - op) * 10}px)`,
          color: w.line > 0 ? GOLD : "#fff",
          textShadow: w.line > 0 ? `0 0 26px rgba(245,192,74,0.45), 0 4px 14px rgba(0,0,0,0.8)` : "0 4px 14px rgba(0,0,0,0.85)",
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
      <Img src={staticFile(M + "grup6003_bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 * slow})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,18,0.25) 0%, rgba(5,7,18,0.45) 50%, rgba(4,5,12,0.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 40% at 50% 30%, rgba(255,190,110,0.25), transparent 70%)" }} />
      <GroupCard
        src={M + "grup6003.jpg"}
        top={330}
        inner={slow}
        style={{ transform: `scale(${1.35 - 0.35 * enter}) rotate(${(1 - enter) * 3}deg)`, opacity: Math.min(1, enter * 1.5) }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 - 260 * lineW,
          top: 1140,
          width: 520 * lineW,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT}, ${GOLD}, transparent)`,
          boxShadow: `0 0 14px ${GOLD}`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180 }}>
        {lineOf(0, 62)}
        {lineOf(1, 74)}
        {lineOf(2, 92)}
      </div>
    </AbsoluteFill>
  );
};

/** Baştan sona üstte duran başlık: FECRİN YİĞİTLERİ / Sabah Namazı Buluşmaları */
export const SeriesTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const T = "FECRİN YİĞİTLERİ";
  const st = 14;
  const subOp = interpolate(frame, [st + 22, st + 36], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lineW = interpolate(frame, [st + 18, st + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // her 4 ölçüde bir altın parıltı geçer
  const cyc = (frame - st - 40) % b(16);
  const shine = frame > st + 40 ? interpolate(cyc, [0, 30], [-30, 130], clamp) : -30;
  const halo = "0 0 18px rgba(0,0,0,0.85), 0 3px 8px rgba(0,0,0,0.9)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: FONT_FAMILY }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.22) 12%, transparent 20%)", opacity: interpolate(frame, [st, st + 20], [0, 1], clamp) }} />
      <div style={{ position: "absolute", top: 118, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", fontSize: 60, fontWeight: 900, letterSpacing: 7, lineHeight: 1, whiteSpace: "nowrap" }}>
          {T.split("").map((ch, i) => {
            const o = interpolate(frame, [st + i * 1.3, st + i * 1.3 + 6], [0, 1], clamp);
            return (
              <span key={i} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - o) * 14}px)`, color: GOLD, textShadow: halo, minWidth: ch === " " ? 18 : undefined }}>
                {ch}
              </span>
            );
          })}
          <span
            style={{
              position: "absolute",
              inset: 0,
              color: "transparent",
              backgroundImage: `linear-gradient(100deg, transparent ${shine - 12}%, rgba(255,250,230,0.95) ${shine}%, transparent ${shine + 12}%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              letterSpacing: 7,
            }}
          >
            {T}
          </span>
        </div>
        <div style={{ marginTop: 12, width: 420 * lineW, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT}, transparent)` }} />
        <div style={{ marginTop: 10, fontSize: 34, fontWeight: 600, letterSpacing: 3, color: "#fff", opacity: subOp, textShadow: halo, whiteSpace: "nowrap" }}>
          Sabah Namazı Buluşmaları
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HatiraReels: React.FC = () => {
  const frame = useCurrentFrame();
  const { scale, blur, flash, whipX, whipBlur, leak } = cutFx(frame);
  const fadeIn = interpolate(frame, [0, 14], [1, 0], clamp);
  const fadeOut = interpolate(frame, [HATIRA_DURATION - 20, HATIRA_DURATION - 1], [0, 1], clamp);
  const ambient = frame >= OPEN_END && frame < CLOSE_AT ? 0.1 + 0.07 * Math.sin(frame / 40) : 0;
  const ambX = 50 + 40 * Math.sin(frame / 70);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whipBlur" x="-10%" y="0%" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${whipBlur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translateX(${whipX}px) scale(${1 + scale + (whipBlur > 0 ? 0.04 : 0)})`,
          filter: `${whipBlur > 0.5 ? "url(#whipBlur) " : ""}blur(${blur}px)`,
        }}
      >
        <Sequence durationInFrames={OPEN_END} layout="none">
          <Opening />
        </Sequence>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
            <ShotView shot={s} len={s.to - s.from} />
          </Sequence>
        ))}
        <Sequence from={CLOSE_AT} layout="none">
          <Closing />
        </Sequence>
      </AbsoluteFill>

      {/* Sinematik vinyet */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.2) 0%, transparent 16%, transparent 70%, rgba(0,0,0,0.3) 100%)",
        }}
      />
      {/* Işık sızmaları */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 700px 900px at ${ambX}% -5%, rgba(255,170,80,0.9), transparent 70%)`,
          opacity: ambient,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${100 + leak * 40}deg, transparent ${10 + 60 * (1 - leak)}%, rgba(255,150,60,0.85) ${40 + 30 * (1 - leak)}%, rgba(255,220,160,0.9) ${55 + 20 * (1 - leak)}%, transparent 95%)`,
          opacity: leak * 0.7,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 40%, rgba(255,236,200,1), rgba(255,190,110,0.6) 50%, rgba(255,160,80,0) 80%)",
          opacity: flash,
          mixBlendMode: "screen",
        }}
      />

      <SeriesTitle />
      <LogoBar />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fadeIn, fadeOut) }} />

      {/* Müzik: baştan sona kesintisiz; çocuk konuşurken kısılır, sonda yumuşak kapanış */}
      <Audio
        src={staticFile("media/etkinlik3/muzik.wav")}
        volume={(f) =>
          0.55 *
          interpolate(f, [0, 6], [0, 1], clamp) *
          interpolate(f, [VOICE_AT - 8, VOICE_AT + 4, CLOSE_AT - 6, CLOSE_AT + 10], [1, 0.2, 0.2, 1], clamp) *
          interpolate(f, [HATIRA_DURATION - 50, HATIRA_DURATION - 1], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) })
        }
      />
      <Sequence from={VOICE_AT} durationInFrames={CLOSE_AT - VOICE_AT}>
        <Audio src={staticFile("media/etkinlik3/ses.wav")} volume={(f) => interpolate(f, [CLOSE_AT - VOICE_AT - 8, CLOSE_AT - VOICE_AT], [1, 0], clamp)} />
      </Sequence>
    </AbsoluteFill>
  );
};
