import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://speedpulse.app"),
  title: {
    default: "SpeedPulse - Internet Speed Test, WiFi Speed Test and Ping Test",
    template: "%s | SpeedPulse",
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
    title: "SpeedPulse - Premium Internet Speed Test",
    description:
      "Run a modern internet speed test with download, upload, ping, jitter, ISP details, history, and shareable results.",
    url: "https://speedpulse.app",
    siteName: "SpeedPulse",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SpeedPulse - Internet Speed Test",
    description: "Check internet speed online with real download, upload, ping, and jitter metrics.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
