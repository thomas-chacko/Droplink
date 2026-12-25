import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://droplink-web.vercel.app").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Droplink - Free Link in Bio Tool, UPI Cards & Creator Analytics",
    template: "%s | Droplink",
  },
  description: "Create a fast, customizable link-in-bio page with YouTube & Spotify embeds, WhatsApp chat, UPI Pay Me cards, QR codes, and real-time analytics. Free forever or unlock Lifetime Pro with one payment — no monthly fees.",
  keywords: [
    "Droplink",
    "Link in bio",
    "Link in bio tool",
    "UPI link in bio",
    "WhatsApp link in bio",
    "Lifetime link in bio",
    "Linktree alternative",
    "No monthly fee link in bio",
    "Social Links Manager",
    "Creator profile page",
  ],
  applicationName: "Droplink",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Droplink",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  authors: [{ name: "Droplink Team" }],
  creator: "Droplink Team",
  publisher: "Droplink",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Droplink - Free Link in Bio Tool, UPI Cards & Creator Analytics",
    description: "Share your social links, YouTube & Spotify embeds, WhatsApp chat, and UPI Pay Me card on one customizable page. Pay once for Lifetime Pro — no monthly subscriptions.",
    url: `${siteUrl}/`,
    siteName: "Droplink",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Droplink - Social Links Manager",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Droplink",
    description: "Manage and share all your social links through a single customizable profile",
    creator: "@droplink", // Placeholder, user can update
    images: ["/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

import ToastContainer from "@/components/ui/ToastContainer";
import AuthProvider from "@/components/AuthProvider";
import SmoothScroll from "@/components/SmoothScroll";
import PwaRegister from "@/components/PwaRegister";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ToastContainer />
        <PwaRegister />
        <SmoothScroll />
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
