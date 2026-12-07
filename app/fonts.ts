import localFont from "next/font/local";

// Self-hosted from @fontsource packages: no request to an outside font service, no layout shift.
export const archivo = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/archivo/files/archivo-latin-700-normal.woff2",
      weight: "700",
    },
    {
      path: "../node_modules/@fontsource/archivo/files/archivo-latin-800-normal.woff2",
      weight: "800",
    },
  ],
  variable: "--font-archivo",
  display: "swap",
});

export const outfit = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/outfit/files/outfit-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/outfit/files/outfit-latin-600-normal.woff2",
      weight: "600",
    },
  ],
  variable: "--font-outfit",
  display: "swap",
});

export const plexMono = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});
