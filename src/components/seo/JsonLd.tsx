import React from "react";
import type { Tour } from "@/data/tours";
import type { MediaAsset } from "@/data/media";
import type { SiteSettings } from "@/lib/cms-types";

function absoluteUrl(baseUrl: string, src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${baseUrl.replace(/\/$/, "")}${src.startsWith("/") ? src : `/${src}`}`;
}

export function TravelAgencyJsonLd({ settings }: { settings: SiteSettings }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: settings.name,
    url: settings.url,
    logo: absoluteUrl(settings.url, settings.logo),
    image: absoluteUrl(settings.url, settings.ogImage),
    description: settings.description,
    email: settings.email,
    telephone: settings.phoneDisplay,
    areaServed: {
      "@type": "Place",
      name: "High Atlas Mountains, Mount Toubkal, Marrakech, Morocco",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address.street,
      addressLocality: settings.address.city,
      addressRegion: settings.address.region,
      postalCode: settings.address.postalCode,
      addressCountry: settings.address.country,
    },
    sameAs: settings.social.instagram ? [settings.social.instagram] : [],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function TouristTripJsonLd({
  tour,
  cover,
  settings,
}: {
  tour: Tour;
  cover: MediaAsset;
  settings: SiteSettings;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url: `${settings.url}/tours/${tour.slug}/`,
    image: absoluteUrl(settings.url, cover.src),
    touristType: tour.categories,
    itinerary: {
      "@type": "ItemList",
      numberOfItems: tour.itinerary.length,
      itemListElement: tour.itinerary.map((day, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `Day ${day.day}: ${day.title}`,
        description: day.description,
      })),
    },
    provider: {
      "@type": "TravelAgency",
      name: settings.name,
      url: settings.url,
    },
    offers: {
      "@type": "Offer",
      price: tour.startingPriceEur,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${settings.url}/tours/${tour.slug}/`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
