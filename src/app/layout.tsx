
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://kido-gift-shop.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "KIDO Flowers & Gifts Shop | Harar, Ethiopia",
    template: "%s | KIDO Flowers & Gifts",
  },

  description:
    "Discover beautiful flowers, thoughtful gifts, and surprise packages for special moments. Explore KIDO Flowers & Gifts Shop in Harar, Ethiopia.",

  applicationName: "KIDO Flowers & Gifts Shop",

  keywords: [
    "KIDO Flowers and Gifts",
    "KIDO Surprise Delivery",
    "Flowers in Harar",
    "Gift shop in Harar",
    "Surprise packages Ethiopia",
    "Flowers and gifts Ethiopia",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "KIDO Flowers & Gifts Shop",
    title: "KIDO Flowers & Gifts Shop | Harar, Ethiopia",
    description:
      "Beautiful flowers and thoughtful surprise packages for your special moments. Explore KIDO Flowers & Gifts Shop.",
    images: [
      {
        url: "/images/kidoSurpriseImage.jpg",
        width: 1200,
        height: 630,
        alt: "KIDO Flowers & Gifts Shop",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "KIDO Flowers & Gifts Shop | Harar, Ethiopia",
    description:
      "Beautiful flowers and thoughtful surprise packages for your special moments.",
    images: ["/images/kidoSurpriseImage.jpg"],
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
  const themeScript = `
    try {
      const cachedTheme = localStorage.getItem("kido_event_theme");

      if (cachedTheme && cachedTheme !== "none") {
        document.documentElement.classList.add("theme-" + cachedTheme);
      }
    } catch (e) {}
  `;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}      suppressHydrationWarning
    >
      <head>
        {/* Restore saved seasonal theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: themeScript,
          }}
        />
      </head>

      <body className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        <main className="flex-grow w-full">
          {children}
        </main>

        {/* Google AdSense */}
        <Script
          id="google-adsense"
          strategy="afterInteractive"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9146216681678274"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
