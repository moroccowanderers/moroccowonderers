import React from "react";
import type { Tour } from "@/data/tours";
import type { MediaAsset } from "@/data/media";
import {
  buildWhatsAppLink,
  normalizeInstagramUrl,
  type SiteSettings,
} from "@/lib/cms-types";

function normalizeBaseUrl(url: string): string {
  return (url || "https://moroccowanderers.com").replace(/\/$/, "");
}

function absoluteUrl(baseUrl: string, src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${normalizeBaseUrl(baseUrl)}${src.startsWith("/") ? src : `/${src}`}`;
}

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function parseCoordinates(
  coordinatesText?: string
): { latitude: number; longitude: number } {
  if (coordinatesText) {
    const match = coordinatesText.match(
      /(-?\d+(?:\.\d+)?)\s*°?\s*([NS])?[,;\s]+(-?\d+(?:\.\d+)?)\s*°?\s*([EW])?/i
    );
    if (match) {
      let lat = Number.parseFloat(match[1]);
      let lng = Number.parseFloat(match[3]);
      if (match[2]?.toUpperCase() === "S") lat = -Math.abs(lat);
      if (match[4]?.toUpperCase() === "W") lng = -Math.abs(lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }
  }
  return { latitude: 31.1364, longitude: -7.9192 };
}

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

export function TravelAgencyJsonLd({ settings }: { settings: SiteSettings }) {
  const baseUrl = normalizeBaseUrl(settings.url);
  const coords = parseCoordinates(settings.map?.coordinatesText);
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.name}, I would like to inquire about a High Atlas trek.`
  );
  const instagramUrl = normalizeInstagramUrl(settings.social.instagram);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": `${baseUrl}/#organization`,
        name: settings.name,
        legalName: settings.legalName,
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl(baseUrl, settings.logo),
        },
        image: absoluteUrl(baseUrl, settings.ogImage),
        description: settings.description,
        email: settings.email,
        telephone: settings.phoneDisplay,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.address.street,
          addressLocality: settings.address.city,
          addressRegion: settings.address.region,
          postalCode: settings.address.postalCode,
          addressCountry: settings.address.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: coords.latitude,
          longitude: coords.longitude,
        },
        ...(settings.map?.directionsUrl
          ? { hasMap: settings.map.directionsUrl }
          : {}),
        areaServed: [
          {
            "@type": "Place",
            name: "High Atlas Mountains, Morocco",
          },
          {
            "@type": "Place",
            name: "Mount Toubkal National Park, Morocco",
          },
          {
            "@type": "Place",
            name: "Imlil, Marrakech-Safi, Morocco",
          },
          {
            "@type": "City",
            name: "Marrakech",
          },
        ],
        knowsAbout: [
          "Mount Toubkal (4,167m) guided ascents",
          "High Atlas Mountains trekking",
          "Imlil Valley day trips from Marrakech",
          "Lac d'Ifni alpine traverses",
          "Ouanoukrim twin summits",
          "Azzaden and Imnane Berber valleys",
          "Amazigh mountain hospitality",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            telephone: settings.phoneDisplay,
            email: settings.email,
            url: whatsappUrl,
            areaServed: "MA",
          },
        ],
        sameAs: instagramUrl ? [instagramUrl] : [],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.name,
        description: settings.description,
        inLanguage: "en",
        publisher: {
          "@id": `${baseUrl}/#organization`,
        },
      },
    ],
  };

  return <JsonLdScript data={schema} />;
}

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

export function BreadcrumbJsonLd({
  items,
  settings,
}: {
  items: BreadcrumbItem[];
  settings: SiteSettings;
}) {
  const baseUrl = normalizeBaseUrl(settings.url);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      ...(item.href ? { item: absoluteUrl(baseUrl, item.href) } : {}),
    })),
  };

  return <JsonLdScript data={schema} />;
}

export function HomeCatalogJsonLd({
  tours,
  gallery,
  settings,
}: {
  tours: Tour[];
  gallery: MediaAsset[];
  settings: SiteSettings;
}) {
  const baseUrl = normalizeBaseUrl(settings.url);

  const resolveImage = (idOrUrl: string): string => {
    const byId = gallery.find((m) => m.id === idOrUrl);
    if (byId) return absoluteUrl(baseUrl, byId.src);
    const bySrc = gallery.find((m) => m.src === idOrUrl);
    if (bySrc) return absoluteUrl(baseUrl, bySrc.src);
    if (idOrUrl.startsWith("/") || /^https?:\/\//i.test(idOrUrl)) {
      return absoluteUrl(baseUrl, idOrUrl);
    }
    return absoluteUrl(baseUrl, settings.ogImage);
  };

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${settings.name} — High Atlas Treks & Mount Toubkal Expeditions`,
    numberOfItems: tours.length,
    itemListElement: tours.map((tour, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${baseUrl}/tours/${tour.slug}`,
      name: tour.title,
      description: tour.summary,
      image: resolveImage(tour.coverImageId),
    })),
  };

  return <JsonLdScript data={schema} />;
}

export function TouristTripJsonLd({
  tour,
  images,
  settings,
}: {
  tour: Tour;
  images: MediaAsset[];
  settings: SiteSettings;
}) {
  const baseUrl = normalizeBaseUrl(settings.url);
  const canonicalUrl = `${baseUrl}/tours/${tour.slug}`;
  const imageUrls = Array.from(
    new Set(images.map((img) => absoluteUrl(baseUrl, img.src)))
  );

  const schema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${canonicalUrl}#trip`,
    mainEntityOfPage: canonicalUrl,
    name: tour.title,
    description: tour.summary,
    url: canonicalUrl,
    image: imageUrls.length === 1 ? imageUrls[0] : imageUrls,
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
      "@id": `${baseUrl}/#organization`,
      name: settings.name,
      url: baseUrl,
    },
    ...(settings.showPrices
      ? {
          offers: {
            "@type": "Offer",
            price: tour.startingPriceEur,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url: canonicalUrl,
          },
        }
      : {}),
  };

  return <JsonLdScript data={schema} />;
}

export function ContactPageJsonLd({ settings }: { settings: SiteSettings }) {
  const baseUrl = normalizeBaseUrl(settings.url);
  const schema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${baseUrl}/contact`,
    name: `Contact ${settings.name} — Custom High Atlas Trips`,
    description: `Inquire about private Mount Toubkal ascents, High Atlas treks, and Marrakech day excursions with ${settings.name}.`,
    isPartOf: {
      "@id": `${baseUrl}/#website`,
    },
    mainEntity: {
      "@id": `${baseUrl}/#organization`,
    },
  };

  return <JsonLdScript data={schema} />;
}

export function GalleryPageJsonLd({
  photos,
  settings,
}: {
  photos: MediaAsset[];
  settings: SiteSettings;
}) {
  const baseUrl = normalizeBaseUrl(settings.url);
  const schema = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    url: `${baseUrl}/gallery`,
    name: `${settings.name} — High Atlas & Mount Toubkal Photography Lookbook`,
    description: `Curated editorial archive of ${photos.length} photographs captured along Mount Toubkal, Lac d'Ifni, Imlil, and Berber valleys in Morocco's High Atlas.`,
    isPartOf: {
      "@id": `${baseUrl}/#website`,
    },
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    numberOfItems: photos.length,
  };

  return <JsonLdScript data={schema} />;
}
