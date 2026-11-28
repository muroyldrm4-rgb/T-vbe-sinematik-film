import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Cormorant Garamond (OFL) — public/fonts altında yerel dosyalar.
 * Latin + Latin-Ext alt kümeleri birlikte yüklenir (ı, ş, ğ, İ için Latin-Ext gerekir).
 */
export const SERIF = '"Cormorant Garamond", "Liberation Serif", Georgia, serif';

const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

let started = false;

export const loadSerifFonts = (): void => {
  if (started || typeof FontFace === "undefined") return;
  started = true;
  const handle = delayRender("Cormorant Garamond yükleniyor");
  const faces: FontFace[] = [];
  for (const weight of ["500", "600"]) {
    for (const style of ["italic", "normal"]) {
      for (const [subset, range] of [["latin", LATIN], ["latin-ext", LATIN_EXT]] as const) {
        const url = staticFile(`fonts/cormorant-garamond-${subset}-${weight}-${style}.woff2`);
        faces.push(new FontFace("Cormorant Garamond", `url(${url}) format('woff2')`, { weight, style, unicodeRange: range }));
      }
    }
  }
  Promise.all(faces.map((f) => f.load().then((loaded) => document.fonts.add(loaded))))
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font yüklenemedi", err);
      continueRender(handle);
    });
};
