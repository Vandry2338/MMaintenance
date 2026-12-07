import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Estate Home Care",
  description: "Home maintenance for estate residents.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA">
      <body>{children}</body>
    </html>
  );
}
