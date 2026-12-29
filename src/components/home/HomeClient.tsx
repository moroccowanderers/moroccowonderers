"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Clock,
  Instagram,
  Mountain,
  SlidersHorizontal,
  Sparkles,
  HeartHandshake,
  Route,
  ShieldCheck,
  MessageCircle,
  X,
} from "lucide-react";
import {
  TOUR_CATEGORIES,
  DURATION_BUCKETS,
  DIFFICULTY_LEVELS,
  type TourCategory,
  type DurationBucket,
  type TourDifficulty,
} from "@/data/tours";
import type { MediaAsset } from "@/data/media";
import {
  buildWhatsAppLink,
  getInstagramHandle,
  normalizeInstagramUrl,
  type CmsTour,
  type HomepageContent,
  type SiteSettings,
  type TrustPillar,
} from "@/lib/cms-types";
import {
  Reveal,
  HeroSlideshow,
  ParallaxImage,
  EDITORIAL_EASE,
} from "@/components/motion/MotionPrimitives";
import { TourCard } from "@/components/tours/TourCard";
import { Lightbox } from "@/components/ui/Lightbox";
import { LocationMapSection } from "@/components/shared/LocationMapSection";

interface HomeClientProps {
  tours: CmsTour[];
  gallery: MediaAsset[];
  settings: SiteSettings;
  homepage: HomepageContent;
}

const PILLAR_ICONS: Record<TrustPillar["icon"], React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  compass: Compass,
  heart: HeartHandshake,
  route: Route,
  mountain: Mountain,
  shield: ShieldCheck,
  sparkles: Sparkles,
};

export function HomeClient({
  tours,
  gallery,
  settings,
  homepage,
}: HomeClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<TourCategory>("All");
  const [selectedDuration, setSelectedDuration] =
    useState<DurationBucket>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    "All" | TourDifficulty
  >("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState<number>(0);

  const heroSlides = homepage.hero.slides;

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroSlideIndex, heroSlides.length]);

  const safeSlideIndex = heroSlideIndex % Math.max(heroSlides.length, 1);
  const activeHeroSlide = heroSlides[safeSlideIndex] ?? heroSlides[0];

  const filteredTours = useMemo(() => {
    return tours.filter((tour) => {
      const matchesCategory =
        selectedCategory === "All" ||
        tour.categories.includes(selectedCategory);
      const matchesDuration =
        selectedDuration === "All" || tour.durationBucket === selectedDuration;
      const matchesDifficulty =
        selectedDifficulty === "All" || tour.difficulty === selectedDifficulty;
      return matchesCategory && matchesDuration && matchesDifficulty;
    });
  }, [tours, selectedCategory, selectedDuration, selectedDifficulty]);

  const hasSecondaryFilters =
    selectedDuration !== "All" || selectedDifficulty !== "All";

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById("experiences");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedDuration("All");
    setSelectedDifficulty("All");
  };

  const primaryFeaturedTour =
    tours.find((t) => t.slug === homepage.expeditionBanner.primaryTourSlug) ??
    tours[0];
  const secondaryFeaturedTour =
    tours.find((t) => t.slug === homepage.expeditionBanner.secondaryTourSlug) ??
    tours[1];
  const instagramUrl = normalizeInstagramUrl(settings.social.instagram);
  const instagramHandle = getInstagramHandle(settings.social.instagram);

  return (
    <>
      {/* 1. FULL-BLEED EDITORIAL HERO */}
      <section className="relative flex min-h-[92vh] w-full flex-col justify-end overflow-hidden bg-[#181818] pt-28 pb-12 sm:pb-16 lg:pb-20">
        {heroSlides.length > 0 && (
          <HeroSlideshow slides={heroSlides} activeIndex={safeSlideIndex} />
        )}

        {/* Soft atmospheric gradient scrim for editorial legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#181818]/50 via-[#181818]/25 to-[#181818]/80" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FAF9F6]/85">
                <span className="h-px w-7 bg-[#FAF9F6]/60" />
                {homepage.hero.eyebrow}
              </p>

              <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] font-normal leading-[1.06] tracking-[-0.02em] text-[#FAF9F6]">
                {homepage.hero.headline}{" "}
                {homepage.hero.headlineItalic && (
                  <span className="italic font-normal">
                    {homepage.hero.headlineItalic}
                  </span>
                )}
              </h1>

              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#FAF9F6]/85 font-light">
                {homepage.hero.subheadline}
              </p>
            </div>

            {/* Minimalist Scene Editorial Switcher */}
            {activeHeroSlide && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.28,
                  ease: EDITORIAL_EASE,
                }}
                className="flex flex-col items-start lg:items-end gap-3"
              >
                <div className="text-left lg:text-right">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/70">
                    {String(safeSlideIndex + 1).padStart(2, "0")} /{" "}
                    {String(heroSlides.length).padStart(2, "0")} ·{" "}
                    {activeHeroSlide.location}
                  </p>
                  <p className="mt-0.5 font-serif text-lg italic text-[#FAF9F6]">
                    {activeHeroSlide.label}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Hero landscape scenes"
                  className="flex flex-wrap items-center gap-2"
                >
                  {heroSlides.map((slide, idx) => {
                    const isActive = idx === safeSlideIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show hero scene ${idx + 1}: ${slide.label}`}
                        onClick={() => setHeroSlideIndex(idx)}
                        className={`group relative h-11 w-16 sm:h-12 sm:w-20 overflow-hidden rounded-xl border transition-all duration-500 cursor-pointer ${
                          isActive
                            ? "border-white ring-1 ring-white/60 opacity-100 scale-100"
                            : "border-white/30 opacity-65 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={slide.src}
                          alt={slide.label}
                          fill
                          sizes="80px"
                          className="object-cover"
                          style={{ objectPosition: slide.focalPoint }}
                        />
                        {isActive && (
                          <motion.span
                            key={`progress-${slide.id}-${safeSlideIndex}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 6.5, ease: "linear" }}
                            className="absolute bottom-0 left-0 right-0 h-0.5 origin-left bg-white"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* Floating Pill Search / Filter Bar */}
          <motion.form
            onSubmit={handleHeroSearch}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3, ease: EDITORIAL_EASE }}
            aria-label="Filter High Atlas experiences"
            className="mt-10 lg:mt-14 w-full max-w-4xl rounded-2xl lg:rounded-full border border-[#E5DFD7]/90 bg-white p-2.5 sm:p-3"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-center lg:gap-0">
              <label className="flex flex-col px-4 py-2 lg:border-r lg:border-[#E5DFD7] cursor-pointer">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6661]">
                  <Compass className="h-3 w-3" strokeWidth={1.5} />
                  Category
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as TourCategory)
                  }
                  className="mt-1 bg-transparent text-sm font-medium text-[#181818] focus:outline-none cursor-pointer"
                >
                  {TOUR_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "All" ? `All Experiences (${tours.length})` : cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col px-4 py-2 lg:border-r lg:border-[#E5DFD7] cursor-pointer">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6661]">
                  <Clock className="h-3 w-3" strokeWidth={1.5} />
                  Duration
                </span>
                <select
                  value={selectedDuration}
                  onChange={(e) =>
                    setSelectedDuration(e.target.value as DurationBucket)
                  }
                  className="mt-1 bg-transparent text-sm font-medium text-[#181818] focus:outline-none cursor-pointer"
                >
                  {DURATION_BUCKETS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur === "All" ? "Any Duration" : dur}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col px-4 py-2 cursor-pointer">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6661]">
                  <Mountain className="h-3 w-3" strokeWidth={1.5} />
                  Difficulty
                </span>
                <select
                  value={selectedDifficulty}
                  onChange={(e) =>
                    setSelectedDifficulty(
                      e.target.value as "All" | TourDifficulty
                    )
                  }
                  className="mt-1 bg-transparent text-sm font-medium text-[#181818] focus:outline-none cursor-pointer"
                >
                  {DIFFICULTY_LEVELS.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff === "All" ? "Any Level" : diff}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="flex h-12 sm:col-span-3 lg:col-span-1 items-center justify-center gap-2 rounded-xl lg:rounded-full bg-[#181818] px-7 text-sm font-medium text-[#FAF9F6] transition-colors duration-300 hover:bg-[#2C2A29] cursor-pointer"
              >
                Explore ({filteredTours.length})
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* 2. CURATED TOUR GRID */}
      <section
        id="experiences"
        className="scroll-mt-20 bg-[#FAF9F6] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
                {homepage.experiencesSection.eyebrow}
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
                {homepage.experiencesSection.title}
              </h2>
            </div>

            <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#6B6661] font-light">
              {homepage.experiencesSection.subtitle}
            </p>
          </Reveal>

          {/* Category Filter Pills */}
          <Reveal delay={0.08} className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD7] pb-6">
              <div
                role="tablist"
                aria-label="Filter experiences by category"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              >
                {TOUR_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`shrink-0 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-medium transition-all duration-300 cursor-pointer ${
                        active
                          ? "bg-[#181818] text-[#FAF9F6]"
                          : "border border-[#E5DFD7] bg-white text-[#6B6661] hover:border-[#181818] hover:text-[#181818]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-[#6B6661]">
                {hasSecondaryFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFEA] px-3.5 py-1.5 text-xs font-medium text-[#181818] hover:bg-[#E5DFD7] transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3 w-3" strokeWidth={1.5} />
                    {selectedDuration !== "All" ? selectedDuration : ""}
                    {selectedDuration !== "All" && selectedDifficulty !== "All"
                      ? " · "
                      : ""}
                    {selectedDifficulty !== "All" ? selectedDifficulty : ""}
                    <X className="h-3 w-3 ml-0.5" strokeWidth={1.5} />
                  </button>
                )}
                <span>
                  Showing{" "}
                  <strong className="font-semibold text-[#181818]">
                    {filteredTours.length}
                  </strong>{" "}
                  of {tours.length} experiences
                </span>
              </div>
            </div>
          </Reveal>

          {/* Cards Grid */}
          {filteredTours.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour, index) => (
                <TourCard
                  key={tour.slug}
                  tour={tour}
                  gallery={gallery}
                  index={index}
                  showPrices={settings.showPrices}
                />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-[#E5DFD7] bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl text-[#181818]">
                No itineraries match that exact combination.
              </p>
              <p className="mt-2 text-sm text-[#6B6661]">
                Reset the filters to view all {tours.length} curated High Atlas
                experiences, or ask us to tailor a bespoke itinerary.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-full bg-[#181818] px-6 py-2.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#2C2A29] transition-colors cursor-pointer"
                >
                  View All {tours.length} Experiences
                </button>
                <Link
                  href="/contact"
                  className="rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-6 py-2.5 text-xs font-medium text-[#181818] hover:border-[#181818] transition-colors"
                >
                  Request Custom Trip
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. EDITORIAL SPLIT SECTION — BRAND STORY */}
      <section
        id="about"
        className="scroll-mt-20 bg-[#F3EFEA] border-y border-[#E5DFD7] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 space-y-6">
              <Reveal>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
                  {homepage.brandStory.eyebrow}
                </p>
                <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
                  {homepage.brandStory.title}{" "}
                  {homepage.brandStory.titleItalic && (
                    <span className="italic">
                      {homepage.brandStory.titleItalic}
                    </span>
                  )}
                </h2>
              </Reveal>

              <Reveal delay={0.1} className="space-y-4">
                {homepage.brandStory.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base leading-relaxed text-[#6B6661] font-light"
                  >
                    {paragraph}
                  </p>
                ))}
              </Reveal>

              {/* Editorial Stats Row */}
              <Reveal delay={0.16}>
                <div className="grid grid-cols-3 gap-6 border-t border-[#E5DFD7] pt-7">
                  {homepage.brandStory.stats.map((stat, idx) => (
                    <div key={idx}>
                      <p className="font-serif text-3xl text-[#181818]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs text-[#6B6661]">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.22} className="pt-2">
                <Link
                  href={homepage.brandStory.ctaHref || "/contact"}
                  className="inline-flex items-center gap-2 rounded-full bg-[#181818] px-7 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#2C2A29]"
                >
                  {homepage.brandStory.ctaLabel}
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              </Reveal>
            </div>

            {/* Overlapping Editorial Photography Composition */}
            <div className="lg:col-span-7">
              <div className="relative grid grid-cols-12 gap-4 sm:gap-6 items-end">
                <Reveal className="col-span-7">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6]">
                    <Image
                      src={homepage.brandStory.primaryImageSrc}
                      alt={homepage.brandStory.primaryImageAlt}
                      fill
                      sizes="(max-width: 1024px) 60vw, 35vw"
                      className="object-cover"
                      style={{
                        objectPosition:
                          homepage.brandStory.primaryImageFocalPoint || "50% 50%",
                      }}
                    />
                  </div>
                </Reveal>

                <div className="col-span-5 space-y-4 sm:space-y-6">
                  <Reveal delay={0.12}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6]">
                      <Image
                        src={homepage.brandStory.secondaryImageSrc}
                        alt={homepage.brandStory.secondaryImageAlt}
                        fill
                        sizes="(max-width: 1024px) 40vw, 24vw"
                        className="object-cover"
                        style={{
                          objectPosition:
                            homepage.brandStory.secondaryImageFocalPoint ||
                            "50% 50%",
                        }}
                      />
                    </div>
                  </Reveal>

                  <Reveal delay={0.2}>
                    <div className="rounded-2xl border border-[#E5DFD7] bg-white p-5">
                      <p className="font-serif text-lg italic text-[#181818] leading-snug">
                        &ldquo;{homepage.brandStory.quote}&rdquo;
                      </p>
                      <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-[#6B6661]">
                        {homepage.brandStory.quoteAuthor}
                      </p>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PARALLAX FEATURED EXPEDITION BANNER */}
      <section id="expeditions" className="scroll-mt-20 relative w-full">
        <ParallaxImage
          src={homepage.expeditionBanner.backgroundImageSrc}
          alt={homepage.expeditionBanner.backgroundImageAlt}
          focalPoint="50% 52%"
          speed={56}
          className="min-h-[640px] lg:min-h-[700px] flex items-center py-20 sm:py-24"
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#181818]/85 via-[#181818]/65 to-[#181818]/45" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <Reveal className="lg:col-span-7 text-[#FAF9F6]">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FAF9F6]">
                  <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                  {homepage.expeditionBanner.badge}
                </span>

                <h2 className="mt-5 font-serif text-3xl sm:text-5xl lg:text-[54px] leading-[1.08] text-[#FAF9F6]">
                  {homepage.expeditionBanner.title}{" "}
                  {homepage.expeditionBanner.titleItalic && (
                    <span className="italic">
                      {homepage.expeditionBanner.titleItalic}
                    </span>
                  )}
                </h2>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E5DFD7]/85 font-light">
                  {homepage.expeditionBanner.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  {primaryFeaturedTour && (
                    <Link
                      href={`/tours/${primaryFeaturedTour.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F6] px-6 py-3.5 text-sm font-medium text-[#181818] transition-colors hover:bg-white"
                    >
                      {homepage.expeditionBanner.primaryCtaLabel ||
                        primaryFeaturedTour.title}
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </Link>
                  )}
                  {secondaryFeaturedTour && (
                    <Link
                      href={`/tours/${secondaryFeaturedTour.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-white hover:text-[#181818]"
                    >
                      {homepage.expeditionBanner.secondaryCtaLabel ||
                        secondaryFeaturedTour.title}
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </Link>
                  )}
                </div>
              </Reveal>

              {/* Secondary Editorial Preview Card */}
              {secondaryFeaturedTour && (
                <Reveal delay={0.14} className="lg:col-span-5">
                  <Link
                    href={`/tours/${secondaryFeaturedTour.slug}`}
                    className="group flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch overflow-hidden rounded-2xl border border-white/15 bg-[#181818]/75 backdrop-blur-md transition-colors hover:border-white/30"
                  >
                    <div className="relative h-56 sm:h-auto sm:w-44 lg:h-52 lg:w-full xl:h-auto xl:w-44 shrink-0 overflow-hidden">
                      <Image
                        src={homepage.expeditionBanner.secondaryCardImageSrc}
                        alt={homepage.expeditionBanner.secondaryCardImageAlt}
                        fill
                        sizes="(max-width: 1280px) 100vw, 200px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        style={{ objectPosition: "50% 60%" }}
                      />
                    </div>
                    <div className="flex flex-col justify-between p-6 text-[#FAF9F6]">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#E5DFD7]/70">
                          {secondaryFeaturedTour.durationLabel} ·{" "}
                          {secondaryFeaturedTour.elevation}
                        </p>
                        <h3 className="mt-2 font-serif text-2xl leading-snug">
                          {secondaryFeaturedTour.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#E5DFD7]/75 font-light">
                          {secondaryFeaturedTour.tagline}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 text-xs">
                        <span className="font-medium">
                          {settings.showPrices
                            ? `From €${secondaryFeaturedTour.startingPriceEur} / guest`
                            : secondaryFeaturedTour.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#E5DFD7] group-hover:text-white">
                          View Traverse
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            strokeWidth={1.5}
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )}
            </div>
          </div>
        </ParallaxImage>
      </section>

      {/* 5. VISUAL LOOKBOOK STRIP */}
      <section className="bg-[#FAF9F6] py-20 sm:py-24 lg:py-28 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
                {homepage.lookbookSection.eyebrow}
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
                {homepage.lookbookSection.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD7] bg-white px-5 py-2.5 text-xs font-medium text-[#181818] transition-colors hover:border-[#181818]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#B06C4E]" strokeWidth={1.5} />
                  Follow {instagramHandle || "Instagram"}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              )}
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD7] bg-white px-5 py-2.5 text-xs font-medium text-[#181818] transition-colors hover:border-[#181818]"
              >
                {homepage.lookbookSection.ctaLabel} ({gallery.length})
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Continuous Editorial Lookbook Marquee */}
        {gallery.length > 0 && (
          <div className="mt-12 relative">
            <div className="animate-lookbook-marquee gap-5 px-5">
              {[...gallery, ...gallery].map((photo, idx) => {
                const originalIndex = idx % gallery.length;
                const isTall = originalIndex % 2 === 0;
                return (
                  <button
                    key={`${photo.id}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(originalIndex)}
                    aria-label={`View photograph: ${photo.caption}`}
                    className={`group relative shrink-0 overflow-hidden rounded-2xl border border-[#E5DFD7] bg-[#F3EFEA] text-left cursor-pointer ${
                      isTall
                        ? "w-56 sm:w-64 aspect-[3/4]"
                        : "w-64 sm:w-72 aspect-[4/5] self-center"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="288px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ objectPosition: photo.focalPoint }}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#181818]/75 via-[#181818]/20 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#E5DFD7]">
                        {photo.location}
                      </p>
                      <p className="mt-0.5 text-xs text-white line-clamp-1 font-light">
                        {photo.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 6. TRUST / WHY WANDER WITH US */}
      <section className="bg-[#F3EFEA] border-t border-[#E5DFD7] py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
              {homepage.trustSection.eyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
              {homepage.trustSection.title}
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {homepage.trustSection.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[pillar.icon] ?? Compass;
              return (
                <Reveal key={`${pillar.title}-${idx}`} delay={idx * 0.08}>
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5DFD7] bg-white p-8 lg:p-10">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B6661]">
                          {pillar.eyebrow}
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD7] bg-[#FAF9F6] text-[#181818]">
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                      </div>

                      <h3 className="mt-7 font-serif text-2xl text-[#181818]">
                        {pillar.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#6B6661] font-light">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Closing Bespoke Inquiry Band */}
          <Reveal delay={0.14} className="mt-16">
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#B06C4E]">
                  {homepage.closingCta.eyebrow}
                </p>
                <h3 className="mt-2 font-serif text-3xl sm:text-4xl text-[#181818] leading-tight">
                  {homepage.closingCta.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#6B6661] font-light">
                  {homepage.closingCta.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#181818] px-7 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#2C2A29]"
                >
                  {homepage.closingCta.primaryCtaLabel}
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <a
                  href={buildWhatsAppLink(
                    settings.whatsappNumber,
                    homepage.closingCta.whatsappMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD7] bg-white px-6 py-3.5 text-sm font-medium text-[#181818] transition-colors hover:border-[#181818]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  WhatsApp Us
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. HIGH ATLAS & MOUNT TOUBKAL PLANNING GUIDE (GEO / DIRECT ANSWERS) */}
      <section
        id="planning-guide"
        className="scroll-mt-20 bg-[#FAF9F6] border-t border-[#E5DFD7] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B6661]">
                High Atlas Field Notes
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-[#181818] leading-[1.12]">
                Essential Mount Toubkal &amp; High Atlas trekking answers.
              </h2>
            </div>
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#6B6661] font-light">
              Practical guidance from our Marrakech and Imlil mountain team on
              seasons, transfers, routes, and pacing across Morocco&apos;s High
              Atlas.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-[#E5DFD7] bg-white p-7 sm:p-8">
              <h3 className="font-serif text-xl sm:text-2xl text-[#181818]">
                When is the best time to climb Mount Toubkal and trek the High
                Atlas?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6661] font-light">
                The main non-technical trekking season for Mount Toubkal
                (4,167m) runs from <strong className="font-medium text-[#181818]">April through November</strong>,
                with high passes such as Tizi n&apos;Aguelzim (3,560m) and{" "}
                <Link
                  href="/tours/6-days-toubkal-lac-difni"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Lac d&apos;Ifni
                </Link>{" "}
                typically clearest from May to October. From December to March,
                summit ascents run as winter snow treks using crampons, while
                lower{" "}
                <Link
                  href="/tours/5-days-berber-valleys-tour"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Berber valley routes
                </Link>{" "}
                and Imlil excursions operate year-round.
              </p>
            </article>

            <article className="rounded-2xl border border-[#E5DFD7] bg-white p-7 sm:p-8">
              <h3 className="font-serif text-xl sm:text-2xl text-[#181818]">
                How far is Imlil from Marrakech, and where do treks depart?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6661] font-light">
                Imlil (1,740m), the main trailhead for Toubkal National Park, is
                approximately <strong className="font-medium text-[#181818]">90 minutes south of Marrakech</strong>.
                We arrange private door-to-door transfers from riads and hotels
                across Marrakech Medina, Gueliz, and Palmeraie, or meet you
                directly at our mountain base in Imlil.
              </p>
            </article>

            <article className="rounded-2xl border border-[#E5DFD7] bg-white p-7 sm:p-8">
              <h3 className="font-serif text-xl sm:text-2xl text-[#181818]">
                How do I choose between the 2-day, 3-day, and 4-day Toubkal
                routes?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6661] font-light">
                The{" "}
                <Link
                  href="/tours/2-days-mount-toubkal-ascent"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  2 Days Mount Toubkal Ascent
                </Link>{" "}
                follows the direct Mizane Valley trail via Sidi Chamharouch and
                Refuge du Toubkal (3,207m). For steadier acclimatization and
                quieter ridges, the{" "}
                <Link
                  href="/tours/3-days-toubkal-pass-aguelzim"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  3 Days Toubkal via Aguelzim
                </Link>{" "}
                approaches through Azzaden Valley, while{" "}
                <Link
                  href="/tours/4-days-ouanoukrim-toubkal"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  4 Days Ouanoukrim &amp; Toubkal
                </Link>{" "}
                links both 4,000m+ massifs.
              </p>
            </article>

            <article className="rounded-2xl border border-[#E5DFD7] bg-white p-7 sm:p-8">
              <h3 className="font-serif text-xl sm:text-2xl text-[#181818]">
                What easy day trips and cultural experiences are available from
                Marrakech?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6661] font-light">
                Travelers seeking a relaxed day in the mountains without a
                summit push can choose the{" "}
                <Link
                  href="/tours/1-day-imlil-excursion"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  1 Day Imlil Excursion
                </Link>
                , a scenic ridge walk on{" "}
                <Link
                  href="/tours/1-day-tizi-mzik-pass"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Tizi Mzik Pass (2,489m)
                </Link>
                , the{" "}
                <Link
                  href="/tours/sky-tour-oukaimeden"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Oukaïmeden Sky Tour
                </Link>
                , or a private{" "}
                <Link
                  href="/tours/lunch-with-a-berber-family"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Lunch with a Berber Family
                </Link>
                . Every route can be tailored through our{" "}
                <Link
                  href="/contact"
                  className="text-[#181818] underline underline-offset-4 hover:text-[#B06C4E]"
                >
                  Marrakech concierge
                </Link>
                .
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 8. OPTIONAL INTERACTIVE MAP SECTION */}
      {settings.map.enabled && settings.map.showOnHomepage && (
        <LocationMapSection map={settings.map} />
      )}

      {/* Mobile Floating Concierge CTA */}
      <div className="fixed bottom-4 inset-x-4 z-30 md:hidden pointer-events-none">
        <div className="pointer-events-auto mx-auto flex max-w-sm items-center justify-between gap-2 rounded-full border border-[#E5DFD7] bg-white/95 backdrop-blur-md p-1.5 pl-4">
          <span className="text-xs font-medium text-[#181818]">
            Private Atlas Expeditions
          </span>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181818] px-4 py-2 text-xs font-medium text-[#FAF9F6]"
          >
            Book a Tour
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <Lightbox
        images={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
