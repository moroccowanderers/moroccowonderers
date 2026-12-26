import React from "react";
import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { EDITORIAL_MEDIA } from "@/data/media";
import { getGallery, getSiteSettings, getTours } from "@/lib/cms";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [gallery, settings] = await Promise.all([
    getGallery(),
    getSiteSettings(),
  ]);
  const cover = gallery[0] ?? EDITORIAL_MEDIA.galleryHero;

  return {
    title: `Lookbook Gallery — ${gallery.length} High Atlas & Toubkal Photographs`,
    description: `Explore our editorial archive of ${gallery.length} photographs from Mount Toubkal, Lac d'Ifni, Berber valleys, waterfalls, and mountain lodges across the High Atlas.`,
    alternates: {
      canonical: "/gallery/",
    },
    openGraph: {
      title: `High Atlas Photography Lookbook | ${settings.name}`,
      description: `${gallery.length} curated photographs from our High Atlas trekking routes, Mount Toubkal ascents, and Berber villages.`,
      images: [
        {
          url: cover.src,
          width: cover.width,
          height: cover.height,
          alt: cover.alt,
        },
      ],
    },
  };
}

export default async function GalleryPage() {
  const [photos, tours] = await Promise.all([getGallery(), getTours()]);
  return <GalleryClient photos={photos} totalTours={tours.length} />;
}
