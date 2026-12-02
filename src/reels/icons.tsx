import React from "react";

type P = { size?: number; color?: string; progress?: number };

/** Çizgi ikonlar; `progress` (0–1) çizim animasyonu için stroke-dashoffset kullanır. */
const dash = (progress: number, len: number) => ({
  strokeDasharray: len,
  strokeDashoffset: len * (1 - progress),
});

export const CalendarIcon: React.FC<P> = ({ size = 56, color = "#1a1206", progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="9" width="36" height="33" rx="6" style={dash(progress, 140)} />
    <path d="M6 19h36" style={dash(progress, 36)} />
    <path d="M16 5v8M32 5v8" style={dash(progress, 20)} />
    <g fill={color} stroke="none" opacity={progress}>
      <circle cx="16" cy="27" r="2.4" />
      <circle cx="24" cy="27" r="2.4" />
      <circle cx="32" cy="27" r="2.4" />
      <circle cx="16" cy="35" r="2.4" />
      <circle cx="24" cy="35" r="2.4" />
    </g>
  </svg>
);

/** Vakit: ufuktan doğan güneş (sabah/fecr) */
export const SunriseIcon: React.FC<P> = ({ size = 56, color = "#1a1206", progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 32a12 12 0 0 1 24 0" style={dash(progress, 40)} />
    <path d="M4 38h40" style={dash(progress, 40)} />
    <g opacity={progress}>
      <path d="M24 8v6M9.5 15.5l4.2 4.2M38.5 15.5l-4.2 4.2M3.5 29h5M39.5 29h5" />
    </g>
  </svg>
);

export const ClockIcon: React.FC<P> = ({ size = 56, color = "#1a1206", progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="24" cy="24" r="18" style={dash(progress, 114)} />
    <path d="M24 13v11l7 5" style={dash(progress, 24)} />
  </svg>
);

export const PinIcon: React.FC<P> = ({ size = 56, color = "#1a1206", progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 44s-14-12.5-14-24a14 14 0 0 1 28 0c0 11.5-14 24-14 24z" style={dash(progress, 110)} />
    <circle cx="24" cy="20" r="5" style={dash(progress, 32)} />
  </svg>
);
