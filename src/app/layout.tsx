import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { Footer, Header, JsonLd } from "@/components/site";
import { SmartlinkClicks } from "@/components/smartlink";
import { AdSlot } from "@/components/ads";
import { ADS_ENABLED, ADSENSE, ADSTERRA, usesAdsense } from "@/config/ads";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} – ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: "Free, private tools for dates, time zones, work hours, pay, percentages, loans, text and JSON. No sign-up; everything runs in your browser.",
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: "#172B4D" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} antialiased`}>
      {/* AdSense wants a plain async tag in <head>; next/script adds attributes it warns about. */}
      {usesAdsense && (
        <head>
          <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE.client}`} crossOrigin="anonymous" />
        </head>
      )}
      <body className="flex min-h-screen flex-col">
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: `${SITE.url}/`, logo: `${SITE.url}/icon.svg`, slogan: SITE.tagline }} />
        <Header />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
          {children}
          <AdSlot placement="page-bottom" />
        </main>
        <Footer />
        <Analytics />
        <SmartlinkClicks />
        {ADS_ENABLED &&
          [ADSTERRA.popunder, ADSTERRA.socialBar].filter(Boolean).map((src) => <script key={src} async data-cfasync="false" src={src} />)}
      </body>
    </html>
  );
}
