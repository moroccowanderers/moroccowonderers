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
import { TouristTripJsonLd } from "@/components/seo/JsonLd";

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
    };
  }

  const cover = resolveTourMedia(tour.coverImageId, gallery);

  return {
    title: `${tour.title} (${tour.durationLabel})`,
    description: `${tour.summary} Departing ${tour.departure}. Elevation up to ${tour.elevation}.`,
    alternates: {
      canonical: `/tours/${tour.slug}/`,
    },
    openGraph: {
      title: `${tour.title} | ${settings.name}`,
      description: tour.summary,
      url: `${settings.url}/tours/${tour.slug}/`,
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
  const cover = resolveTourMedia(tour.coverImageId, gallery);

  return (
    <>
      <TouristTripJsonLd tour={tour} cover={cover} settings={settings} />
      <TourDetailClient
        tour={tour}
        relatedTours={relatedTours}
        allGallery={gallery}
        settings={settings}
      />
    </>
  );
}
