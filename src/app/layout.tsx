import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const serif = localFont({
  variable: "--font-serif",
  src: [
    { path: "../fonts/instrument-serif-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-ext-400-italic.woff2", weight: "400", style: "italic" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Toinen Kierros – Käytetyt golfpallot", template: "%s · Toinen Kierros" },
  description: "Pestyt, lajitellut ja tarkastetut käytetyt golfpallot: Titleist Pro V1, TaylorMade TP5, Callaway Chrome Soft ja muut. Jopa 60 % edullisemmin kuin uutena.",
  openGraph: { type: "website", locale: "fi_FI", siteName: "Toinen Kierros" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi" className={`${GeistSans.variable} ${serif.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
