import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
  const still = scene.sonGorselKey ? ZIKIR_MEDIA[scene.sonGorselKey] : undefined;
  const opacity = first ? 1 : interpolate(frame, [0, ZIKIR_CROSSFADE], [0, 1], { extrapolateRight: "clamp" });
  // Klibin tamamı kullanılıyorsa sahneyi dolduracak kadar yavaşlat; kesiliyorsa normal hızda oynat.
  const playbackRate = scene.kesSaniye ? 1 : Math.min(1, KLIP_SANIYE / (durationInFrames / fps));
  const missing = [media, media2, still].filter((m) => m && !m.ready);
  const cutFrame = scene.kesSaniye ? Math.round(scene.kesSaniye * fps) : 0;

  return (
    <AbsoluteFill>
      {scene.kind === "klip" && media?.ready ? (
        <AbsoluteFill style={{ opacity, filter: scene.filtre }}>
          <OffthreadVideo
            src={staticFile(media.path)}
            muted
            playbackRate={playbackRate}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
      {scene.kind === "klip" && still?.ready && cutFrame > 0 ? (
        <Sequence from={cutFrame - 12} layout="none">
          <StillWithFog path={still.path} />
        </Sequence>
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

/** Karanlık yol: görsele yumuşak geçiş, yavaş yaklaşma ve üzerinde süzülen sis. */
const StillWithFog: React.FC<{ path: string }> = ({ path }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 62%" }}>
        <Img src={staticFile(path)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {[0, 1, 2].map((i) => {
        const x = ((frame * (0.6 + i * 0.25) + i * 380) % 1600) - 500;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: 1050 + i * 170,
              width: 1100,
              height: 420,
              borderRadius: "50%",
              background: "radial-gradient(ellipse, rgba(170,185,210,0.22), rgba(170,185,210,0) 70%)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** İki görsel arasında kamera hareketi: önce yavaş yaklaşma, sonra ikinci görsele geçip geri çekilme. */
const StillMove: React.FC<{ first: string; second?: string }> = ({ first, second }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const half = Math.round(durationInFrames * 0.45);
  // Tek görsel: kamera yavaşça geri çekilip yükselir (ferahlık). İki görsel: yaklaş → geçiş → geri çekil.
  const z1 = second
    ? interpolate(frame, [0, durationInFrames], [1.0, 1.08])
    : interpolate(frame, [0, durationInFrames], [1.16, 1.0], { easing: Easing.inOut(Easing.sin) });
  const rise = second ? 0 : interpolate(frame, [0, durationInFrames], [-50, 0], { easing: Easing.inOut(Easing.sin) });
  const mix = second ? interpolate(frame, [half, half + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const z2 = interpolate(frame, [half, durationInFrames], [1.12, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cover = { width: "100%", height: "100%", objectFit: "cover" } as const;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateY(${rise}px) scale(${z1})`, transformOrigin: "50% 40%" }}>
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

      {/* Aydınlık sahnelerde (ferahlık → son) üstteki yazı okunsun diye hafif koyu geçiş */}
      <Sequence name="Yazı zemini (aydınlık)" from={sec(26.1) - ZIKIR_CROSSFADE} durationInFrames={sec(ZIKIR_VO_DURATION - 26.1) + ZIKIR_CROSSFADE}>
        <TopShade />
      </Sequence>

      {ZIKIR_LINES.map((line) => (
        <Sequence key={line.from} name={`Yazı ${line.from}s`} from={sec(line.from)} durationInFrames={sec(line.to - line.from)}>
          <ZikirText parts={line.parts} variant={line.variant} />
        </Sequence>
      ))}

      <ZikirAudio />
    </AbsoluteFill>
  );
};

const TopShade: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [0, 20, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: "linear-gradient(180deg, rgba(24,14,6,0.72) 0%, rgba(24,14,6,0.45) 24%, rgba(24,14,6,0) 46%)",
      }}
    />
  );
};

export const ZIKIR_DURATION_FRAMES = sec(ZIKIR_TOTAL);
