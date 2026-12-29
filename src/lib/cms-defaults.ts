import { siteConfig } from "@/data/site";
import { EDITORIAL_MEDIA, HERO_SLIDES } from "@/data/media";
import type { HomepageContent, SiteSettings } from "@/lib/cms-types";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  name: siteConfig.name,
  legalName: siteConfig.legalName,
  domain: siteConfig.domain,
  url: siteConfig.url,
  tagline: siteConfig.tagline,
  description: siteConfig.description,
  email: siteConfig.email,
  phoneDisplay: siteConfig.phoneDisplay,
  phoneHref: siteConfig.phoneHref,
  whatsappNumber: siteConfig.whatsappNumber,
  baseLocation: siteConfig.baseLocation,
  departureHubsText:
    "Private riad pickup across Marrakech Medina, Gueliz, and Palmeraie, or direct trailhead greeting in Imlil (1,740m).",
  responseHours: "Daily 08:00 – 21:00 WET (Morocco Time)",
  address: {
    street: siteConfig.address.street,
    city: siteConfig.address.city,
    region: siteConfig.address.region,
    postalCode: siteConfig.address.postalCode,
    country: siteConfig.address.country,
  },
  social: {
    instagram: siteConfig.social.instagram,
  },
  logo: siteConfig.logo,
  ogImage: siteConfig.ogImage,
  showPrices: false,
  map: {
    enabled: true,
    showOnHomepage: true,
    title: "Find Us in the High Atlas",
    subtitle:
      "Our mountain expeditions begin from Marrakech and our village base in Imlil (1,740m), gateway to Mount Toubkal National Park.",
    locationName: "Imlil & Marrakech Base",
    addressLabel: "Route d'Imlil, High Atlas, Marrakech-Safi 42152, Morocco",
    embedUrl:
      "https://maps.google.com/maps?q=Imlil,High%20Atlas,Morocco&t=&z=12&ie=UTF8&iwloc=&output=embed",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Imlil+High+Atlas+Morocco",
    coordinatesText: "31.1364° N, 7.9192° W · 1,740m",
  },
};

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: "Wander with Ismail · High Atlas · Marrakech",
    headline: "Where the High Atlas meets",
    headlineItalic: "quiet luxury.",
    subheadline:
      "Private guided ascents of Mount Toubkal, multi-valley Berber crossings, and curated day escapes departing seamlessly from Marrakech.",
    slides: HERO_SLIDES.map((s) => ({ ...s })),
  },
  experiencesSection: {
    eyebrow: "Curated Collection",
    title: "Curated journeys across the High Atlas.",
    subtitle:
      "From gentle afternoon mint tea in a Berber home to ten-day alpine expeditions linking Mount Toubkal and Lac d'Ifni.",
  },
  brandStory: {
    eyebrow: "The Morocco Wanderers Ethos",
    title: "Mountain mastery rooted in",
    titleItalic: "Berber hospitality.",
    paragraphs: [
      "Born in the terraced valleys beneath Mount Toubkal, Morocco Wanderers reimagines Moroccan trekking through a calmer, more intentional lens. We pair the quiet elegance of curated European travel with generations of Amazigh mountain craft.",
      "Every detail is thoughtfully orchestrated—private transfers from your Marrakech riad, sun-drenched mountain terraces, freshly prepared meals along remote cols, and certified local guides who know every ridge by heart.",
    ],
    stats: [
      { value: "4,167m", label: "Highest Summit" },
      { value: "14", label: "Curated Routes" },
      { value: "100%", label: "Local Atlas Crew" },
    ],
    ctaLabel: "Plan Your Private Journey",
    ctaHref: "/contact",
    quote:
      "In the Atlas, hospitality begins long before the summit—with the first glass of wild mountain mint tea.",
    quoteAuthor: "Imlil & Marrakech Base",
    primaryImageSrc: EDITORIAL_MEDIA.brandStoryPrimary.src,
    primaryImageAlt: EDITORIAL_MEDIA.brandStoryPrimary.alt,
    primaryImageFocalPoint: EDITORIAL_MEDIA.brandStoryPrimary.focalPoint,
    secondaryImageSrc: EDITORIAL_MEDIA.brandStorySecondary.src,
    secondaryImageAlt: EDITORIAL_MEDIA.brandStorySecondary.alt,
    secondaryImageFocalPoint: EDITORIAL_MEDIA.brandStorySecondary.focalPoint,
  },
  expeditionBanner: {
    badge: "Signature Multi-Day Crossings",
    title: "Deep into the Grand Atlas &",
    titleItalic: "Lac d'Ifni.",
    description:
      "Leave the everyday far behind on our two flagship traverses—summiting 4,167m Mount Toubkal before descending to emerald alpine waters and isolated southern Berber valleys.",
    backgroundImageSrc: EDITORIAL_MEDIA.parallaxGrandAtlas.src,
    backgroundImageAlt: EDITORIAL_MEDIA.parallaxGrandAtlas.alt,
    primaryTourSlug: "10-days-grand-atlas-expedition",
    primaryCtaLabel: "10 Days Grand Atlas Expedition",
    secondaryTourSlug: "6-days-toubkal-lac-difni",
    secondaryCtaLabel: "6 Days Toubkal to Lac d'Ifni",
    secondaryCardImageSrc: EDITORIAL_MEDIA.parallaxLacIfni.src,
    secondaryCardImageAlt: EDITORIAL_MEDIA.parallaxLacIfni.alt,
  },
  lookbookSection: {
    eyebrow: "Field Journal & Photography",
    title: "Through the lens of the High Atlas.",
    ctaLabel: "Explore All Photographs",
  },
  trustSection: {
    eyebrow: "Why Wander With Us",
    title: "Crafted with care from Marrakech to 4,167m.",
    pillars: [
      {
        icon: "compass",
        eyebrow: "01 / Expertise",
        title: "Local Atlas Guides",
        description:
          "Every expedition is led by a state-certified Amazigh mountain guide born and raised in the High Atlas—bringing deep route mastery, weather intuition, and quiet safety at altitude.",
      },
      {
        icon: "heart",
        eyebrow: "02 / Warmth",
        title: "Authentic Berber Hospitality",
        description:
          "From handpicked stone guesthouses in Imlil and Azzaden to home-hosted clay-pot tagines and ceremonial mint tea, we open doors rooted in long-standing village friendships.",
      },
      {
        icon: "route",
        eyebrow: "03 / Rhythm",
        title: "Tailor-Made Pacing",
        description:
          "No rushed convoys or rigid schedules. Whether summiting 4,167m Toubkal or strolling terraced walnut groves with family, every departure adapts calmly to your rhythm.",
      },
    ],
  },
  closingCta: {
    eyebrow: "Bespoke Mountain Concierge",
    title: "Designing a private group or custom Atlas route?",
    description:
      "Share your dates, pace, and dreams—our Marrakech & Imlil specialists respond personally within hours.",
    primaryCtaLabel: "Start Your Inquiry",
    whatsappMessage:
      "Hello Morocco Wanderers, I would love to plan a bespoke High Atlas trek.",
  },
};
