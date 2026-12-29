import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BRAND_LOGO } from "@/data/media";
import {
  buildWhatsAppLink,
  getInstagramHandle,
  normalizeInstagramUrl,
  type CmsTour,
  type SiteSettings,
} from "@/lib/cms-types";

interface FooterProps {
  settings: SiteSettings;
  tours: CmsTour[];
}

export function Footer({ settings, tours }: FooterProps) {
  const expeditionLinks = tours
    .filter(
      (t) =>
        t.categories.includes("Toubkal Summits") ||
        t.categories.includes("Multi-Day Treks")
    )
    .slice(0, 5);

  const dayAndCultureLinks = tours
    .filter(
      (t) =>
        t.categories.includes("Day Excursions") ||
        t.categories.includes("Cultural & Family")
    )
    .slice(0, 4);

  const logoSrc = settings.logo || BRAND_LOGO.src;
  const instagramUrl = normalizeInstagramUrl(settings.social.instagram);
  const instagramHandle = getInstagramHandle(settings.social.instagram);

  return (
    <footer className="bg-[#181818] text-[#FAF9F6] border-t border-white/10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10 pt-20 pb-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 pb-16 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link
              href="/"
              aria-label={`${settings.name} Home`}
              className="inline-block"
            >
              <div className="relative h-16 w-28">
                <Image
                  src={logoSrc}
                  alt={settings.name}
                  fill
                  sizes="120px"
                  className="object-contain object-left brightness-0 invert"
                />
              </div>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-[#E5DFD7]/75 font-light">
              {settings.description}
            </p>

            <div className="flex flex-col gap-2.5 pt-2 text-xs text-[#E5DFD7]/80">
              <div className="flex items-center gap-2.5">
                <MapPin
                  className="h-3.5 w-3.5 text-[#B06C4E]"
                  strokeWidth={1.5}
                />
                <span>{settings.baseLocation}</span>
              </div>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Mail
                  className="h-3.5 w-3.5 text-[#B06C4E]"
                  strokeWidth={1.5}
                />
                <span>{settings.email}</span>
              </a>
              <a
                href={`tel:${settings.phoneHref}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Phone
                  className="h-3.5 w-3.5 text-[#B06C4E]"
                  strokeWidth={1.5}
                />
                <span>{settings.phoneDisplay}</span>
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Instagram
                    className="h-3.5 w-3.5 text-[#B06C4E]"
                    strokeWidth={1.5}
                  />
                  <span>{instagramHandle || "Instagram"}</span>
                </a>
              )}
            </div>
          </div>

          {/* Summits & Expeditions */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E5DFD7]/55">
              Summits &amp; Expeditions
            </h3>
            <ul className="space-y-3 text-sm font-light text-[#E5DFD7]/80">
              {expeditionLinks.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/tours/${item.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {item.shortTitle || item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Valleys & Day Escapes */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E5DFD7]/55">
              Valleys &amp; Day Escapes
            </h3>
            <ul className="space-y-3 text-sm font-light text-[#E5DFD7]/80">
              {dayAndCultureLinks.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/tours/${item.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {item.shortTitle || item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Concierge */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E5DFD7]/55">
              Explore
            </h3>
            <ul className="space-y-3 text-sm font-light text-[#E5DFD7]/80">
              <li>
                <Link
                  href="/#experiences"
                  className="hover:text-white transition-colors"
                >
                  All {tours.length} Experiences
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-white transition-colors"
                >
                  Lookbook Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="hover:text-white transition-colors"
                >
                  Our Ethos
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Custom Itinerary
                </Link>
              </li>
            </ul>

            <div className="flex flex-wrap gap-2.5 pt-3">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  `Hello ${settings.name}, I would like to plan a private trek in the High Atlas.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-white hover:text-[#181818] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                WhatsApp
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-white hover:text-[#181818] transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Instagram
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Locale Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 text-xs text-[#E5DFD7]/55">
          <p>
            © {new Date().getFullYear()} {settings.name} ({settings.domain}).
            All rights reserved.
          </p>
          {/*<div className="flex items-center gap-4">
            <span className="text-[#FAF9F6]">EN</span>
            <span className="text-white/20">/</span>
            <span title="French edition coming soon" className="text-[#E5DFD7]/40">
              FR
            </span>
            <span className="text-white/20">/</span>
            <span title="Spanish edition coming soon" className="text-[#E5DFD7]/40">
              ES
            </span>
          </div>*/}
        </div>
      </div>
    </footer>
  );
}
