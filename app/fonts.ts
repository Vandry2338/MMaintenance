import localFont from "next/font/local";

// Self-hosted from npm packages: no request to an outside font service, no layout shift.
// IBM Plex Sans for headlines and text (owner's direction, 8 Dec 2026: "IBM", "Apple-like"),
// IBM Plex Mono for labels and figures.
export const sans = localFont({
  src: [
    {
      path: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2",
      weight: "100 700",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic.woff2",
      weight: "100 700",
      style: "italic",
    },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

export const mono = localFont({
  src: [
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});
