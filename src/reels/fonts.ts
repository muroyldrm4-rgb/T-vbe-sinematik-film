import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Modern geometrik sans (Uni Sans tarzı) — Montserrat, yerel woff2 dosyalarından.
 * latin + latin-ext alt kümeleri: Türkçe (ç ğ ı İ ö ş ü) ve Â/Ü şapkalı harfler için.
 * Arapça tarzı yazı tipi kullanılmaz.
 */
export const FONT_FAMILY = "ReelsSans";

const WEIGHTS = [500, 600, 700, 800, 900] as const;
let started = false;

export const ensureFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Montserrat yükleniyor");
  const faces: FontFace[] = [];
  for (const w of WEIGHTS) {
    faces.push(
      new FontFace(FONT_FAMILY, `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)}) format('woff2')`, {
        weight: String(w),
        unicodeRange:
          "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
      }),
      new FontFace(FONT_FAMILY, `url(${staticFile(`fonts/montserrat-latin-ext-${w}-normal.woff2`)}) format('woff2')`, {
        weight: String(w),
        unicodeRange:
          "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
      }),
    );
  }
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
