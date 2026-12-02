import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { AnimatedCaption } from "./AnimatedCaption";
import { EventAnnouncement } from "./EventAnnouncement";
import { LogoBar } from "./LogoBar";
import { ensureFonts } from "./fonts";
import { ANNOUNCE_START, CAPTIONS, CUTS, REELS_DURATION } from "./timeline";

ensureFonts();

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHOT_STARTS = [0, ...CUTS, ANNOUNCE_START];

/** Kesme noktalarında "zoom-through" geçiş: kesmeden önce içeri itme, sonra yerine oturma. */
const cutPunch = (frame: number) => {
  let scale = 0;
  let blur = 0;
  let flash = 0;
  for (const c of [...CUTS, ANNOUNCE_START]) {
    const d = frame - c;
    if (d >= -6 && d < 0) {
      const p = interpolate(d, [-6, 0], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      scale += 0.06 * p;
      blur += 5 * p;
    } else if (d >= 0 && d < 14) {
      const p = interpolate(d, [0, 14], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      scale += 0.07 * p;
      blur += 5 * p;
      flash += interpolate(d, [0, 7], [0.4, 0], clamp);
    }
  }
  return { scale, blur, flash };
};

export const SabahNamaziReels: React.FC = () => {
  const frame = useCurrentFrame();

  // Her çekim içinde yavaş Ken Burns itmesi
  let shotIdx = 0;
  SHOT_STARTS.forEach((st, i) => {
    if (frame >= st) shotIdx = i;
  });
  const shotStart = SHOT_STARTS[shotIdx];
  const shotEnd = SHOT_STARTS[shotIdx + 1] ?? REELS_DURATION;
  const kb = interpolate(frame, [shotStart, shotEnd], [1.0, 1.05], clamp);

  const { scale, blur, flash } = cutPunch(frame);

  // Duyuruya geçerken arka plan bulanıklaşır
  const annBlur = interpolate(frame, [ANNOUNCE_START, ANNOUNCE_START + 16], [0, 16], clamp);

  const fadeIn = interpolate(frame, [0, 10], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Orijinal görüntü (FFmpeg ile hazırlanmış 9:16 sürüm) */}
      <AbsoluteFill
        style={{
          transform: `scale(${kb + scale + annBlur * 0.004})`,
          filter: `blur(${blur + annBlur}px)`,
        }}
      >
        {/* Video yalnızca fotoğraf tamamen belirene kadar gerekir */}
        <Sequence durationInFrames={ANNOUNCE_START + 40} layout="none">
          <OffthreadVideo src={staticFile("media/reels/kaynak_9x16_kisa.mp4")} muted style={{ width: "100%", height: "100%" }} />
        </Sequence>
      </AbsoluteFill>

      {/* Sinematik vinyet + yazı okunurluğu için alt degrade */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%), linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 18%, transparent 52%, rgba(0,0,0,0.62) 78%, rgba(0,0,0,0.7) 100%)",
        }}
      />

      {/* Geçiş ışığı (sıcak flaş) */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 40%, rgba(255,236,200,1), rgba(255,190,110,0.6) 50%, rgba(255,160,80,0) 80%)",
          opacity: flash,
          mixBlendMode: "screen",
        }}
      />

      {/* Animasyonlu yazılar */}
      {CAPTIONS.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={c.to - c.from} layout="none">
          <AnimatedCaption caption={c} />
        </Sequence>
      ))}

      {/* Son 8 saniye: etkinlik duyurusu */}
      <Sequence from={ANNOUNCE_START} layout="none">
        <EventAnnouncement />
      </Sequence>

      {/* Kurum logoları: baştan sona altta */}
      <LogoBar />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeIn }} />

      {/* Ses: orijinal parça (-14 LUFS) baştan kesintisiz çalar, son 3 sn kısılır; duyuru girişinde whoosh + vuruş */}
      <Audio
        src={staticFile("media/reels/kaynak_ses.wav")}
        volume={(f) =>
          // Müzik kesintisiz; son 3 sn yumuşakça kısılır
          interpolate(f, [0, 8], [0, 1], clamp) *
          interpolate(f, [REELS_DURATION - 90, REELS_DURATION - 2], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) })
        }
      />
      <Sequence from={ANNOUNCE_START - 22} durationInFrames={30} layout="none">
        <Audio src={staticFile("media/reels/sfx_whoosh.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={ANNOUNCE_START + 18} durationInFrames={50} layout="none">
        <Audio src={staticFile("media/reels/sfx_impact.wav")} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
