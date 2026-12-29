import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { getSiteSettings, getTours } from "@/lib/cms";
import { SiteShell } from "@/components/layout/SiteShell";
import { TravelAgencyJsonLd } from "@/components/seo/JsonLd";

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
    icons: {
      icon: [{ url: "/favicon.ico", type: "image/x-icon" }],
      shortcut: "/favicon.ico",
      apple: settings.logo || "/images/logo.png",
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
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-584SDNX6";
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, tours] = await Promise.all([getSiteSettings(), getTours()]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF9F6] text-[#181818] antialiased selection:bg-[#E5DFD7] selection:text-[#181818]">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(GTM_ID)}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});
          `}
        </Script>
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              id="google-analytics-src"
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics-config" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)});
              `}
            </Script>
          </>
        )}
        <TravelAgencyJsonLd settings={settings} />
        <SiteShell settings={settings} tours={tours}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
