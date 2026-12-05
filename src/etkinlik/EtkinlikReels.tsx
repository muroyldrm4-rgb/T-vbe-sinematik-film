import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { LogoBar } from "../reels/LogoBar";
import { ensureFonts } from "../reels/fonts";
import { Closing } from "./Closing";
import { IntroTitle } from "./IntroTitle";
import { B, BEAT_FRAMES, CLOSING_START, CUTS, DURATION, SHOTS, Shot, TITLE_FROM, TITLE_TO } from "./timeline";

ensureFonts();

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Kesmelerde "zoom-through" geçiş; ölçü başlarında (4 vuruş) daha güçlü flaş. */
const cutPunch = (frame: number) => {
  let scale = 0;
  let blur = 0;
  let flash = 0;
  CUTS.forEach((c) => {
    const d = frame - c;
    const strong = Math.round((c - B(0)) / BEAT_FRAMES) % 4 === 0;
    if (d >= -6 && d < 0) {
      const p = interpolate(d, [-6, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      scale += 0.06 * p;
      blur += 6 * p;
    } else if (d >= 0 && d < 14) {
      const p = interpolate(d, [0, 14], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      scale += 0.07 * p;
      blur += 6 * p;
      flash += interpolate(d, [0, 8], [strong ? 0.5 : 0.28, 0], clamp);
    }
  });
  return { scale, blur, flash };
};

/** Her vuruşta çok hafif nabız (montaj ortasında, çorba bölümünde) */
const beatBump = (frame: number) => {
  if (frame < B(27) || frame >= CLOSING_START) return 0;
  const k = (frame - B(0)) / BEAT_FRAMES;
  const ph = k - Math.floor(k);
  return 0.012 * Math.exp(-ph * 9);
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame(); // yerel
  const len = shot.to - shot.from;
  if (shot.kind === "video") {
    const kb = interpolate(frame, [0, len], [1.0, 1.05], clamp);
    return (
      <AbsoluteFill style={{ transform: `scale(${kb})` }}>
        <OffthreadVideo src={staticFile(shot.src)} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
    );
  }
  // Fotoğraf: Ken Burns (yakınlaşma + yana kayma), görsel 1296x2304 hazırlandı
  const t = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const sc = 1.0 + 0.08 * t;
  const x = shot.dir * (-40 + 80 * t);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(shot.src)}
        style={{ position: "absolute", left: -108, top: -192, width: 1296, height: 2304, transform: `translateX(${x}px) scale(${sc})` }}
      />
    </AbsoluteFill>
  );
};

export const EtkinlikReels: React.FC = () => {
  const frame = useCurrentFrame();
  const { scale, blur, flash } = cutPunch(frame);
  const bump = beatBump(frame);
  const fadeIn = interpolate(frame, [0, 12], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + scale + bump})`, filter: `blur(${blur}px)` }}>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
            <ShotView shot={s} />
          </Sequence>
        ))}
      </AbsoluteFill>

      {/* Sinematik vinyet + hafif sıcak ton */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 16%, transparent 70%, rgba(0,0,0,0.35) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 40%, rgba(255,236,200,1), rgba(255,190,110,0.6) 50%, rgba(255,160,80,0) 80%)",
          opacity: flash,
          mixBlendMode: "screen",
        }}
      />

      <Sequence from={TITLE_FROM} durationInFrames={TITLE_TO - TITLE_FROM} layout="none">
        <IntroTitle />
      </Sequence>

      <Sequence from={CLOSING_START} layout="none">
        <Closing />
      </Sequence>

      <LogoBar />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeIn }} />

      {/* Kullanıcının verdiği müzik (-14 LUFS): baştan kesintisiz, son 3 sn yumuşakça kısılır */}
      <Audio
        src={staticFile("media/etkinlik/muzik/muzik.wav")}
        volume={(f) =>
          interpolate(f, [0, 6], [0, 1], clamp) *
          interpolate(f, [DURATION - 90, DURATION - 2], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) })
        }
      />
    </AbsoluteFill>
  );
};
