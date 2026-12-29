import React from "react";
import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { BreadcrumbJsonLd, GalleryPageJsonLd } from "@/components/seo/JsonLd";
import { EDITORIAL_MEDIA } from "@/data/media";
import { getGallery, getSiteSettings, getTours } from "@/lib/cms";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [gallery, settings] = await Promise.all([
    getGallery(),
    getSiteSettings(),
  ]);
  const baseUrl = settings.url.replace(/\/$/, "");
  const cover = gallery[0] ?? EDITORIAL_MEDIA.galleryHero;
  const title = `High Atlas & Mount Toubkal Photography Lookbook (${gallery.length} Photos)`;
  const description = `Explore ${gallery.length} original photographs from Mount Toubkal, Lac d'Ifni, Imlil, Berber valleys, waterfalls, and mountain lodges across Morocco's High Atlas.`;

  return {
    title,
    description,
    alternates: {
      canonical: "/gallery",
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/gallery`,
      title: `${title} | ${settings.name}`,
      description,
      images: [
        {
          url: cover.src,
          width: cover.width,
          height: cover.height,
          alt: cover.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${settings.name}`,
      description,
      images: [cover.src],
    },
  };
}

export default async function GalleryPage() {
  const [photos, tours, settings] = await Promise.all([
    getGallery(),
    getTours(),
    getSiteSettings(),
  ]);

  return (
    <>
      <BreadcrumbJsonLd
        settings={settings}
        items={[{ name: "Home", href: "/" }, { name: "Lookbook Gallery" }]}
      />
      <GalleryPageJsonLd photos={photos} settings={settings} />
      <GalleryClient
        photos={photos}
        totalTours={tours.length}
        instagramUrl={settings.social.instagram}
      />
    </>
  );
}
