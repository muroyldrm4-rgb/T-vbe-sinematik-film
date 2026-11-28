import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CinematicGrade } from "../../components/CinematicGrade";
import { GoldDust } from "../../components/GoldDust";
import { ZikirText } from "../../components/ZikirText";
import { ZIKIR_MEDIA } from "../../config/media";
import { sec } from "../../config/video";
import { KLIP_SANIYE, ZIKIR_CROSSFADE, ZIKIR_LINES, ZIKIR_SCENES, ZIKIR_TOTAL, ZIKIR_VO_DURATION, type ZikirScene } from "../../config/zikir";
import { loadSerifFonts } from "../../fonts";
import { KapanisKarti } from "./KapanisKarti";
import { SceneLabel } from "./SceneLabel";
import { SokakSahnesi } from "./SokakSahnesi";

loadSerifFonts();

export type ZikirVideoProps = {
  /** Eksik klipler için sahne etiketlerini göster (önizleme: true, final: false). */
  showPlaceholderInfo: boolean;
  /** Kapanış kartında logo yoksa gösterilecek kanal adı (boş = yalnızca fener). */
  kanalAdi: string;
};

/**
 * Sahne katmanı: gerçek klip/görsel varsa onu gösterir (girişte yumuşak geçiş).
 * Yoksa alttaki prosedürel sokak sahnesi (SokakSahnesi) görünür kalır.
 * Klip sahneden kısaysa (5 sn < sahne) sahneyi dolduracak kadar yavaşlatılır.
 */
const SceneLayer: React.FC<{ scene: ZikirScene; first: boolean; showPlaceholderInfo: boolean }> = ({
  scene,
  first,
  showPlaceholderInfo,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const media = ZIKIR_MEDIA[scene.mediaKey];
  const media2 = scene.mediaKey2 ? ZIKIR_MEDIA[scene.mediaKey2] : undefined;
  const opacity = first ? 1 : interpolate(frame, [0, ZIKIR_CROSSFADE], [0, 1], { extrapolateRight: "clamp" });
  const playbackRate = Math.min(1, KLIP_SANIYE / (durationInFrames / fps));
  const missing = [media, media2].filter((m) => m && !m.ready);

  return (
    <AbsoluteFill>
      {scene.kind === "klip" && media?.ready ? (
        <AbsoluteFill style={{ opacity }}>
          <OffthreadVideo
            src={staticFile(media.path)}
            muted
            playbackRate={playbackRate}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
      {scene.kind === "gorsel" && media?.ready ? (
        <AbsoluteFill style={{ opacity }}>
          <StillMove first={media.path} second={media2?.ready ? media2.path : undefined} />
        </AbsoluteFill>
      ) : null}
      {scene.id === "K6" || scene.id === "G1" ? <GoldDust opacity={0.5} /> : null}
      {showPlaceholderInfo && missing.length > 0 && (first || frame >= ZIKIR_CROSSFADE) && frame < durationInFrames - ZIKIR_CROSSFADE ? (
        <SceneLabel scene={scene} path={missing.map((m) => m!.path).join(" + ")} />
      ) : null}
    </AbsoluteFill>
  );
};

/** İki görsel arasında kamera hareketi: önce yavaş yaklaşma, sonra ikinci görsele geçip geri çekilme. */
const StillMove: React.FC<{ first: string; second?: string }> = ({ first, second }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const half = Math.round(durationInFrames * 0.45);
  const z1 = interpolate(frame, [0, durationInFrames], [1.0, 1.08]);
  const mix = second ? interpolate(frame, [half, half + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const z2 = interpolate(frame, [half, durationInFrames], [1.12, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cover = { width: "100%", height: "100%", objectFit: "cover" } as const;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z1})` }}>
        <Img src={staticFile(first)} style={cover} />
      </AbsoluteFill>
      {second ? (
        <AbsoluteFill style={{ opacity: mix, transform: `scale(${z2})` }}>
          <Img src={staticFile(second)} style={cover} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const ZikirAudio: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const vo = ZIKIR_MEDIA.seslendirme;
  const music = ZIKIR_MEDIA.muzik;
  return (
    <>
      {vo?.ready ? <Audio src={staticFile(vo.path)} volume={1} /> : null}
      {music?.ready ? (
        <Audio
          src={staticFile(music.path)}
          volume={(f) =>
            interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 0.22, 0.22, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
    </>
  );
};

export const ZikirVideo: React.FC<ZikirVideoProps> = ({ showPlaceholderInfo, kanalAdi }) => {
  const logo = ZIKIR_MEDIA.logo;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence name="Sokak (geçici görüntü)" durationInFrames={sec(ZIKIR_VO_DURATION) + ZIKIR_CROSSFADE}>
        <SokakSahnesi showCharacterMarker={showPlaceholderInfo} />
      </Sequence>
      {ZIKIR_SCENES.map((scene, i) => {
        const start = i === 0 ? 0 : sec(scene.from) - ZIKIR_CROSSFADE;
        return (
          <Sequence key={scene.id} name={scene.id} from={start} durationInFrames={sec(scene.to) - start + ZIKIR_CROSSFADE}>
            <SceneLayer scene={scene} first={i === 0} showPlaceholderInfo={showPlaceholderInfo} />
          </Sequence>
        );
      })}

      <Sequence name="Kapanış" from={sec(ZIKIR_VO_DURATION)} durationInFrames={sec(ZIKIR_TOTAL - ZIKIR_VO_DURATION)}>
        <KapanisKarti logoPath={logo?.ready ? logo.path : undefined} kanalAdi={kanalAdi} />
      </Sequence>

      <CinematicGrade grain={0.06} fadeInFrames={18} tint="linear-gradient(180deg, rgba(90,60,20,0.08), rgba(10,8,5,0.16))" />

      {ZIKIR_LINES.map((line) => (
        <Sequence key={line.from} name={`Yazı ${line.from}s`} from={sec(line.from)} durationInFrames={sec(line.to - line.from)}>
          <ZikirText parts={line.parts} variant={line.variant} />
        </Sequence>
      ))}

      <ZikirAudio />
    </AbsoluteFill>
  );
};

export const ZIKIR_DURATION_FRAMES = sec(ZIKIR_TOTAL);
