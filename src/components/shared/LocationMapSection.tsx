"use client";

import React from "react";
import { ArrowUpRight, Compass, MapPin } from "lucide-react";
import type { SiteMapConfig } from "@/lib/cms-types";
import { Reveal } from "@/components/motion/MotionPrimitives";

interface LocationMapSectionProps {
  map: SiteMapConfig;
  compact?: boolean;
}

export function LocationMapSection({
  map,
  compact = false,
}: LocationMapSectionProps) {
  if (!map.enabled || !map.embedUrl) {
    return null;
  }

  if (compact) {
    return (
      <Reveal delay={0.18}>
        <div className="overflow-hidden rounded-2xl border border-[#E5DFD7] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD7] px-6 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B06C4E]">
                {map.locationName}
              </p>
              <h3 className="mt-0.5 font-serif text-xl text-[#181818]">
                {map.title}
              </h3>
            </div>
            {map.directionsUrl && (
              <a
                href={map.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#181818] transition-colors hover:border-[#181818]"
              >
                Open in Maps
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            )}
          </div>
          <div className="relative aspect-[16/10] w-full bg-[#F3EFEA]">
            <iframe
              src={map.embedUrl}
              title={map.title || "Morocco Wanderers Location Map"}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 text-xs text-[#6B6661]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#B06C4E]" strokeWidth={1.5} />
              {map.addressLabel}
            </span>
            {map.coordinatesText && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#181818]">
                <Compass className="h-3.5 w-3.5 text-[#6B6661]" strokeWidth={1.5} />
                {map.coordinatesText}
              </span>
            )}
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <section className="bg-[#FAF9F6] border-t border-[#E5DFD7] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
              {map.locationName}
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
              {map.title}
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#6B6661] font-light">
            {map.subtitle}
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-[#E5DFD7] bg-white">
            <div className="relative h-[360px] sm:h-[440px] w-full bg-[#F3EFEA]">
              <iframe
                src={map.embedUrl}
                title={map.title || "Morocco Wanderers Location Map"}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-6 py-5 bg-white border-t border-[#E5DFD7]">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-2 text-sm font-medium text-[#181818]">
                  <MapPin className="h-4 w-4 text-[#B06C4E]" strokeWidth={1.5} />
                  {map.addressLabel}
                </p>
                {map.coordinatesText && (
                  <p className="text-xs text-[#6B6661] pl-6">
                    {map.coordinatesText}
                  </p>
                )}
              </div>
              {map.directionsUrl && (
                <a
                  href={map.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#181818] px-6 py-3 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#2C2A29]"
                >
                  Get Directions
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
