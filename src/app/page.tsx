import React from "react";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import { HomeCatalogJsonLd } from "@/components/seo/JsonLd";
import {
  getGallery,
  getHomepageContent,
  getSiteSettings,
  getTours,
} from "@/lib/cms";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [settings, tours] = await Promise.all([getSiteSettings(), getTours()]);
  const baseUrl = settings.url.replace(/\/$/, "");
  const title = `${settings.name} — Private Mount Toubkal & High Atlas Trekking from Marrakech`;
  const description = `${settings.description} Explore ${tours.length} private guided treks, Mount Toubkal 4,167m summit ascents, Berber valleys, and Imlil day excursions.`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/`,
      title,
      description,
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
      title,
      description,
      images: [settings.ogImage],
    },
  };
}

export default async function HomePage() {
  const [tours, gallery, settings, homepage] = await Promise.all([
    getTours(),
    getGallery(),
    getSiteSettings(),
    getHomepageContent(),
  ]);

  return (
    <>
      <HomeCatalogJsonLd tours={tours} gallery={gallery} settings={settings} />
      <HomeClient
        tours={tours}
        gallery={gallery}
        settings={settings}
        homepage={homepage}
      />
    </>
  );
}
