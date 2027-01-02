import React from "react";
import { Composition, Folder } from "remotion";
import { ACILIS_DURATION, VIDEO } from "./config/video";
import { AcilisSahnesi } from "./scenes/AcilisSahnesi";
import { SabahNamaziReels } from "./reels/SabahNamaziReels";
import { REELS_DURATION } from "./reels/timeline";
import { EtkinlikReels } from "./etkinlik/EtkinlikReels";
import { DURATION as ETKINLIK_DURATION } from "./etkinlik/timeline";
import { DAVET2_DURATION, DavetReels2 } from "./davet2/DavetReels2";
import { HATIRA_DURATION, HatiraReels } from "./etkinlik3/HatiraReels";
import { HatiraKapak } from "./etkinlik3/HatiraKapak";
import { AfisCumartesi } from "./afis/AfisCumartesi";
import { AnimKaydir, KAYDIR_DURATION } from "./afis/AnimKaydir";
import { AfisBildirim, AfisBilet, AfisSafak, AfisTamFoto } from "./afis/AfisYeni";
import { HATIRA19_DURATION, Hatira19 } from "./etkinlik4/Hatira19";
import { HATIRA2OCAK_DURATION, Hatira2Ocak } from "./etkinlik5/Hatira2Ocak";
import { SafakKapak } from "./etkinlik4/SafakKapak";

/**
 * Tövbe – Dönmek İçin Geç Değil
 * Sahneler burada kaydedilir. İlk etap: yalnızca 8 sn'lik açılış sahnesi.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Folder name="Reels">
      {/* Ricâlü'l-Fecr — sabah namazı daveti (orijinal görüntü + animasyonlu yazılar + duyuru) */}
      <Composition
        id="SabahNamaziReels"
        component={SabahNamaziReels}
        durationInFrames={REELS_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      {/* Ricâlü'l-Fecr — etkinlik özeti "Sabahın Yiğitleri" (müzik temposuna göre montaj + davet) */}
      <Composition
        id="EtkinlikReels"
        component={EtkinlikReels}
        durationInFrames={ETKINLIK_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      {/* Aynı video: müziksiz, yazısız, amblemsiz */}
      <Composition
        id="EtkinlikReels-Temiz"
        component={EtkinlikReels}
        durationInFrames={ETKINLIK_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ clean: true }}
      />
      {/* 2. sabah namazı daveti (12 Aralık) — geçen haftanın görüntüleri, 25 sn */}
      <Composition
        id="DavetReels2"
        component={DavetReels2}
        durationInFrames={DAVET2_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      {/* 12 Aralık etkinliği hatırası — toplu fotoğrafla açılış/kapanış, yazısız, 50 sn */}
      <Composition
        id="HatiraReels"
        component={HatiraReels}
        durationInFrames={HATIRA_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      {/* 19 Aralık hatırası — ağır çekim, gencin sesi, 40 sn */}
      <Composition id="Hatira19" component={Hatira19} durationInFrames={HATIRA19_DURATION} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
      <Composition id="Hatira2Ocak" component={Hatira2Ocak} durationInFrames={HATIRA2OCAK_DURATION} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
      {/* 19 Aralık kapağı (şafak, tam ekran) */}
      <Composition id="Hatira19SafakKapak" component={SafakKapak} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
      <Composition id="Hatira2OcakKapak" component={SafakKapak} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} defaultProps={{ bg: "media/etkinlik5/hazir/kapak_yuruyus.jpg" }} />
      {/* 19 Aralık kapağı */}
      <Composition id="Hatira19Kapak" component={HatiraKapak} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} defaultProps={{ bg: "media/etkinlik4/hazir/kapak_bg.jpg", grup: "media/etkinlik4/hazir/kapak_grup.jpg" }} />
      {/* Hatıra Reels kapağı (tek kare) */}
      <Composition id="HatiraKapak" component={HatiraKapak} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    </Folder>
    <Folder name="Afis">
      {/* Sabah namazı afişi — Instagram gönderisi 1080x1350 */}
      <Composition
        id="Afis-19Aralik"
        component={AfisCumartesi}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{ gun: "19", ay: "ARALIK", haftaGunu: "CUMARTESİ", saat: "06.00", cami: "ŞEHİTLER CAMİİ", ikram: "ÇORBA İKRAMI" }}
      />
      <Composition
        id="Afis-2Ocak"
        component={AfisCumartesi}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.00",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          kolaj: ["media/afis/k_mihrap.jpg", "media/afis/k_grup.jpg", "media/afis/k_oturan.jpg"],
        }}
      />
      <Composition
        id="Afis-2Ocak-A-Safak"
        component={AfisSafak}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.00",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
      <Composition
        id="Afis-2Ocak-B-TamFoto"
        component={AfisTamFoto}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.00",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
      <Composition
        id="Afis-2Ocak-C-Bilet"
        component={AfisBilet}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.00",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
      <Composition
        id="Afis-2Ocak-F-Bildirim"
        component={AfisBildirim}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1350}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.19",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
      <Composition
        id="Afis-2Ocak-F-Bildirim-Story"
        component={AfisBildirim}
        durationInFrames={1}
        fps={VIDEO.fps}
        width={1080}
        height={1920}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.19",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
      <Composition
        id="Afis-2Ocak-F-Animasyon"
        component={AfisBildirim}
        durationInFrames={450}
        fps={VIDEO.fps}
        width={1080}
        height={1920}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.19",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
          anim: true,
        }}
      />
      <Composition
        id="Afis-2Ocak-Kaydir-Animasyon"
        component={AnimKaydir}
        durationInFrames={KAYDIR_DURATION}
        fps={VIDEO.fps}
        width={1080}
        height={1920}
        defaultProps={{
          gun: "2",
          ay: "OCAK",
          haftaGunu: "CUMARTESİ",
          saat: "06.19",
          cami: "ŞEHİTLER CAMİİ",
          ikram: "ÇORBA İKRAMI",
          fotolar: ["media/afis/o_mihrap.jpg", "media/afis/o_grup.jpg", "media/afis/o_oturan.jpg"] as [string, string, string],
        }}
      />
    </Folder>
    <Folder name="Tovbe">
      {/* Önizleme: eksik medya uyarısı kadrajda görünür */}
      <Composition
        id="AcilisSahnesi"
        component={AcilisSahnesi}
        durationInFrames={ACILIS_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ showPlaceholderInfo: true, showSubtitles: true }}
      />
      {/* Temiz sürüm: uyarı etiketi olmadan (gerçek medya gelince final için) */}
      <Composition
        id="AcilisSahnesi-Temiz"
        component={AcilisSahnesi}
        durationInFrames={ACILIS_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ showPlaceholderInfo: false, showSubtitles: true }}
      />
    </Folder>
    </>
  );
};
