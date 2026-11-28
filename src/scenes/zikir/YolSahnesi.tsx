import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Fener } from "../../components/Fener";
import { DURMA_ANI, FENER_CIFTLERI } from "../../config/zikir";

/**
 * GEÇİCİ GÖRÜNTÜ — gerçek klipler gelene kadar prosedürel sahne:
 * iki yanı fenerli bir yolda sırtı dönük yürüyen kişi. Her bölümde bir fener
 * çifti söner; ayette fenerler sırayla yeniden yanar ve gökyüzü ağarır.
 * Bileşen videonun başından (kare 0) itibaren yerleştirilmelidir.
 */

const HORIZON = 880;
const GROUND_BOTTOM = 1880;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const pairZ = (k: number) => 1.3 + k * 0.95;

/** Bir fenerin t anındaki parlaklığı (0–1). side: 0 = sol, 1 = sağ. */
export const fenerLit = (k: number, side: 0 | 1, t: number): number => {
  const pair = FENER_CIFTLERI[k];
  const off = pair.off + side * 0.15;
  const on = pair.on + side * 0.12;
  if (t < off) return 1;
  if (t < off + 0.5) {
    // Sönerken birkaç kez titrer
    const p = (t - off) / 0.5;
    return (1 - p) * (0.55 + 0.45 * Math.sin(p * 40));
  }
  if (t < on) return 0;
  return interpolate(t, [on, on + 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
};

export const YolSahnesi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lits = FENER_CIFTLERI.map((_, k) => [fenerLit(k, 0, t), fenerLit(k, 1, t)] as const);
  const avgLit = lits.reduce((a, [l, r]) => a + l + r, 0) / (lits.length * 2);
  const dawn = interpolate(t, [24, 31], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const zoom = interpolate(t, [0, 36.4], [1, 1.07], clamp);
  const rise = interpolate(t, [33, 36.4], [0, -60], { ...clamp, easing: Easing.inOut(Easing.sin) });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040508", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${rise}px) scale(${zoom})`, transformOrigin: "50% 55%" }}>
        <Sky dawn={dawn} />
        <Ground avgLit={avgLit} dawn={dawn} />
        <ColdLights t={t} />

        {/* Fenerler: uzaktan yakına çizilir */}
        {FENER_CIFTLERI.map((_, k) => FENER_CIFTLERI.length - 1 - k).map((k) => {
          const s = 1 / pairZ(k);
          const baseY = HORIZON + (GROUND_BOTTOM - HORIZON) * s;
          const h = 560 * s;
          return ([0, 1] as const).map((side) => {
            const x = 540 + (side === 0 ? -1 : 1) * 470 * s;
            const lit = lits[k][side];
            return (
              <React.Fragment key={`${k}-${side}`}>
                {/* Yerdeki ışık havuzu */}
                <div
                  style={{
                    position: "absolute",
                    left: x - 340 * s,
                    top: baseY - 70 * s,
                    width: 680 * s,
                    height: 150 * s,
                    borderRadius: "50%",
                    background: "radial-gradient(ellipse, rgba(255,190,100,0.45), rgba(255,170,80,0) 70%)",
                    opacity: lit,
                  }}
                />
                <div style={{ position: "absolute", left: x - (h * 0.36) / 2, top: baseY - h }}>
                  <Fener lit={lit} height={h} seed={`f${k}${side}`} />
                </div>
              </React.Fragment>
            );
          });
        })}

        <Yolcu t={t} avgLit={avgLit} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sky: React.FC<{ dawn: number }> = ({ dawn }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #03040a 0%, #0b1020 35%, #141a2b 46%)" }} />
    <AbsoluteFill
      style={{
        opacity: dawn,
        background: "linear-gradient(180deg, #1b2440 0%, #5a4a5a 30%, #e0a35e 45%, #f6cf86 47%)",
      }}
    />
    <svg width="1080" height="1920" style={{ position: "absolute", opacity: 1 - dawn * 0.9 }}>
      {Array.from({ length: 80 }, (_, i) => (
        <circle
          key={i}
          cx={random(`sx${i}`) * 1080}
          cy={random(`sy${i}`) * (HORIZON - 80)}
          r={0.6 + random(`sr${i}`) * 1.6}
          fill="#dfe6ff"
          opacity={0.2 + random(`so${i}`) * 0.6}
        />
      ))}
    </svg>
  </AbsoluteFill>
);

const Ground: React.FC<{ avgLit: number; dawn: number }> = ({ avgLit, dawn }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="yol-zemin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0c0d12" />
        <stop offset="100%" stopColor="#050506" />
      </linearGradient>
      <linearGradient id="yol-tas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2a2622" />
        <stop offset="100%" stopColor="#3b342c" />
      </linearGradient>
    </defs>
    <rect x={0} y={HORIZON} width={1080} height={1920 - HORIZON} fill="url(#yol-zemin)" />
    {/* Ağaç/tepe silueti ufukta */}
    <path
      d={`M0 ${HORIZON} C120 ${HORIZON - 40}, 220 ${HORIZON - 10}, 330 ${HORIZON - 30} C420 ${HORIZON - 46}, 470 ${HORIZON - 4}, 540 ${HORIZON} C620 ${HORIZON - 20}, 720 ${HORIZON - 52}, 820 ${HORIZON - 28} C920 ${HORIZON - 10}, 1000 ${HORIZON - 40}, 1080 ${HORIZON - 20} L1080 ${HORIZON + 4} L0 ${HORIZON + 4} Z`}
      fill="#07080c"
    />
    {/* Yol */}
    <path d={`M150 1920 L930 1920 L548 ${HORIZON} L532 ${HORIZON} Z`} fill="url(#yol-tas)" opacity={0.45 + 0.45 * avgLit + 0.2 * dawn} />
    {/* Yol taşları çizgileri (perspektif) */}
    {Array.from({ length: 14 }, (_, i) => {
      const s = 1 / (1.05 + i * 0.6);
      const y = HORIZON + (1920 - HORIZON) * s;
      const half = 390 * s;
      return <line key={i} x1={540 - half} y1={y} x2={540 + half} y2={y} stroke="#14110e" strokeWidth={3 * s + 0.5} opacity={0.7} />;
    })}
    {/* Sıcak yansıma */}
    <path d={`M150 1920 L930 1920 L548 ${HORIZON} L532 ${HORIZON} Z`} fill="#ffb565" opacity={0.08 * avgLit + 0.1 * dawn} />
  </svg>
);

/** "Huzuru başka yerlerde arar": yol dışında soğuk, titrek, sahte ışıklar. */
const ColdLights: React.FC<{ t: number }> = ({ t }) => {
  const env = interpolate(t, [19.4, 20.4, 23.6, 24.8], [0, 1, 1, 0], clamp);
  if (env <= 0) return null;
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const left = i % 2 === 0;
        const x = left ? 40 + random(`cx${i}`) * 300 : 740 + random(`cx${i}`) * 300;
        const y = HORIZON + 40 + random(`cy${i}`) * 520;
        const color = random(`cc${i}`) > 0.5 ? "90,210,255" : "255,80,190";
        const blink = random(`cb${i}-${Math.floor(t * 8 + i)}`) > 0.3 ? 1 : 0.15;
        const r = 30 + random(`cr${i}`) * 70;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${color},0.9) 0%, rgba(${color},0.25) 25%, rgba(${color},0) 70%)`,
              opacity: env * blink,
            }}
          />
        );
      })}
    </>
  );
};

/** Sırtı dönük yürüyen kişi (silüet). DURMA_ANI'nda durur. */
const Yolcu: React.FC<{ t: number; avgLit: number }> = ({ t, avgLit }) => {
  const walkT = Math.min(t, DURMA_ANI);
  const walking = t < DURMA_ANI ? 1 : interpolate(t, [DURMA_ANI, DURMA_ANI + 0.6], [1, 0], clamp);
  const progress = walkT / DURMA_ANI;
  const scale = 1 - progress * 0.24;
  const baseY = 1830 - progress * 150;
  const phase = walkT * 2 * Math.PI * 0.9;
  const bob = Math.abs(Math.sin(phase)) * 6 * walking;
  const leg = Math.sin(phase) * 9 * walking;
  const h = 460 * scale;
  const rim = 0.25 + 0.75 * avgLit;

  return (
    <svg
      width={h * 0.5}
      height={h}
      viewBox="0 0 100 200"
      style={{ position: "absolute", left: 540 - (h * 0.5) / 2, top: baseY - h - bob * scale, overflow: "visible" }}
    >
      <ellipse cx={50} cy={198} rx={30} ry={5} fill="#000" opacity={0.5} />
      <g fill="#0b0907" stroke={`rgba(255,190,110,${0.5 * rim})`} strokeWidth={1.2}>
        <path d={`M40 118 L${36 + leg} 196 L${46 + leg} 196 L50 124 Z`} />
        <path d={`M60 118 L${64 - leg} 196 L${54 - leg} 196 L50 124 Z`} />
        <path d="M28 58 C28 44, 72 44, 72 58 L76 120 C70 126, 30 126, 24 120 Z" />
        <path d={`M28 62 L${20 - leg * 0.4} 112 L${27 - leg * 0.4} 114 L34 70 Z`} />
        <path d={`M72 62 L${80 + leg * 0.4} 112 L${73 + leg * 0.4} 114 L66 70 Z`} />
        <circle cx={50} cy={34} r={14} />
      </g>
    </svg>
  );
};
