import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { LogoBar } from "../reels/LogoBar";
import { ensureFonts } from "../reels/fonts";
import { AlarmIntro } from "./Alarm";
import { EnvelopeFinale } from "./EnvelopeFinale";
import { MontageText } from "./MontageText";

ensureFonts();

/**
 * 2. sabah namazı daveti (12 Aralık) — 25 sn.
 * Müzik (kullanıcıdan) analizi: 75 BPM, vuruş = 0.8 sn = 24 kare, ilk vuruş 0.1 sn (3. kare);
 * güçlü vurgular 2.5 + 3.2k sn (75, 171, 267, 363, ... kare).
 * Giriş (0–5.7 sn): çalar saat (06:00) "CUMARTESİ SABAHI…" → "ALARMINI KUR!".
 * Montaj yazısız; yalnızca geçen haftanın etkinlik görüntüleri (özet videoda kullanılmayan anlar).
 * 363. karede (güçlü vurgu) cami önündeki toplu fotoğraf net gelir, 2 vuruş sonra bulanıklaşır ve davet bilgileri vuruşlarla belirir.
 */
export const DAVET2_DURATION = 25 * 30;
const BEAT = 24;
const b = (k: number) => 3 + BEAT * k; // vuruş karesi
export const POSTER_AT = b(15); // 363

type Transition = "punch" | "whip" | "leak";
type Shot = { src: string; from: number; to: number; t?: Transition };
const D = "media/davet2/";
export const INTRO_END = b(7); // 171: güçlü vurgu — çalar saat uçar, montaj başlar
const SHOTS: Shot[] = [
  { src: `${D}d01.mp4`, from: INTRO_END, to: b(9) }, // ışık huzmeleri içinde yürüyen çocuklar
  { src: `${D}d02.mp4`, from: b(9), to: b(10.5) }, // mihrap önünde çocuk safı
  { src: `${D}d03.mp4`, from: b(10.5), to: b(12), t: "whip" }, // kapüşonlu çocuklar çorba masasında
  { src: `${D}d04.mp4`, from: b(12), to: b(13.5), t: "whip" }, // mavi montlu çocuk çorbasını alıyor
  { src: `${D}d08.mp4`, from: b(13.5), to: POSTER_AT, t: "leak" }, // yeşil montlu çocuk kaşıkla
];
const CUTS = SHOTS.map((s) => ({ at: s.from, t: s.t ?? "punch" }));

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const cutFx = (frame: number) => {
  let scale = 0;
  let blur = 0;
  let flash = 0;
  let whipX = 0;
  let whipBlur = 0;
  let leak = 0;
  for (const c of [...CUTS, { at: POSTER_AT, t: "punch" as Transition }]) {
    const d = frame - c.at;
    if (c.t === "whip") {
      if (d >= -6 && d < 0) {
        const p = interpolate(d, [-6, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        whipX -= 500 * p;
        whipBlur += 55 * p;
      } else if (d >= 0 && d < 8) {
        const p = interpolate(d, [0, 8], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
        whipX += 500 * p;
        whipBlur += 55 * p;
      }
      continue;
    }
    const strong = (c.at - 75) % 96 === 0;
    if (d >= -5 && d < 0) {
      const p = interpolate(d, [-5, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      scale += 0.06 * p;
      blur += 6 * p;
    } else if (d >= 0 && d < 12) {
      const p = interpolate(d, [0, 12], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      scale += 0.07 * p;
      blur += 6 * p;
      flash += interpolate(d, [0, 8], [strong ? 0.55 : 0.28, 0], clamp);
    }
    if (c.t === "leak" && d >= -10 && d < 22) leak = interpolate(d, [-10, 0, 22], [0, 1, 0], clamp);
  }
  return { scale, blur, flash, whipX, whipBlur, leak };
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const len = shot.to - shot.from;
  const kb = interpolate(frame, [0, len], [1.0, 1.05], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${kb})` }}>
      <OffthreadVideo src={staticFile(shot.src)} muted style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

export const DavetReels2: React.FC = () => {
  const frame = useCurrentFrame();
  const { scale, blur, flash, whipX, whipBlur, leak } = cutFx(frame);
  const fadeIn = interpolate(frame, [0, 14], [1, 0], clamp);
  // vuruşlarda çok hafif nabız (montaj boyunca)
  const k = (frame - 3) / BEAT;
  const bump = frame < POSTER_AT ? 0.01 * Math.exp(-(k - Math.floor(k)) * 8) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whip2" x="-10%" y="0%" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${whipBlur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translateX(${whipX}px) scale(${1 + scale + bump + (whipBlur > 0 ? 0.04 : 0)})`,
          filter: `${whipBlur > 0.5 ? "url(#whip2) " : ""}blur(${blur}px)`,
        }}
      >
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
            <ShotView shot={s} />
          </Sequence>
        ))}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.2) 0%, transparent 16%, transparent 70%, rgba(0,0,0,0.35) 100%)",
        }}
      />
      {/* Giriş: çalar saat */}
      <Sequence durationInFrames={INTRO_END + 2} layout="none">
        <AlarmIntro beat={BEAT} phase={3} switchAt={b(3)} outAt={INTRO_END} />
      </Sequence>

      <AbsoluteFill
        style={{
          background: `linear-gradient(${100 + leak * 40}deg, transparent ${10 + 60 * (1 - leak)}%, rgba(255,150,60,0.85) ${40 + 30 * (1 - leak)}%, rgba(255,220,160,0.9) ${55 + 20 * (1 - leak)}%, transparent 95%)`,
          opacity: leak * 0.75,
          mixBlendMode: "screen",
        }}
      />

      {/* Montaj yazıları (görüntülerle birlikte, üstte) */}
      <Sequence from={b(10)} durationInFrames={b(12) - b(10)} layout="none">
        <MontageText text="Fecrin yiğitleri" gold />
      </Sequence>
      <Sequence from={b(12)} durationInFrames={POSTER_AT - b(12) - 2} layout="none">
        <MontageText text="Sabah namazında buluşuyor!" />
      </Sequence>

      {/* Son bölüm: toplu fotoğraf → zarf açılır, davetiye kartı çıkar, bilgiler yazılır */}
      <Sequence from={POSTER_AT} layout="none">
        <EnvelopeFinale beat={BEAT} bg="media/davet2/grup_9x16.jpg" />
      </Sequence>

      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 40%, rgba(255,236,200,1), rgba(255,190,110,0.6) 50%, rgba(255,160,80,0) 80%)",
          opacity: flash,
          mixBlendMode: "screen",
        }}
      />

      <LogoBar />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeIn }} />

      {/* Önce çalar saat sesi (girişte saat çalarken), müzik altından yavaş yavaş yükselir:
          ~0.7 sn'de başlar, saat uçup montaj başladığında (INTRO_END) tam sese ulaşır; son 2.5 sn kısılır */}
      <Audio src={staticFile("media/davet2/alarm.wav")} volume={0.8} />
      <Audio
        src={staticFile("media/davet2/muzik.wav")}
        volume={(f) =>
          interpolate(f, [20, INTRO_END], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) *
          interpolate(f, [DAVET2_DURATION - 75, DAVET2_DURATION - 2], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) })
        }
      />
    </AbsoluteFill>
  );
};
