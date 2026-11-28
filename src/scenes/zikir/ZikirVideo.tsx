import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CinematicGrade } from "../../components/CinematicGrade";
import { GoldDust } from "../../components/GoldDust";
import { ZikirText } from "../../components/ZikirText";
import { ZIKIR_MEDIA } from "../../config/media";
import { sec } from "../../config/video";
import { ZIKIR_CROSSFADE, ZIKIR_LINES, ZIKIR_SCENES, ZIKIR_TOTAL, ZIKIR_VO_DURATION, type ZikirScene } from "../../config/zikir";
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
 * Sahne katmanı: gerçek klip varsa onu gösterir (girişte yumuşak geçiş).
 * Klip yoksa alttaki prosedürel sokak sahnesi (SokakSahnesi) görünür kalır.
 */
const SceneLayer: React.FC<{ scene: ZikirScene; first: boolean; showPlaceholderInfo: boolean }> = ({
  scene,
  first,
  showPlaceholderInfo,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const media = ZIKIR_MEDIA[scene.mediaKey];
  const opacity = first ? 1 : interpolate(frame, [0, ZIKIR_CROSSFADE], [0, 1], { extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);

  return (
    <AbsoluteFill>
      {media?.ready ? (
        <AbsoluteFill style={{ opacity, transform: `scale(${zoom})` }}>
          <OffthreadVideo src={staticFile(media.path)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}
      {scene.id === "S10" || scene.id === "S12" ? <GoldDust opacity={0.5} /> : null}
      {showPlaceholderInfo && media && !media.ready && (first || frame >= ZIKIR_CROSSFADE) && frame < durationInFrames - ZIKIR_CROSSFADE ? <SceneLabel scene={scene} path={media.path} /> : null}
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
