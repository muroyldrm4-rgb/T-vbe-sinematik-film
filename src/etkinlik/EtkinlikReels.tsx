import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "../reels/AnimatedCaption";
import { LogoBar } from "../reels/LogoBar";
import { ensureFonts } from "../reels/fonts";
import { Closing } from "./Closing";
import { IntroTitle } from "./IntroTitle";
import { TransitionText } from "./TransitionText";
import { B, BEAT_FRAMES, CLOSING_START, CUTS, DURATION, SHOTS, Shot, TEXTS, TITLE_FROM, TITLE_TO } from "./timeline";

ensureFonts();

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WIPE = 7; // altın çapraz silme: kesmeden 7 kare önce başlar, 7 kare sonra biter

/** Kesme efektleri: punch/leak = zoom-through + sıcak flaş, whip = yatay hızlı kaydırma (yönlü bulanıklık) */
const cutFx = (frame: number) => {
  let scale = 0;
  let blur = 0;
  let flash = 0;
  let whipX = 0;
  let whipBlur = 0;
  let leak = 0;
  for (const c of [...CUTS, { at: CLOSING_START, type: "punch" as const }]) {
    const d = frame - c.at;
    if (c.type === "wipe") continue;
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
    const strong = Math.round((c.at - B(0)) / BEAT_FRAMES) % 4 === 0;
    if (d >= -6 && d < 0) {
      const p = interpolate(d, [-6, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      scale += 0.06 * p;
      blur += 6 * p;
    } else if (d >= 0 && d < 14) {
      const p = interpolate(d, [0, 14], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      scale += 0.07 * p;
      blur += 6 * p;
      flash += interpolate(d, [0, 8], [strong ? 0.45 : 0.25, 0], clamp);
    }
    if (c.type === "leak" && d >= -10 && d < 24) leak = interpolate(d, [-10, 0, 24], [0, 1, 0], clamp);
  }
  return { scale, blur, flash, whipX, whipBlur, leak };
};

/** Çorba bölümünde her vuruşta çok hafif nabız */
const beatBump = (frame: number) => {
  if (frame < B(27) || frame >= CLOSING_START) return 0;
  const k = (frame - B(0)) / BEAT_FRAMES;
  return 0.012 * Math.exp(-(k - Math.floor(k)) * 9);
};

/** Fotoğraf: önce beyaz çerçeveli "polaroid" olarak eğik düşer, sonra tam ekrana açılır; ardından Ken Burns */
export const PhotoView: React.FC<{ src: string; dir: 1 | -1; len: number }> = ({ src, dir, len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame, fps, config: { damping: 13, stiffness: 160, mass: 0.7 } });
  const open = interpolate(frame, [12, 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const t = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const kb = `translateX(${dir * (-40 + 80 * t)}px) scale(${1 + 0.08 * t})`;
  const cardScale = 0.7 + 0.3 * open;
  const rot = dir * -7 * (1 - open) + dir * 4 * (1 - drop);
  const border = 26 * (1 - open);
  const img = <Img src={staticFile(src)} style={{ position: "absolute", left: -108, top: -192, width: 1296, height: 2304, transform: kb }} />;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 1 - open }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.5)", transform: "scale(1.15)" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateY(${(1 - drop) * -260}px) scale(${cardScale}) rotate(${rot}deg)`,
          boxShadow: `0 0 0 ${border}px #fff, 0 ${40 * (1 - open)}px 80px rgba(0,0,0,${0.7 * (1 - open)})`,
          overflow: "hidden",
        }}
      >
        {img}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Üç fotoğraf yatay şeritler hâlinde vuruş aralıklarıyla sırayla kayarak gelir */
const TriptychView: React.FC<{ srcs: [string, string, string] }> = ({ srcs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const H = 640;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b10" }}>
      {srcs.map((s, i) => {
        const sp = spring({ frame: frame - i * 6, fps, config: { damping: 16, stiffness: 150, mass: 0.7 } });
        const dir = i % 2 === 0 ? -1 : 1;
        const drift = interpolate(frame, [0, 60], [0, dir * -30], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: i * H, width: 1080, height: H, overflow: "hidden" }}>
            <Img
              src={staticFile(s)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: i === 2 ? "60% 62%" : "50% 58%",
                transform: `translateX(${(1 - sp) * dir * 1100 + drift}px) scale(1.12)`,
              }}
            />
          </div>
        );
      })}
      {[1, 2].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: 0,
            top: k * H - 3,
            height: 6,
            width: 1080 * interpolate(frame, [k * 6, k * 6 + 10], [0, 1], clamp),
            background: `linear-gradient(90deg, ${GOLD_LIGHT}, ${GOLD})`,
            boxShadow: `0 0 16px ${GOLD}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot; len: number; wipeIn: boolean }> = ({ shot, len, wipeIn }) => {
  const frame = useCurrentFrame();
  let content: React.ReactNode;
  if (shot.kind === "video") {
    const kb = interpolate(frame, [0, len], [1.0, 1.05], clamp);
    content = (
      <AbsoluteFill style={{ transform: `scale(${kb})` }}>
        <OffthreadVideo src={staticFile(shot.src)} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
    );
  } else if (shot.kind === "photo") {
    content = <PhotoView src={shot.src} dir={shot.dir} len={len} />;
  } else {
    content = <TriptychView srcs={shot.srcs} />;
  }
  if (!wipeIn) return <>{content}</>;
  // Altın çapraz silme: sol alttan sağ üste doğru açılan çapraz kenar
  const p = interpolate(frame, [0, 2 * WIPE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const edge = -700 + p * (1080 + 1400); // x konumu (üst kenarda)
  const slant = 700;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${edge}px 0, ${edge - slant}px 1920px, 0 1920px)` }}>{content}</AbsoluteFill>
      {p > 0 && p < 1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={edge} y1={0} x2={edge - slant} y2={1920} stroke={GOLD} strokeWidth={14} style={{ filter: `drop-shadow(0 0 18px ${GOLD})` }} />
          <line x1={edge + 22} y1={0} x2={edge - slant + 22} y2={1920} stroke={GOLD_LIGHT} strokeWidth={4} opacity={0.8} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** Açılışta karanlık gökyüzünde parıldayan yıldızlar */
const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 20, B(6), B(8)], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      {new Array(26).fill(0).map((_, i) => {
        const s = 2 + random(`st${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`sx${i}`) * 1080,
              top: 60 + random(`sy${i}`) * 520,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 ${s * 3}px ${GOLD_LIGHT}`,
              opacity: 0.3 + 0.7 * Math.abs(Math.sin(frame / (6 + (i % 7)) + i)),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** clean: müziksiz, yazısız, amblemsiz sürüm (yalnızca görüntü + geçiş efektleri) */
export const EtkinlikReels: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const frame = useCurrentFrame();
  const { scale, blur, flash, whipX, whipBlur, leak } = cutFx(frame);
  const bump = beatBump(frame);
  const fadeIn = interpolate(frame, [0, 20], [1, 0], clamp);
  // Montaj boyunca kenarlarda hafif, kayan sıcak ışık sızması
  const ambient = frame < CLOSING_START ? 0.12 + 0.08 * Math.sin(frame / 40) : 0;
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
          transform: `translateX(${whipX}px) scale(${1 + scale + bump + (whipBlur > 0 ? 0.04 : 0)})`,
          filter: `${whipBlur > 0.5 ? "url(#whipBlur) " : ""}blur(${blur}px)`,
        }}
      >
        {SHOTS.map((s, i) => {
          const next = SHOTS[i + 1];
          const wipeIn = s.transition === "wipe";
          const from = wipeIn ? s.from - WIPE : s.from;
          const to = next?.transition === "wipe" ? s.to + WIPE : s.to;
          return (
            <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
              <ShotView shot={s} len={to - from} wipeIn={wipeIn} />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      {/* Sinematik vinyet */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 16%, transparent 70%, rgba(0,0,0,0.35) 100%)",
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
          opacity: leak * 0.75,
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

      <Stars />

      {!clean && TEXTS.map((t, i) => (
        <Sequence key={i} from={t.from} durationInFrames={t.to - t.from} layout="none">
          <TransitionText block={t} />
        </Sequence>
      ))}

      {!clean && (
        <Sequence from={TITLE_FROM} durationInFrames={TITLE_TO - TITLE_FROM} layout="none">
          <IntroTitle />
        </Sequence>
      )}

      <Sequence from={CLOSING_START} layout="none">
        <Closing clean={clean} />
      </Sequence>

      {!clean && <LogoBar />}

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeIn }} />

      {/* Kullanıcının verdiği müzik (-14 LUFS): baştan kesintisiz, son 3 sn yumuşakça kısılır */}
      {!clean && (
      <Audio
        src={staticFile("media/etkinlik/muzik/muzik.wav")}
        volume={(f) =>
          interpolate(f, [0, 6], [0, 1], clamp) *
          interpolate(f, [DURATION - 90, DURATION - 2], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) })
        }
      />
      )}
    </AbsoluteFill>
  );
};
