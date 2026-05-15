import type { Metadata } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import CookieConsent from "@/components/CookieConsent";
import { adsenseClient, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} - Internet Speed Test, WiFi Speed Test and Ping Test`,
    template: `%s | ${siteName}`,
  },
  description:
    "Check internet speed online with SpeedPulse. Run a fast internet speed test, wifi speed test, upload speed test, ping test, jitter test, and broadband speed checker.",
  keywords: [
    "internet speed test",
    "wifi speed test",
    "broadband speed checker",
    "check internet speed online",
    "mobile network speed test",
    "ping test online",
    "upload speed test",
  ],
  openGraph: {
    title: `${siteName} - Premium Internet Speed Test`,
    description:
      "Run a modern internet speed test with download, upload, ping, jitter, ISP details, history, and shareable results.",
    url: siteUrl,
    siteName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} - Internet Speed Test`,
    description: "Check internet speed online with real download, upload, ping, and jitter metrics.",
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    "google-adsense-account": adsenseClient,
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {adsenseClient ? (
          <Script
            id="adsense-head"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        ) : null}
      </head>
      <body className={`${inter.variable} antialiased`}>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
