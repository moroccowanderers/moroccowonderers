import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getGallery,
  getRelatedToursCms,
  getSiteSettings,
  getTourBySlugCms,
  getTours,
  resolveTourMedia,
} from "@/lib/cms";
import { TourDetailClient } from "@/components/tours/TourDetailClient";
import { BreadcrumbJsonLd, TouristTripJsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;
export const dynamicParams = true;

interface TourPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tours = await getTours();
  return tours.map((tour) => ({ slug: tour.slug }));
}

export async function generateMetadata({
  params,
}: TourPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [tour, gallery, settings] = await Promise.all([
    getTourBySlugCms(slug),
    getGallery(),
    getSiteSettings(),
  ]);

  if (!tour) {
    return {
      title: "Experience Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const baseUrl = settings.url.replace(/\/$/, "");
  const cover = resolveTourMedia(tour.coverImageId, gallery);
  const canonicalPath = `/tours/${tour.slug}`;
  const fullUrl = `${baseUrl}${canonicalPath}`;
  const metaTitle = `${tour.title} (${tour.durationLabel})`;
  const metaDescription = `${tour.summary} Private ${tour.difficulty.toLowerCase()} High Atlas route departing ${tour.departure} · Max elevation ${tour.elevation}.`;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title: `${metaTitle} | ${settings.name}`,
      description: metaDescription,
      url: fullUrl,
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
      title: `${metaTitle} | ${settings.name}`,
      description: metaDescription,
      images: [cover.src],
    },
  };
}

export default async function TourPage({ params }: TourPageProps) {
  const { slug } = await params;
  const [tour, gallery, settings] = await Promise.all([
    getTourBySlugCms(slug),
    getGallery(),
    getSiteSettings(),
  ]);

  if (!tour) {
    notFound();
  }

  const relatedTours = await getRelatedToursCms(tour.slug, 3);
  const mediaIds =
    tour.galleryImageIds.length > 0
      ? [tour.coverImageId, ...tour.galleryImageIds]
      : [tour.coverImageId];
  const tourImages = mediaIds.map((id) => resolveTourMedia(id, gallery));

  return (
    <>
      <BreadcrumbJsonLd
        settings={settings}
        items={[
          { name: "Home", href: "/" },
          { name: "Experiences", href: "/#experiences" },
          { name: tour.title },
        ]}
      />
      <TouristTripJsonLd
        tour={tour}
        images={tourImages}
        settings={settings}
      />
      <TourDetailClient
        tour={tour}
        relatedTours={relatedTours}
        allGallery={gallery}
        settings={settings}
      />
    </>
  );
}
