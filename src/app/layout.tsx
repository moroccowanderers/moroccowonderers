import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteSettings, getTours } from "@/lib/cms";
import { SiteShell } from "@/components/layout/SiteShell";
import { TravelAgencyJsonLd } from "@/components/seo/JsonLd";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(settings.url || "https://moroccowanderers.com"),
    title: {
      default: `${settings.name} — Luxury High Atlas Trekking & Mount Toubkal Expeditions`,
      template: `%s | ${settings.name}`,
    },
    description: settings.description,
    keywords: [
      "Morocco trekking",
      "Mount Toubkal ascent",
      "High Atlas expeditions",
      "luxury trekking Morocco",
      "Berber valleys tour",
      "Imlil day trip from Marrakech",
      "Lac d'Ifni trek",
      "Ouanoukrim summit",
      "Marrakech mountain guide",
    ],
    authors: [{ name: settings.name, url: settings.url }],
    creator: settings.name,
    publisher: settings.name,
    alternates: {
      canonical: "/",
      languages: {
        "en-US": "/",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: settings.url,
      siteName: settings.name,
      title: `${settings.name} — High Atlas & Mount Toubkal Expeditions`,
      description: settings.description,
      images: [
        {
          url: settings.ogImage,
          width: 960,
          height: 1280,
          alt: `High Atlas snow-capped peaks above a sea of clouds — ${settings.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.name} — High Atlas Trekking & Berber Hospitality`,
      description: settings.description,
      images: [settings.ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, tours] = await Promise.all([getSiteSettings(), getTours()]);

  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] text-[#181818] antialiased selection:bg-[#E5DFD7] selection:text-[#181818]">
        <TravelAgencyJsonLd settings={settings} />
        <SiteShell settings={settings} tours={tours}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
