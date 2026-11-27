import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Baloo_Da_2, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getContent, siteUrl } from "@/lib/data";

export const dynamic = "force-dynamic";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const wordmark = Baloo_Da_2({ subsets: ["latin"], weight: ["700"], variable: "--font-wordmark", display: "swap" });

export const viewport: Viewport = { themeColor: "#F5F4EF", width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return {
    metadataBase: new URL(siteUrl(c)),
    title: { default: `${c["site.name"]} — ${c["site.role"]}`, template: "%s" },
    applicationName: c["site.name"],
    authors: [{ name: c["site.name"] }],
    icons: c["site.favicon_url"]
      ? [
          { url: c["site.favicon_url"], sizes: "any" },
          { url: "/icon.svg", type: "image/svg+xml" },
        ]
      : undefined,
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} ${wordmark.variable}`}>
      <body>{children}</body>
    </html>
  );
}
