import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Instrument_Serif, Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { propertyProfile } from "@/content/property";
import { isIndexingEnabled } from "@/config/env";
import "./globals.css";

const sans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap", adjustFontFallback: true });
const heading = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap", adjustFontFallback: true });
const editorial = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  adjustFontFallback: true,
});

const publicDisplay = Inter({
  variable: "--font-public-display",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  adjustFontFallback: true,
});

const publicBody = Inter({
  variable: "--font-public-body",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const publicSerif = Instrument_Serif({
  variable: "--font-public-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  adjustFontFallback: true,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: propertyProfile.name,
    template: `%s · ${propertyProfile.name}`,
  },
  description: "A private villa on Koggala Lake at Habaraduwa, near Galle. Contemporary architecture, a private pool, and lake views.",
  applicationName: propertyProfile.name,
  robots: isIndexingEnabled() ? { index: true, follow: true } : { index: false, follow: false },
  alternates: { canonical: "/" },
  openGraph: {
    title: propertyProfile.name,
    description: "A villa by the lake in Koggala, Sri Lanka.",
    url: siteUrl,
    siteName: propertyProfile.name,
    locale: "en_LK",
    type: "website",
    images: [{ url: "/brand/mark.svg", alt: propertyProfile.name }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${heading.variable} ${editorial.variable} ${publicDisplay.variable} ${publicBody.variable} ${publicSerif.variable} h-full`}
    >
      <head>
        <link rel="preconnect" href="https://thelakehousekoggala.com" crossOrigin="" />
      </head>
      <body className="min-h-full antialiased">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
