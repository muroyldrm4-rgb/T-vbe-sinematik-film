import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD } from "../reels/AnimatedCaption";
import { LogoBar } from "../reels/LogoBar";
import { FONT_FAMILY, ensureFonts } from "../reels/fonts";
import { SeriesTitle } from "../etkinlik3/HatiraReels";

ensureFonts();

/**
 * 4. Reels — 19 Aralık hatırası, 45 sn. Az görüntü → ağır çekim + cami fotoğrafları.
 * Şafak → giriş → bekleyiş → saf → çorba → çıkış → gencin konuşması (efektsiz, tam ses) → toplu fotoğraf + "Her Cumartesi sabah namazında buluşalım!"
 * Müzik: "İbrahim Gibi" — 107 BPM (vuruş 16.82 kare), güçlü vuruş videonun 14.7. karesinde.
 */
export const HATIRA19_DURATION = 1350; // 45 sn
const BT = (30 * 60) / 107;
const PH = 0.491 * 30;
const b = (k: number) => Math.round(PH + k * BT);
const lb = (k: number) => Math.round(k * BT);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const M = "media/etkinlik4/hazir/";

type Cut = "fade" | "punch" | "whip" | "leak";
type Pan = { kind: "photo"; src: string; x0: number; x1: number } | { kind: "photo9"; src: string };
const SHOTS: { from: number; to: number; src: string; cut: Cut; photo?: Pan }[] = [
  { from: 0, to: b(9), src: M + "c1.mp4", cut: "fade" }, // şafak, tabela
  { from: b(9), to: b(12), src: "", cut: "leak", photo: { kind: "photo9", src: M + "f6217.jpg" } }, // camiye giriş
  { from: b(12), to: b(15), src: "", cut: "punch", photo: { kind: "photo", src: M + "f6215.jpg", x0: 560, x1: 1020 } }, // bekleyiş, mihrap
  { from: b(15), to: b(21), src: M + "c2.mp4", cut: "whip" }, // saf
  { from: b(21), to: b(24), src: "", cut: "punch", photo: { kind: "photo", src: M + "f6216.jpg", x0: 1500, x1: 1000 } }, // saf fotoğrafı
  { from: b(24), to: b(30), src: M + "c3.mp4", cut: "whip" },
  { from: b(30), to: b(37), src: M + "c4.mp4", cut: "punch" }, // çorba
  { from: b(37), to: b(46), src: M + "c5.mp4", cut: "whip" }, // çıkış
];
/** Gencin konuşması: efektsiz, tam ekran, sesin tamamı (11.8 sn) */
const VOICE_AT = b(46);
const CLOSE_AT = b(67);
const CUTS: { at: number; type: Cut }[] = [...SHOTS.slice(1).map((s) => ({ at: s.from, type: s.cut })), { at: CLOSE_AT, type: "punch" }];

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

/** Fotoğraf: yatay olan yükseklik 1920'de yatay kaydırılır, dikey olan yavaşça yaklaşır */
const PhotoShot: React.FC<{ p: Pan; len: number }> = ({ p, len }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  if (p.kind === "photo9") {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile(p.src)} style={{ position: "absolute", left: -108, top: -192, width: 1296, height: 2304, transform: `scale(${1.0 + 0.08 * t})` }} />
      </AbsoluteFill>
    );
  }
  const x = p.x0 + (p.x1 - p.x0) * t;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(p.src)} style={{ position: "absolute", left: -x, top: 0, width: 3413, height: 1920, transform: `scale(${1.02 + 0.03 * t})` }} />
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
  const ambient = frame < VOICE_AT ? 0.1 + 0.07 * Math.sin(frame / 40) : 0;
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
            {s.photo ? <PhotoShot p={s.photo} len={s.to - s.from} /> : <Clip src={s.src} len={s.to - s.from} zoom={i === 0 ? [1.12, 1.0] : [1.0, 1.06]} />}
          </Sequence>
        ))}
        <Sequence from={VOICE_AT} durationInFrames={CLOSE_AT - VOICE_AT} layout="none">
          <AbsoluteFill>
            <OffthreadVideo src={staticFile(M + "c6.mp4")} muted style={{ width: "100%", height: "100%" }} />
          </AbsoluteFill>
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
