import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Fener } from "../../components/Fener";
import { FENER_CIFTLERI } from "../../config/zikir";

/**
 * GEÇİCİ GÖRÜNTÜ — gerçek klipler gelene kadar prosedürel sahne:
 * gece, taş döşeli eski bir şehir sokağı; iki yanda evler ve 7 çift fener.
 * Her bölümde bir fener çifti söner; "birer birer" bölümünde sokak sise ve
 * karanlığa gömülür; ayette fenerler yeniden yanar, güneş doğar, sokak ferahlar.
 * Karakter (yürüyen genç) yapay zekâ kliplerinden gelir; burada yalnızca yeri işaretlenir.
 * Bileşen videonun başından (kare 0) itibaren yerleştirilmelidir.
 */

const VP_X = 540;
const VP_Y = 900;
const BOTTOM = 1900;
const STREET_HALF = 430;
const WALL_H = 1350;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const groundY = (z: number) => VP_Y + (BOTTOM - VP_Y) / z;
const edgeX = (z: number, side: -1 | 1) => VP_X + side * (STREET_HALF / z);
const pairZ = (k: number) => 1.35 + k * 0.95;

/** Bir fenerin t anındaki parlaklığı (0–1). side: 0 = sol, 1 = sağ. */
export const fenerLit = (k: number, side: 0 | 1, t: number): number => {
  const pair = FENER_CIFTLERI[k];
  const off = pair.off + side * 0.15;
  const on = pair.on + side * 0.12;
  if (t < off) return 1;
  if (t < off + 0.5) {
    const p = (t - off) / 0.5;
    return (1 - p) * (0.55 + 0.45 * Math.sin(p * 40));
  }
  if (t < on) return 0;
  return interpolate(t, [on, on + 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
};

export const SokakSahnesi: React.FC<{ showCharacterMarker: boolean }> = ({ showCharacterMarker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lits = FENER_CIFTLERI.map((_, k) => [fenerLit(k, 0, t), fenerLit(k, 1, t)] as const);
  const avgLit = lits.reduce((a, [l, r]) => a + l + r, 0) / (lits.length * 2);

  // Karanlık yol: "birer birer" bölümünde sis ve derinlikteki karanlık artar, ayette dağılır.
  const gloom = interpolate(t, [15, 19.5, 24, 27.5], [0, 1, 0.85, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // Ferahlık: şafak 24 sn'de başlar, ayette güneş doğar.
  const dawn = interpolate(t, [24, 30.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // Kamera: yürürken yavaşça ilerler; ayette geri çekilip yükselir (ferahlama).
  const zoom = interpolate(t, [0, 19.5, 26, 31.5, 36.4], [1.0, 1.1, 1.12, 1.0, 1.0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const lift = interpolate(t, [26, 31.5, 36.4], [0, 40, 70], { ...clamp, easing: Easing.inOut(Easing.sin) });

  return (
    <AbsoluteFill style={{ backgroundColor: "#030408", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${lift}px) scale(${zoom})`, transformOrigin: "50% 52%" }}>
        <Sky dawn={dawn} t={t} />
        <Street avgLit={avgLit} dawn={dawn} />
        <Houses dawn={dawn} t={t} />
        <NeonSigns t={t} />

        {/* Fenerler: uzaktan yakına */}
        {FENER_CIFTLERI.map((_, k) => FENER_CIFTLERI.length - 1 - k).map((k) => {
          const z = pairZ(k);
          const s = 1 / z;
          const y = groundY(z);
          const h = 520 * s;
          return ([0, 1] as const).map((side) => {
            const x = edgeX(z, side === 0 ? -1 : 1) + (side === 0 ? 30 : -30) * s;
            const lit = lits[k][side];
            return (
              <React.Fragment key={`${k}-${side}`}>
                <div
                  style={{
                    position: "absolute",
                    left: x - 320 * s,
                    top: y - 60 * s,
                    width: 640 * s,
                    height: 130 * s,
                    borderRadius: "50%",
                    background: "radial-gradient(ellipse, rgba(255,190,100,0.5), rgba(255,170,80,0) 70%)",
                    opacity: lit,
                  }}
                />
                <div style={{ position: "absolute", left: x - (h * 0.36) / 2, top: y - h }}>
                  <Fener lit={lit} height={h} seed={`s${k}${side}`} />
                </div>
              </React.Fragment>
            );
          });
        })}

        <Fog gloom={gloom} dawn={dawn} />
        <Birds t={t} />
      </AbsoluteFill>

      {/* Karanlık yol: kenarlardan kapanan karanlık */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 60%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.85) 100%)",
          opacity: gloom,
        }}
      />
      {/* Ferahlık: güneşten gelen sıcak, aydınlık hava */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 80% 45% at 50% 45%, rgba(255,214,150,0.35), rgba(255,214,150,0) 75%)",
          opacity: dawn,
        }}
      />

      {/* Aydınlık sahnelerde üstteki yazının okunması için hafif koyu geçiş */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(28,18,8,0.7) 0%, rgba(28,18,8,0.45) 22%, rgba(28,18,8,0) 40%)",
          opacity: dawn,
        }}
      />

      {showCharacterMarker ? <CharacterMarker /> : null}
    </AbsoluteFill>
  );
};

const Sky: React.FC<{ dawn: number; t: number }> = ({ dawn, t }) => {
  const sunY = interpolate(dawn, [0, 1], [VP_Y + 80, VP_Y - 230]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #02030a 0%, #0a0f22 40%, #121a30 48%)" }} />
      <AbsoluteFill style={{ opacity: dawn, background: "linear-gradient(180deg, #6f93c6 0%, #b9c7d8 28%, #f4cf92 42%, #ffe2a8 48%)" }} />
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {Array.from({ length: 70 }, (_, i) => (
          <circle
            key={i}
            cx={random(`sx${i}`) * 1080}
            cy={random(`sy${i}`) * (VP_Y - 100)}
            r={0.6 + random(`sr${i}`) * 1.5}
            fill="#dfe6ff"
            opacity={(0.2 + random(`so${i}`) * 0.6) * (1 - dawn) * (0.75 + 0.25 * Math.sin(t * 2 + i))}
          />
        ))}
        {/* Uzakta cami: kubbe + minare */}
        <g fill={dawn > 0.5 ? "#6b5a4a" : "#05060a"} opacity={0.95}>
          <path d={`M470 ${VP_Y + 10} L470 ${VP_Y - 40} C470 ${VP_Y - 110}, 610 ${VP_Y - 110}, 610 ${VP_Y - 40} L610 ${VP_Y + 10} Z`} />
          <rect x={628} y={VP_Y - 240} width={14} height={250} />
          <path d={`M624 ${VP_Y - 240} L635 ${VP_Y - 300} L646 ${VP_Y - 240} Z`} />
        </g>
        <circle cx={635} cy={VP_Y - 215} r={4} fill="#ffd98a" opacity={0.9 * (1 - dawn) + 0.2} />
        {/* Güneş */}
        <circle cx={560} cy={sunY} r={70} fill="#fff1c9" opacity={dawn} style={{ filter: "blur(4px)" }} />
        <circle cx={560} cy={sunY} r={260} fill="#ffd690" opacity={dawn * 0.35} style={{ filter: "blur(30px)" }} />
      </svg>
    </AbsoluteFill>
  );
};

const Street: React.FC<{ avgLit: number; dawn: number }> = ({ avgLit, dawn }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="sokak-tas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1c1a18" />
        <stop offset="100%" stopColor="#3a332b" />
      </linearGradient>
    </defs>
    <path d={`M${VP_X - STREET_HALF} ${BOTTOM} L${VP_X + STREET_HALF} ${BOTTOM} L${VP_X + 4} ${VP_Y} L${VP_X - 4} ${VP_Y} Z`} fill="url(#sokak-tas)" />
    <rect x={0} y={BOTTOM} width={1080} height={1920 - BOTTOM} fill="#3a332b" />
    {/* Arnavut kaldırımı sıraları */}
    {Array.from({ length: 22 }, (_, i) => {
      const z = 1 + i * 0.42;
      const y = groundY(z);
      return <line key={i} x1={edgeX(z, -1)} y1={y} x2={edgeX(z, 1)} y2={y} stroke="#0f0d0b" strokeWidth={4 / z + 0.4} opacity={0.65} />;
    })}
    {Array.from({ length: 9 }, (_, i) => {
      const f = (i + 1) / 10;
      return <line key={`v${i}`} x1={VP_X - STREET_HALF + 2 * STREET_HALF * f} y1={BOTTOM} x2={VP_X} y2={VP_Y} stroke="#0f0d0b" strokeWidth={1.5} opacity={0.35} />;
    })}
    {/* Islak taşlarda sıcak yansıma */}
    <path
      d={`M${VP_X - STREET_HALF} ${BOTTOM} L${VP_X + STREET_HALF} ${BOTTOM} L${VP_X + 4} ${VP_Y} L${VP_X - 4} ${VP_Y} Z`}
      fill="#ffb565"
      opacity={0.12 * avgLit + 0.25 * dawn}
    />
  </svg>
);

/** İki yandaki eski evler: perspektif duvar parçaları, pencereler ve saçaklar. */
const Houses: React.FC<{ dawn: number; t: number }> = ({ dawn, t }) => {
  const zs = [1, 1.6, 2.3, 3.1, 4.1, 5.3, 6.8, 8.8, 11.5, 15];
  const palette = ["#2b2420", "#262a2e", "#2e2722", "#24252b", "#2a231f"];
  const dayPalette = ["#c9a985", "#b9b0a2", "#d1b08a", "#a9a59c", "#c4a07a"];
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      {([-1, 1] as const).map((side) =>
        zs.slice(0, -1).map((z1, i) => {
          const z2 = zs[i + 1];
          const x1 = edgeX(z1, side);
          const x2 = edgeX(z2, side);
          const y1 = groundY(z1);
          const y2 = groundY(z2);
          const top1 = y1 - WALL_H / z1;
          const top2 = y2 - WALL_H / z2;
          const outer = side === -1 ? -40 : 1120;
          const idx = (i + (side === 1 ? 2 : 0)) % palette.length;
          // Pencere: duvar parçasının ortasında
          const zm = (z1 + z2) / 2;
          const xm1 = edgeX(z1 + (z2 - z1) * 0.3, side);
          const xm2 = edgeX(z1 + (z2 - z1) * 0.7, side);
          const wy = (zz: number, f: number) => groundY(zz) - (WALL_H / zz) * f;
          const winLit = random(`w${side}${i}`) > 0.55 ? 1 : 0;
          const winGlow = winLit * interpolate(t, [15, 18], [0.8, 0.15], clamp) * (1 - dawn);
          return (
            <g key={`${side}-${i}`}>
              <path d={`M${x1} ${y1} L${x2} ${y2} L${x2} ${top2} L${x1} ${top1} Z`} fill={palette[idx]} />
              <path d={`M${x1} ${y1} L${x2} ${y2} L${x2} ${top2} L${x1} ${top1} Z`} fill={dayPalette[idx]} opacity={dawn * 0.85} />
              <path d={`M${x1} ${y1} L${outer} ${y1} L${outer} ${top1} L${x1} ${top1} Z`} fill={palette[idx]} opacity={i === 0 ? 1 : 0} />
              {/* Saçak */}
              <path d={`M${x1} ${top1} L${x2} ${top2}`} stroke="#120e0b" strokeWidth={14 / z1} />
              {/* Pencereler (iki kat) */}
              {[0.42, 0.72].map((f) => (
                <path
                  key={f}
                  d={`M${xm1} ${wy(z1 + (z2 - z1) * 0.3, f)} L${xm2} ${wy(z1 + (z2 - z1) * 0.7, f)} L${xm2} ${wy(z1 + (z2 - z1) * 0.7, f + 0.14)} L${xm1} ${wy(z1 + (z2 - z1) * 0.3, f + 0.14)} Z`}
                  fill={winGlow > 0.05 ? `rgba(255,190,110,${winGlow})` : dawn > 0.3 ? "#6d7f94" : "#0c0d10"}
                  stroke="#120e0b"
                  strokeWidth={4 / zm}
                />
              ))}
            </g>
          );
        }),
      )}
    </svg>
  );
};

/** "Huzuru başka yerlerde arar": duvarlarda soğuk, titrek neon tabelalar. */
const NeonSigns: React.FC<{ t: number }> = ({ t }) => {
  const env = interpolate(t, [19.4, 20.4, 23.6, 24.8], [0, 1, 1, 0], clamp);
  if (env <= 0) return null;
  const signs = [
    { z: 1.8, side: -1, f: 0.5, c: "60,220,255" },
    { z: 2.6, side: 1, f: 0.55, c: "255,70,180" },
    { z: 3.6, side: -1, f: 0.62, c: "255,70,180" },
    { z: 4.6, side: 1, f: 0.45, c: "60,220,255" },
    { z: 6.2, side: -1, f: 0.4, c: "120,255,160" },
    { z: 7.5, side: 1, f: 0.6, c: "255,70,180" },
  ] as const;
  return (
    <>
      {signs.map((sg, i) => {
        const s = 1 / sg.z;
        const x = edgeX(sg.z, sg.side) - sg.side * 60 * s;
        const y = groundY(sg.z) - WALL_H * s * sg.f;
        const w = 220 * s;
        const h = 90 * s;
        const blink = random(`nb${i}-${Math.floor(t * 9 + i)}`) > 0.25 ? 1 : 0.2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              borderRadius: 8 * s,
              border: `${Math.max(2, 6 * s)}px solid rgba(${sg.c},0.95)`,
              boxShadow: `0 0 ${60 * s}px rgba(${sg.c},0.9), inset 0 0 ${30 * s}px rgba(${sg.c},0.6)`,
              opacity: env * blink,
            }}
          />
        );
      })}
    </>
  );
};

/** Sis: karanlık bölümde yoğunlaşır, ferahlıkta dağılır. */
const Fog: React.FC<{ gloom: number; dawn: number }> = ({ gloom, dawn }) => (
  <>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 45% 30% at 50% ${(VP_Y / 1920) * 100}%, rgba(6,8,14,${0.95 * gloom}) 0%, rgba(6,8,14,${0.7 * gloom}) 50%, rgba(6,8,14,0) 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(80,100,130,0) 40%, rgba(80,100,130,0.35) 65%, rgba(80,100,130,0) 95%)",
        opacity: gloom * (1 - dawn),
      }}
    />
  </>
);

/** Ferahlık: güneş doğarken havalanan kuşlar. */
const Birds: React.FC<{ t: number }> = ({ t }) => {
  if (t < 27.5) return null;
  const p = t - 27.5;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 420 + i * 45 + p * (60 + i * 12);
        const y = VP_Y - 120 - i * 18 - p * (35 + i * 4);
        const flap = Math.sin(t * 12 + i) * 8;
        const op = interpolate(p, [0, 0.6, 8, 9], [0, 0.9, 0.9, 0], clamp);
        return (
          <path
            key={i}
            d={`M${x - 16} ${y + flap} Q${x - 8} ${y - 6}, ${x} ${y} Q${x + 8} ${y - 6}, ${x + 16} ${y + flap}`}
            fill="none"
            stroke="#3a2c22"
            strokeWidth={3}
            opacity={op}
          />
        );
      })}
    </svg>
  );
};

/** Önizlemede karakterin yeri: yürüyen genç yapay zekâ klibinden gelecek. */
const CharacterMarker: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      <g fill="rgba(255,217,160,0.06)" stroke="rgba(255,217,160,0.55)" strokeWidth={3} strokeDasharray="12 10">
        <circle cx={540} cy={1330} r={52} />
        <path d="M478 1395 C478 1380, 602 1380, 602 1395 L614 1560 L590 1740 L560 1740 L540 1600 L520 1740 L490 1740 L466 1560 Z" />
      </g>
    </svg>
    <div
      style={{
        position: "absolute",
        top: 1250,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: '"DejaVu Sans Mono", monospace',
        fontSize: 22,
        color: "rgba(255,217,160,0.85)",
        transform: "translateY(-60px)",
      }}
    >
      KARAKTER · yapay zekâ klibinden
    </div>
  </AbsoluteFill>
);
