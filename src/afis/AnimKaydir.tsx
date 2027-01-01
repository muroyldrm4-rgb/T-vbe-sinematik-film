import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BLUE, GOLD, GOLD_HI, Minare, NAVY, NAVY_DEEP, RED, UNI } from "./AfisCumartesi";
import { AlarmIkon, Baslik, Foto, KisilerIkon, LogoRozet, SHADOW, YeniAfisProps } from "./AfisYeni";

/**
 * "Kaydırarak uyan" animasyonu — 15 sn, 1080x1920, 30 fps.
 * Kamera telefona yakın başlar: alarm ekranı (melodi) → parmak yukarı kaydırır → kilit ekranı,
 * bildirimler zıplayarak gelir (ding) → kamera geri çekilir, afişin tamamı görünür.
 * Ses: public/media/afis/kaydir_ses.wav (aynı zamanlamayla sentezlendi).
 */
export const KAYDIR_DURATION = 450;

const T = {
  telefon: 0,
  parmak: 112,
  kaydirBas: 150,
  kaydirSon: 178,
  n1: 186,
  n2: 216,
  n3: 246,
  geriBas: 280,
  geriSon: 336,
  kapanis: 340,
};

export const AnimKaydir: React.FC<YeniAfisProps> = ({ gun, ay, haftaGunu, saat, cami, ikram, fotolar, alarm = "06:00" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const sp = (at: number, damping = 14, mass = 0.8) => spring({ frame: frame - at, fps, config: { damping, mass } });

  // Telefon geometrisi (Story afişiyle aynı)
  const SC = 1.14;
  const PX = 250;
  const PY = 500;
  const PW = 580;
  const PH = 968;
  const SW = PW - 28;
  const SH = PH - 28;
  const CY = PY + (PH * SC) / 2;

  // Kamera: telefona yakın → geri çekil
  const geri = interpolate(frame, [T.geriBas, T.geriSon], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cam = 1.6 - 0.6 * geri;
  const rot = -3 * geri;

  const telefonY = (1 - sp(T.telefon, 16)) * 1400;
  const alarmCaliyor = frame >= 24 && frame < T.kaydirBas;
  const sallan = alarmCaliyor ? Math.sin(frame * 2.3) * 0.9 * (Math.floor(frame / 14) % 2 === 0 ? 1 : 0) : 0;

  // Kaydırma
  const kay = interpolate(frame, [T.kaydirBas, T.kaydirSon], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const parmakOp = interpolate(frame, [T.parmak, T.parmak + 10, T.kaydirSon - 4, T.kaydirSon + 6], [0, 1, 1, 0], clamp);
  const parmakBas = interpolate(frame, [T.parmak + 10, T.parmak + 22, T.kaydirBas - 6, T.kaydirBas], [1, 0.82, 0.82, 0.82], clamp);
  const parmakY = SH - 120 - kay * 560;

  const gunAdi = haftaGunu.charAt(0) + haftaGunu.slice(1).toLocaleLowerCase("tr");
  const ayAdi = ay.charAt(0) + ay.slice(1).toLocaleLowerCase("tr");
  const camiAdi = cami
    .split(" ")
    .map((w) => w.charAt(0) + w.slice(1).toLocaleLowerCase("tr"))
    .join(" ");
  const ikramMetni = ikram.charAt(0) + ikram.slice(1).toLocaleLowerCase("tr");

  const pop = (at: number) => {
    const v = sp(at, 9, 0.6);
    return { opacity: interpolate(frame - at, [0, 5], [0, 1], clamp), transform: `scale(${0.55 + 0.45 * v})` };
  };

  const bildirim = (ikon: React.ReactNode, ikonBg: string, uygulama: string, zaman: string, baslik: string, govde: React.ReactNode, ek?: React.ReactNode) => (
    <div
      style={{
        margin: "0 18px 14px",
        padding: "18px 20px",
        borderRadius: 30,
        background: "rgba(245,245,250,0.86)",
        color: "#121826",
        boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
        display: "flex",
        gap: 16,
      }}
    >
      <div style={{ width: 60, height: 60, flexShrink: 0, borderRadius: 15, background: ikonBg, display: "flex", alignItems: "center", justifyContent: "center" }}>{ikon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 19, letterSpacing: 1.5, color: "#5B6273" }}>
          <span>{uygulama}</span>
          <span style={{ letterSpacing: 0 }}>{zaman}</span>
        </div>
        <div style={{ fontWeight: 900, fontSize: 27, lineHeight: 1.15, marginTop: 4 }}>{baslik}</div>
        <div style={{ fontWeight: 600, fontSize: 22, lineHeight: 1.3, marginTop: 4, color: "#2A3142" }}>{govde}</div>
        {ek}
      </div>
    </div>
  );

  // Alarm ekranındaki nabız halkaları
  const halkalar = [0, 1, 2].map((k) => {
    const p = ((frame + k * 14) % 42) / 42;
    return <div key={k} style={{ position: "absolute", left: "50%", top: "50%", width: 130, height: 130, marginLeft: -65, marginTop: -65, borderRadius: "50%", border: `3px solid ${GOLD_HI}`, transform: `scale(${1 + p * 1.2})`, opacity: (1 - p) * 0.8 }} />;
  });
  const parilti = ((frame * 14) % 900) - 300;

  return (
    <AbsoluteFill style={{ fontFamily: UNI, color: "#fff", background: NAVY_DEEP, overflow: "hidden" }}>
      <Audio src={staticFile("media/afis/kaydir_ses.wav")} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `540px ${CY}px` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 58%, #1E4A99 0%, ${NAVY} 55%, ${NAVY_DEEP} 100%)` }} />
        <div style={{ opacity: interpolate(geri, [0.35, 0.9], [0, 1], clamp) }}>
          <Baslik top={206} />
          <LogoRozet top={202} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center", opacity: interpolate(geri, [0.3, 0.8], [0, 1], clamp) }}>
          <div style={{ fontWeight: 900, fontSize: 74, lineHeight: 1, textShadow: SHADOW }}>
            <span style={{ color: GOLD }}>HAYDİ, </span>SABAH NAMAZINA!
          </div>
        </div>

        {/* telefon */}
        <div
          style={{
            position: "absolute",
            left: PX,
            top: PY,
            width: PW,
            height: PH,
            borderRadius: 86,
            background: "linear-gradient(145deg, #3A4152, #12151D 40%, #2A2F3B)",
            padding: 14,
            boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.12)",
            transform: `translateY(${telefonY}px) scale(${SC}) rotate(${rot + sallan}deg)`,
            transformOrigin: "50% 0%",
          }}
        >
          <div style={{ position: "relative", width: SW, height: SH, borderRadius: 72, overflow: "hidden", background: "#000" }}>
            {/* duvar kâğıdı + kilit ekranı */}
            <AbsoluteFill style={{ transform: `scale(${1.08 - 0.08 * kay})` }}>
              <Foto src={fotolar[0]} pos="50% 40%" />
            </AbsoluteFill>
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,16,40,0.55) 0%, rgba(8,16,40,0.25) 30%, rgba(8,16,40,0.55) 60%, rgba(8,16,40,0.85) 100%)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 82, textAlign: "center", textShadow: "0 2px 14px rgba(0,0,0,0.5)" }}>
              <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 1 }}>
                {gunAdi}, {gun} {ayAdi}
              </div>
              <div style={{ fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: -2, marginTop: 2 }}>{alarm}</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 54 }}>
              <div style={pop(T.n1)}>{bildirim(<AlarmIkon />, "#F2994A", "ALARM", "şimdi", "Sabah namazı vakti!", <>Kalk yiğidim, namaz {saat}'da.</>)}</div>
              <div style={pop(T.n2)}>
                {bildirim(
                  <Minare h={46} />,
                  NAVY,
                  "FECRİN YİĞİTLERİ",
                  "1 dk önce",
                  `${camiAdi}'nde buluşuyoruz`,
                  <>
                    {gun} {ayAdi} {gunAdi} · {saat} sabah namazı.
                    <br />
                    <span style={{ color: RED, fontWeight: 700 }}>{ikramMetni} var!</span>
                  </>,
                )}
              </div>
              <div style={pop(T.n3)}>
                {bildirim(
                  <KisilerIkon />,
                  BLUE,
                  "KARDEŞLERİN",
                  "2 dk önce",
                  "Seni bekliyoruz!",
                  <>Arkadaşını da getir.</>,
                  <div style={{ height: 138, borderRadius: 14, overflow: "hidden", marginTop: 10 }}>
                    <Foto src={fotolar[0]} pos="50% 58%" />
                  </div>,
                )}
              </div>
            </div>

            {/* alarm ekranı — yukarı kayarak açılır */}
            <AbsoluteFill style={{ transform: `translateY(${-kay * (SH + 40)}px)` }}>
              <AbsoluteFill style={{ overflow: "hidden" }}>
                <Foto src={fotolar[0]} pos="50% 40%" style={{ filter: "blur(22px) brightness(0.5)", transform: "scale(1.2)" }} />
              </AbsoluteFill>
              <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,26,60,0.75), rgba(10,26,60,0.55) 50%, rgba(10,26,60,0.85))" }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 104, textAlign: "center" }}>
                <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: 6, color: "#C9D2E6" }}>ALARM</div>
                <div style={{ fontWeight: 700, fontSize: 168, lineHeight: 1, letterSpacing: -2, marginTop: 4 }}>{alarm}</div>
                <div style={{ fontWeight: 700, fontSize: 36, color: GOLD_HI, marginTop: 6 }}>Sabah namazı vakti</div>
              </div>
              {/* nabız halkaları + alarm simgesi */}
              <div style={{ position: "absolute", left: "50%", top: 470, width: 0, height: 0 }}>
                {halkalar}
                <div style={{ position: "absolute", left: -65, top: -65, width: 130, height: 130, borderRadius: "50%", background: "#F2994A", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.05 * Math.sin(frame * 0.6)})`, boxShadow: "0 0 40px rgba(242,153,74,0.6)" }}>
                  <div style={{ transform: "scale(2)" }}>
                    <AlarmIkon />
                  </div>
                </div>
              </div>
              {/* ertele yok */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 612, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ position: "relative", width: 250, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 30, letterSpacing: 4, color: "rgba(255,255,255,0.55)" }}>
                  ERTELE
                  <div style={{ position: "absolute", left: 50, right: 50, top: 33, height: 4, background: RED, transform: "rotate(-8deg)", borderRadius: 2 }} />
                </div>
                <div style={{ fontWeight: 900, fontSize: 28, color: "#FF5A5F", marginTop: 12 }}>Ertelemek yok!</div>
              </div>
              {/* kaydır */}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, textAlign: "center" }}>
                {[0, 1].map((k) => (
                  <svg key={k} width={44} height={22} viewBox="0 0 44 22" style={{ display: "block", margin: "0 auto", opacity: 0.35 + 0.65 * ((Math.sin(frame * 0.25 - k * 1.2) + 1) / 2) }}>
                    <path d="M4 18L22 4l18 14" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ))}
                <div
                  style={{
                    marginTop: 10,
                    fontWeight: 700,
                    fontSize: 32,
                    backgroundImage: `linear-gradient(90deg, rgba(255,255,255,0.45) ${parilti}px, #fff ${parilti + 120}px, rgba(255,255,255,0.45) ${parilti + 240}px)`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  Uyanmak için yukarı kaydır
                </div>
              </div>
            </AbsoluteFill>

            {/* parmak */}
            <div
              style={{
                position: "absolute",
                left: SW / 2 - 50,
                top: parmakY,
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.55)",
                border: "3px solid rgba(255,255,255,0.9)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
                opacity: parmakOp,
                transform: `scale(${parmakBas})`,
              }}
            />

            <div style={{ position: "absolute", left: "50%", top: 20, width: 160, height: 44, marginLeft: -80, borderRadius: 24, background: "#000" }} />
            <div style={{ position: "absolute", left: "50%", bottom: 18, width: 180, height: 8, marginLeft: -90, borderRadius: 4, background: "#fff", opacity: 0.9 }} />
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1640, textAlign: "center", opacity: interpolate(frame, [T.kapanis, T.kapanis + 16], [0, 1], clamp), transform: `translateY(${(1 - sp(T.kapanis, 12)) * 40}px)` }}>
          <div style={{ fontWeight: 700, fontSize: 40, textShadow: SHADOW }}>
            Alarmını kur, <span style={{ color: GOLD }}>kardeşini de uyandır!</span>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${GOLD}, ${BLUE})` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
