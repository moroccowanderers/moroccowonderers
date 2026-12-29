import type { MetadataRoute } from "next";
import {
  getGallery,
  getHomepageContent,
  getSitemapTimestamps,
  getSiteSettings,
  getTours,
  resolveTourMedia,
} from "@/lib/cms";

export const revalidate = 3600;

function toAbsoluteUrl(baseUrl: string, src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${baseUrl}${src.startsWith("/") ? src : `/${src}`}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, tours, gallery, homepage, timestamps] = await Promise.all([
    getSiteSettings(),
    getTours(),
    getGallery(),
    getHomepageContent(),
    getSitemapTimestamps(),
  ]);

  const baseUrl = settings.url.replace(/\/$/, "");

  const homeImages = Array.from(
    new Set(
      [
        settings.ogImage,
        ...homepage.hero.slides.map((slide) => slide.src),
      ]
        .filter(Boolean)
        .map((src) => toAbsoluteUrl(baseUrl, src))
    )
  );

  const galleryImages = Array.from(
    new Set(gallery.map((photo) => toAbsoluteUrl(baseUrl, photo.src)))
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      ...(timestamps.home ? { lastModified: new Date(timestamps.home) } : {}),
      images: homeImages,
    },
    {
      url: `${baseUrl}/gallery`,
      ...(timestamps.gallery
        ? { lastModified: new Date(timestamps.gallery) }
        : {}),
      images: galleryImages,
    },
    {
      url: `${baseUrl}/contact`,
      ...(timestamps.contact
        ? { lastModified: new Date(timestamps.contact) }
        : {}),
    },
  ];

  const tourRoutes: MetadataRoute.Sitemap = tours.map((tour) => {
    const mediaIds =
      tour.galleryImageIds.length > 0
        ? [tour.coverImageId, ...tour.galleryImageIds]
        : [tour.coverImageId];
    const tourImages = Array.from(
      new Set(
        mediaIds.map((id) =>
          toAbsoluteUrl(baseUrl, resolveTourMedia(id, gallery).src)
        )
      )
    );
    const updatedAt = timestamps.tours[tour.slug];

    return {
      url: `${baseUrl}/tours/${tour.slug}`,
      ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
      images: tourImages,
    };
  });

  return [...staticRoutes, ...tourRoutes];
}
