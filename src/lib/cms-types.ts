import type { Tour } from "@/data/tours";
import type { HeroSlide, MediaAsset } from "@/data/media";

export interface SiteMapConfig {
  enabled: boolean;
  showOnHomepage: boolean;
  title: string;
  subtitle: string;
  locationName: string;
  addressLabel: string;
  embedUrl: string;
  directionsUrl: string;
  coordinatesText: string;
}

export interface SiteSettings {
  name: string;
  legalName: string;
  domain: string;
  url: string;
  tagline: string;
  description: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  baseLocation: string;
  departureHubsText: string;
  responseHours: string;
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
  social: {
    instagram: string;
  };
  logo: string;
  ogImage: string;
  showPrices: boolean;
  map: SiteMapConfig;
}

export interface HomepageStat {
  value: string;
  label: string;
}

export interface TrustPillar {
  icon: "compass" | "heart" | "route" | "mountain" | "shield" | "sparkles";
  eyebrow: string;
  title: string;
  description: string;
}

export interface HomepageContent {
  hero: {
    eyebrow: string;
    headline: string;
    headlineItalic: string;
    subheadline: string;
    slides: HeroSlide[];
  };
  experiencesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  brandStory: {
    eyebrow: string;
    title: string;
    titleItalic: string;
    paragraphs: string[];
    stats: HomepageStat[];
    ctaLabel: string;
    ctaHref: string;
    quote: string;
    quoteAuthor: string;
    primaryImageSrc: string;
    primaryImageAlt: string;
    primaryImageFocalPoint: string;
    secondaryImageSrc: string;
    secondaryImageAlt: string;
    secondaryImageFocalPoint: string;
  };
  expeditionBanner: {
    badge: string;
    title: string;
    titleItalic: string;
    description: string;
    backgroundImageSrc: string;
    backgroundImageAlt: string;
    primaryTourSlug: string;
    primaryCtaLabel: string;
    secondaryTourSlug: string;
    secondaryCtaLabel: string;
    secondaryCardImageSrc: string;
    secondaryCardImageAlt: string;
  };
  lookbookSection: {
    eyebrow: string;
    title: string;
    ctaLabel: string;
  };
  trustSection: {
    eyebrow: string;
    title: string;
    pillars: TrustPillar[];
  };
  closingCta: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCtaLabel: string;
    whatsappMessage: string;
  };
}

export type CmsTour = Tour & {
  order?: number;
};

export type CmsMediaAsset = MediaAsset;

export function buildWhatsAppLink(whatsappNumber: string, message: string): string {
  const cleaned = whatsappNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoLink(
  email: string,
  subject: string,
  body: string
): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function normalizeInstagramUrl(input?: string): string {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const handle = trimmed.replace(/^@+/, "").replace(/^\/+|\/+$/g, "");
  if (!handle) return "";
  return `https://www.instagram.com/${handle}`;
}

export function getInstagramHandle(input?: string): string {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return "";

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes("instagram.com")
        ? `https://${trimmed}`
        : null;

    if (withProtocol) {
      const parsed = new URL(withProtocol);
      const firstSegment = parsed.pathname
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean)[0];
      if (firstSegment) {
        return `@${firstSegment.replace(/^@+/, "")}`;
      }
    }
  } catch {
    // Fall back to direct handle formatting
  }

  const cleaned = trimmed.replace(/^@+/, "").replace(/^\/+|\/+$/g, "");
  return cleaned ? `@${cleaned}` : "";
}

/**
 * Extracts a safe Google Maps / OpenStreetMap embed URL whether the admin
 * pastes a full <iframe> snippet, a direct embed URL, or a place/coordinates query.
 */
export function normalizeMapEmbedUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";

  // Extract src="..." if admin pasted a full <iframe> embed code
  const iframeMatch = trimmed.match(/src=["']([^"']+)["']/i);
  const candidate = iframeMatch ? iframeMatch[1].trim() : trimmed;

  if (/^https?:\/\//i.test(candidate)) {
    // Already an embed URL or OSM embed
    if (
      candidate.includes("/maps/embed") ||
      candidate.includes("output=embed") ||
      candidate.includes("openstreetmap.org/export/embed")
    ) {
      return candidate;
    }
    // Regular Google Maps link: convert to q=...&output=embed when possible
    if (candidate.includes("google.com/maps")) {
      const coordsMatch = candidate.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (coordsMatch) {
        return `https://maps.google.com/maps?q=${coordsMatch[1]},${coordsMatch[2]}&z=13&output=embed`;
      }
      const placeMatch = candidate.match(/\/place\/([^/]+)/);
      if (placeMatch) {
        return `https://maps.google.com/maps?q=${placeMatch[1]}&z=13&output=embed`;
      }
    }
    return candidate;
  }

  // Plain address or coordinates (e.g. "Imlil, High Atlas, Morocco" or "31.136,-7.921")
  return `https://maps.google.com/maps?q=${encodeURIComponent(candidate)}&z=12&output=embed`;
}
