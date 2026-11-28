import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

const PARTICLES = Array.from({ length: 70 }, (_, i) => ({
  x: random(`gx-${i}`) * 1080,
  y: random(`gy-${i}`) * 1920,
  r: 1 + random(`gr-${i}`) * 3.2,
  vy: -0.15 - random(`gv-${i}`) * 0.45,
  vx: (random(`gvx-${i}`) - 0.5) * 0.2,
  op: 0.2 + random(`go-${i}`) * 0.6,
  ph: random(`gp-${i}`) * 6.28,
  star: random(`gs-${i}`) > 0.9,
}));

/** Süzülen altın toz ve küçük dört köşeli yıldızlar (referans videodaki ışıltılar). */
export const GoldDust: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        {PARTICLES.map((p, i) => {
          const y = (((p.y + p.vy * frame) % 1920) + 1920) % 1920;
          const x = p.x + p.vx * frame + Math.sin(frame / 40 + p.ph) * 8;
          const tw = 0.55 + 0.45 * Math.sin(frame / 14 + p.ph);
          if (p.star) {
            const s = p.r * 4 * tw;
            return (
              <path
                key={i}
                d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`}
                fill="#f6dc9a"
                opacity={p.op * tw}
              />
            );
          }
          return <circle key={i} cx={x} cy={y} r={p.r} fill="#f2cf7e" opacity={p.op * tw * 0.8} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
