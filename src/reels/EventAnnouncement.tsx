import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GOLD, GOLD_LIGHT } from "./AnimatedCaption";
import { FONT_FAMILY } from "./fonts";
import { CalendarIcon, PinIcon, SoupIcon, SunriseIcon } from "./icons";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TITLE = "RICÂLÜ’L-FECR";

/**
 * Son 8 saniye: hareketli etkinlik duyurusu.
 * Arka plan: Şehitler Camii fotoğrafı (kullanıcıdan). Video bulanıklaşırken fotoğraf belirir,
 * süre boyunca hafif bulanık (5 px) ve yavaşça tabelaya doğru itilir. "ŞEHİTLER CAMİİ" tabelası (y ≈ 800–960)
 * hiçbir öğeyle örtülmez. Öğeler vuruşlara göre sırayla gelir; alt bölüm
 * (≈ y 1460–1920) amblem için boş bırakılır.
 */
type Props = {
  /** Bir vuruşun kare sayısı (müziğe göre) */
  beat?: number;
  /** Arka plan görseli (public/ altına göre) */
  bg?: string;
  subtitle?: string;
  /** Altın şerit satırları: ilki büyük, sonrakiler vuruş arayla */
  slogan?: string[];
  date?: string;
  /** Öğeler bu kadar kare sonra başlar (öncesinde arka plan net görünür) */
  delay?: number;
  /** true: arka plan baştan tam görünür ve netten bulanığa geçer (çapraz geçiş yok) */
  blurIn?: boolean;
  /** VAKİT satırının ikonu (varsayılan: doğan güneş) */
  vakitIcon?: React.FC<{ size?: number; progress?: number }>;
};

export const EventAnnouncement: React.FC<Props> = ({
  beat = 18,
  bg = "media/foto/sehitler_camii_9x16.jpg",
  subtitle = "SABAHIN ADAMLARI",
  slogan = ["Haydi gençler, haydi çocuklar!", "Sabah namazında buluşalım", "Fecrin kahramanları siz olun!"],
  date = "5 Aralık Cumartesi",
  delay = 0,
  blurIn = false,
  vakitIcon,
}) => {
  const B = beat;
  const frame0 = useCurrentFrame();
  const frame = frame0 - delay;
  const { fps, durationInFrames } = useVideoConfig();

  // Fotoğraf: videonun üzerine çapraz geçiş + yerine oturma, sonra yavaş itme (tabela sabit kalır)
  const photoIn = blurIn ? 1 : interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const settle = blurIn ? 0 : interpolate(frame, [4, 30], [0.08, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const push = interpolate(frame0, [0, durationInFrames], [1.0, 1.08], clamp);
  const bgBlur = blurIn ? interpolate(frame, [0, 24], [0, 9], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 5 + settle * 40;

  // Şafak ışığı: aşağıdan yükselen sıcak parıltı
  const dawn = interpolate(frame, [0, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const breathe = 1 + 0.04 * Math.sin(frame / 14);

  // Üst güneş ikonu
  const sunP = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 90 } });
  const rays = interpolate(frame, [10, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  // Başlık: harf harf maske içinden yükselir
  const titleStart = B; // 1. vuruş
  const shine = interpolate((frame - 60) % 75, [0, 30], [-40, 140], clamp);

  // Alt başlık + yan çizgiler
  const subP = interpolate(frame, [titleStart + B, titleStart + B + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  // Davet
  const invStart = 3 * B;
  const invSp = spring({ frame: frame - invStart, fps, config: { damping: 11, stiffness: 160, mass: 0.6 } });
  const line2 = interpolate(frame, [invStart + B, invStart + B + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const line3 = interpolate(frame, [invStart + 2 * B, invStart + 2 * B + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const rows = [
    { label: "TARİH", value: date, Icon: CalendarIcon },
    { label: "VAKİT", value: "Sabah Namazında", Icon: vakitIcon ?? SunriseIcon },
    { label: "YER", value: "Şehitler Camii", Icon: PinIcon },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, color: "#fff" }}>
      {/* Arka plan fotoğrafı: Şehitler Camii */}
      <AbsoluteFill style={{ opacity: photoIn, overflow: "hidden" }}>
        <Img
          src={staticFile(bg)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transformOrigin: "50% 47%",
            transform: `translateY(-80px) scale(${(push + settle) * 1.1})`,
            filter: `saturate(1.05) contrast(1.04) blur(${bgBlur}px)`,
          }}
        />
      </AbsoluteFill>

      {/* Renk katmanı: üstte lacivert şafak (başlık okunurluğu), ortada tabela açık, altta amblem alanı koyu */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6,10,28,0.92) 0%, rgba(8,14,36,0.80) 24%, rgba(10,16,40,0.35) 38%, rgba(10,16,40,0.08) 44%, rgba(10,16,40,0.10) 50%, rgba(8,10,24,0.55) 56%, rgba(6,8,18,0.70) 74%, rgba(4,5,12,0.92) 100%)",
          opacity: dawn,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 900px 460px at 50% ${560 - 60 * dawn}px, rgba(255,170,70,${0.30 * dawn}), rgba(255,120,40,${0.08 * dawn}) 45%, transparent 72%)`,
          transform: `scale(${breathe})`,
        }}
      />

      {/* Altın toz parçacıkları */}
      {new Array(18).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const speed = 0.6 + random(`s${i}`) * 1.4;
        const y = 760 - ((frame * speed * 1.6 + random(`y${i}`) * 700) % 700);
        const r = 2 + random(`r${i}`) * 4;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / (10 + i) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(frame / 25 + i) * 14,
              top: y,
              width: r,
              height: r,
              borderRadius: "50%",
              background: GOLD_LIGHT,
              boxShadow: `0 0 ${r * 3}px ${GOLD}`,
              opacity: tw * dawn * 0.8,
            }}
          />
        );
      })}

      {/* İçerik bloğu */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 196 }}>
        {/* Güneş ikonu */}
        <div style={{ transform: `translateY(${(1 - sunP) * 40}px) scale(${0.6 + 0.4 * sunP})`, opacity: sunP, marginBottom: 26 }}>
          <svg width={150} height={92} viewBox="0 0 150 92">
            <defs>
              <linearGradient id="sunG" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={GOLD_LIGHT} />
                <stop offset="1" stopColor="#E8901E" />
              </linearGradient>
            </defs>
            {new Array(9).fill(0).map((_, i) => {
              const a = Math.PI + (i / 8) * Math.PI;
              const r1 = 44;
              const r2 = 44 + 22 * rays;
              return (
                <line
                  key={i}
                  x1={75 + Math.cos(a) * r1}
                  y1={78 + Math.sin(a) * r1}
                  x2={75 + Math.cos(a) * r2}
                  y2={78 + Math.sin(a) * r2}
                  stroke={GOLD}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={rays}
                />
              );
            })}
            <path d="M40 78a35 35 0 0 1 70 0z" fill="url(#sunG)" />
            <rect x="8" y="80" width={134 * rays} height="5" rx="2.5" fill={GOLD} transform={`translate(${67 * (1 - rays)} 0)`} />
          </svg>
        </div>

        {/* Başlık */}
        <div style={{ position: "relative", display: "flex", overflow: "hidden", padding: "16px 10px 6px" }}>
          {TITLE.split("").map((ch, i) => {
            const st = titleStart + i * 1.6;
            const sp = spring({ frame: frame - st, fps, config: { damping: 15, stiffness: 170, mass: 0.6 } });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  fontWeight: 900,
                  fontSize: 110,
                  lineHeight: 1.1,
                  letterSpacing: 1,
                  transform: `translateY(${(1 - sp) * 130}px) rotate(${(1 - sp) * 8}deg)`,
                  opacity: Math.min(1, sp * 1.4),
                  backgroundImage: `linear-gradient(105deg, #fff 0%, #fff ${shine - 12}%, ${GOLD_LIGHT} ${shine}%, #fff ${shine + 12}%, #fff 100%)`,
                  backgroundSize: `${TITLE.length * 100}% 100%`,
                  backgroundPosition: `${(i / (TITLE.length - 1)) * 100}% 0`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.6))",
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        {/* Alt başlık */}
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 8, opacity: subP }}>
          <div style={{ height: 3, width: 110 * subP, background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
          <div
            style={{
              fontWeight: 700,
              fontSize: 46,
              letterSpacing: 4 + 8 * subP,
              color: GOLD,
              textShadow: "0 4px 16px rgba(0,0,0,0.6)",
              transform: `translateY(${(1 - subP) * 20}px)`,
            }}
          >
            {subtitle}
          </div>
          <div style={{ height: 3, width: 110 * subP, background: `linear-gradient(270deg, transparent, ${GOLD})` }} />
        </div>

        {/* Davet */}
        <div
          style={{
            marginTop: 36,
            padding: "14px 46px 16px",
            borderRadius: 40,
            background: `linear-gradient(90deg, ${GOLD} 0%, #F0A63A 100%)`,
            color: "#1a1206",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            boxShadow: `0 12px 40px rgba(245,170,60,${0.45 * invSp}), 0 0 0 ${8 * Math.max(0, 1 - Math.abs(frame - invStart - 8) / 10)}px rgba(255,220,140,0.35)`,
            transform: `scale(${0.4 + 0.6 * invSp})`,
            opacity: Math.min(1, invSp * 1.5),
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 42, letterSpacing: 0.5, lineHeight: 1.15 }}>{slogan[0]}</div>
          {/* 2. ve 3. satır birer vuruş arayla gelir */}
          {slogan.slice(1).map((text, i) => ({ text, p: i === 0 ? line2 : line3 })).map((l) => (
            <div
              key={l.text}
              style={{
                fontWeight: 700,
                fontSize: 36,
                lineHeight: 1.15,
                letterSpacing: 0.3,
                opacity: l.p,
                transform: `translateY(${(1 - l.p) * 14}px)`,
              }}
            >
              {l.text}
            </div>
          ))}
        </div>

        {/* Bilgi satırları */}
        <div style={{ position: "absolute", top: 1010, display: "flex", flexDirection: "column", gap: 16, width: 860 }}>
          {rows.map((r, i) => {
            const st = 6 * B + i * B; // davetin son satırından bir vuruş sonra
            const sp = spring({ frame: frame - st, fps, config: { damping: 16, stiffness: 120 } });
            const iconP = interpolate(frame, [st + 4, st + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const dir = i % 2 === 0 ? -1 : 1;
            return (
              <div
                key={r.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 30,
                  padding: "14px 30px",
                  borderRadius: 30,
                  background: "linear-gradient(90deg, rgba(14,18,38,0.78), rgba(14,18,38,0.55))",
                  border: "1.5px solid rgba(255,214,140,0.35)",
                  boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
                  backdropFilter: "blur(10px)",
                  transform: `translateX(${dir * (1 - sp) * 700}px)`,
                  opacity: Math.min(1, sp * 1.3),
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    flexShrink: 0,
                    borderRadius: 26,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: `linear-gradient(145deg, ${GOLD_LIGHT}, ${GOLD} 55%, #E0901C)`,
                    boxShadow: `0 6px 22px rgba(245,180,70,0.45)`,
                    transform: `rotate(${(1 - iconP) * -20}deg)`,
                  }}
                >
                  <r.Icon size={48} progress={iconP} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: 5, color: GOLD }}>{r.label}</div>
                  <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.1 }}>{r.value}</div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Not şeridi: çorba ikramı — kartlardan bir vuruş sonra, ortadan açılır */}
        {(() => {
          const st = 9 * B;
          const open = interpolate(frame, [st, st + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const txt = interpolate(frame, [st + 8, st + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const glow = 0.35 + 0.25 * Math.sin((frame - st) / 9);
          return (
            <div
              style={{
                position: "absolute",
                top: 1408,
                width: 900,
                height: 84,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
                borderRadius: 999,
                background: "linear-gradient(90deg, rgba(40,26,6,0.82), rgba(70,44,10,0.85), rgba(40,26,6,0.82))",
                border: `2px solid ${GOLD}`,
                boxShadow: `0 0 ${26 * open}px rgba(245,192,74,${glow * open}), 0 14px 34px rgba(0,0,0,0.45)`,
                clipPath: `inset(0 ${50 * (1 - open)}% round 999px)`,
                opacity: open > 0 ? 1 : 0,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(145deg, ${GOLD_LIGHT}, ${GOLD} 55%, #E0901C)`,
                  opacity: txt,
                  transform: `scale(${0.6 + 0.4 * txt})`,
                }}
              >
                <SoupIcon size={42} progress={txt} t={frame} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 32, letterSpacing: 0.3, whiteSpace: "nowrap", opacity: txt, transform: `translateY(${(1 - txt) * 10}px)` }}>
                Namaz sonrası <span style={{ color: GOLD, fontWeight: 800 }}>çorba ikramımız</span> olacaktır
              </div>
            </div>
          );
        })()}
        {/* Altta amblem için doğal boşluk (bilerek boş, y ≈ 1480–1920) */}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
