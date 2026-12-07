import type { Metadata } from "next";
import { archivo, outfit, plexMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Estate Home Care", template: "%s · Estate Home Care" },
  description: "Home maintenance for estate residents.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA" className={`${archivo.variable} ${outfit.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
