import React from "react";
import { random, useCurrentFrame } from "remotion";

/**
 * Direk üstünde geleneksel fener. lit: 0 = sönük, 1 = tam yanıyor.
 * Yükseklik `height` px; taban (direğin dibi) bileşenin alt-orta noktasıdır.
 */
export const Fener: React.FC<{ lit: number; height: number; seed: string; glowScale?: number }> = ({
  lit,
  height,
  seed,
  glowScale = 1,
}) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame / 3.3 + random(seed) * 6) * 0.04 + (random(`${seed}-${Math.floor(frame / 2)}`) - 0.5) * 0.05;
  const l = Math.max(0, Math.min(1, lit)) * flicker;
  const w = height * 0.36;

  return (
    <svg width={w} height={height} viewBox="0 0 72 200" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`fg-${seed}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe2a0" stopOpacity={0.9} />
          <stop offset="30%" stopColor="#f5b04e" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#f5b04e" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Hale */}
      <circle cx={36} cy={42} r={95 * glowScale} fill={`url(#fg-${seed})`} opacity={l} />
      {/* Direk */}
      <rect x={33} y={70} width={6} height={130} fill="#15110d" />
      <rect x={27} y={192} width={18} height={8} rx={2} fill="#15110d" />
      {/* Fener gövdesi */}
      <path d="M22 26 L50 26 L46 18 L26 18 Z" fill="#1c1611" />
      <path d="M30 18 C30 8, 42 8, 42 18 Z" fill="#1c1611" />
      <circle cx={36} cy={6} r={3} fill="#1c1611" />
      <rect x={24} y={26} width={24} height={36} fill={l > 0.02 ? `rgba(255,${200 + 30 * l},${120 + 60 * l},${0.25 + 0.75 * l})` : "#2a2520"} />
      <path d="M24 26 L24 62 M36 26 L36 62 M48 26 L48 62" stroke="#1c1611" strokeWidth={2.4} />
      <path d="M20 62 L52 62 L46 70 L26 70 Z" fill="#1c1611" />
      {/* Alev çekirdeği */}
      {l > 0.02 ? <ellipse cx={36} cy={46} rx={4 * l} ry={8 * l} fill="#fffbe6" opacity={0.95} /> : null}
    </svg>
  );
};
