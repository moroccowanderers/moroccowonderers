"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { MediaAsset } from "@/data/media";
import type {
  CmsTour,
  HomepageContent,
  TrustPillar,
} from "@/lib/cms-types";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface HomepageManagerProps {
  initialHomepage: HomepageContent;
  tours: CmsTour[];
  gallery: MediaAsset[];
  onSaved: (homepage: HomepageContent) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

type SectionKey =
  | "hero"
  | "experiences"
  | "story"
  | "banner"
  | "lookbook"
  | "trust";

const SECTION_TABS: { key: SectionKey; label: string }[] = [
  { key: "hero", label: "1. Hero & Slides" },
  { key: "experiences", label: "2. Tours Header" },
  { key: "story", label: "3. Brand Story" },
  { key: "banner", label: "4. Expedition Banner" },
  { key: "lookbook", label: "5. Lookbook Strip" },
  { key: "trust", label: "6. Trust & Closing CTA" },
];

const PILLAR_ICON_OPTIONS: TrustPillar["icon"][] = [
  "compass",
  "heart",
  "route",
  "mountain",
  "shield",
  "sparkles",
];

export function HomepageManager({
  initialHomepage,
  tours,
  gallery,
  onSaved,
  onNotify,
}: HomepageManagerProps) {
  const [form, setForm] = useState<HomepageContent>(initialHomepage);
  const [activeSection, setActiveSection] = useState<SectionKey>("hero");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        homepage?: HomepageContent;
        error?: string;
      };
      if (!res.ok || !data.homepage) {
        onNotify("error", data.error || "Failed to save homepage.");
        return;
      }
      setForm(data.homepage);
      onSaved(data.homepage);
      onNotify("success", "Homepage sections updated live!");
    } catch {
      onNotify("error", "Network error while saving homepage.");
    } finally {
      setSaving(false);
    }
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    const next = [...form.hero.slides];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setForm({ ...form, hero: { ...form.hero, slides: next } });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Homepage Sections Editor
          </h2>
          <p className="text-xs text-zinc-500">
            Edit headlines, descriptions, photos, stats, hero slides, and CTAs
            across every section of the homepage.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Publishing..." : "Publish Homepage"}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTION_TABS.map((tab) => {
          const active = activeSection === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSection(tab.key)}
              className={`rounded-xl px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                active
                  ? "bg-[#141416] text-white shadow-xs"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. HERO & SLIDES */}
      {activeSection === "hero" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-semibold text-zinc-900">
              Hero Headlines &amp; Copy
            </h3>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Top Eyebrow
              </span>
              <input
                type="text"
                value={form.hero.eyebrow}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hero: { ...form.hero, eyebrow: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Main Headline
                </span>
                <input
                  type="text"
                  value={form.hero.headline}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, headline: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Italic Accent Ending
                </span>
                <input
                  type="text"
                  value={form.hero.headlineItalic}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, headlineItalic: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm italic focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Subheadline Paragraph
              </span>
              <textarea
                rows={3}
                value={form.hero.subheadline}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hero: { ...form.hero, subheadline: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  Hero Background Slides ({form.hero.slides.length})
                </h3>
                <p className="text-xs text-zinc-500">
                  Add, reorder, or replace full-screen hero landscape scenes.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    hero: {
                      ...form.hero,
                      slides: [
                        ...form.hero.slides,
                        {
                          id: `slide-${Date.now().toString(36)}`,
                          src: "/images/hero/001.avif",
                          alt: "High Atlas mountain vista",
                          label: "New Atlas Scene",
                          location: "High Atlas, Morocco",
                          focalPoint: "50% 50%",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Slide
              </button>
            </div>

            <div className="space-y-4">
              {form.hero.slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-700">
                      Slide #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, 1)}
                        disabled={idx === form.hero.slides.length - 1}
                        className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {form.hero.slides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              hero: {
                                ...form.hero,
                                slides: form.hero.slides.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            })
                          }
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <ImageUploadField
                    label="Slide Image"
                    value={slide.src}
                    gallery={gallery}
                    onChange={(val) => {
                      const next = [...form.hero.slides];
                      next[idx] = { ...slide, src: val };
                      setForm({ ...form, hero: { ...form.hero, slides: next } });
                    }}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={slide.label}
                      placeholder="Scene Label"
                      onChange={(e) => {
                        const next = [...form.hero.slides];
                        next[idx] = { ...slide, label: e.target.value };
                        setForm({ ...form, hero: { ...form.hero, slides: next } });
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={slide.location}
                      placeholder="Location"
                      onChange={(e) => {
                        const next = [...form.hero.slides];
                        next[idx] = { ...slide, location: e.target.value };
                        setForm({ ...form, hero: { ...form.hero, slides: next } });
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={slide.focalPoint}
                      placeholder="Focal point (50% 45%)"
                      onChange={(e) => {
                        const next = [...form.hero.slides];
                        next[idx] = { ...slide, focalPoint: e.target.value };
                        setForm({ ...form, hero: { ...form.hero, slides: next } });
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={slide.alt}
                    placeholder="SEO alt description"
                    onChange={(e) => {
                      const next = [...form.hero.slides];
                      next[idx] = { ...slide, alt: e.target.value };
                      setForm({ ...form, hero: { ...form.hero, slides: next } });
                    }}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. EXPERIENCES HEADER */}
      {activeSection === "experiences" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-zinc-900">
            Curated Experiences Grid Header
          </h3>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Eyebrow
            </span>
            <input
              type="text"
              value={form.experiencesSection.eyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  experiencesSection: {
                    ...form.experiencesSection,
                    eyebrow: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Section Heading
            </span>
            <input
              type="text"
              value={form.experiencesSection.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  experiencesSection: {
                    ...form.experiencesSection,
                    title: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Subtitle
            </span>
            <textarea
              rows={3}
              value={form.experiencesSection.subtitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  experiencesSection: {
                    ...form.experiencesSection,
                    subtitle: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      )}

      {/* 3. BRAND STORY */}
      {activeSection === "story" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-semibold text-zinc-900">
              Brand Story &amp; Ethos Section (#about)
            </h3>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Eyebrow
              </span>
              <input
                type="text"
                value={form.brandStory.eyebrow}
                onChange={(e) =>
                  setForm({
                    ...form,
                    brandStory: { ...form.brandStory, eyebrow: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Heading
                </span>
                <input
                  type="text"
                  value={form.brandStory.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      brandStory: { ...form.brandStory, title: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Italic Accent
                </span>
                <input
                  type="text"
                  value={form.brandStory.titleItalic}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      brandStory: {
                        ...form.brandStory,
                        titleItalic: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm italic focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            {/* Paragraphs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Story Paragraphs
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      brandStory: {
                        ...form.brandStory,
                        paragraphs: [...form.brandStory.paragraphs, ""],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B06C4E] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Paragraph
                </button>
              </div>
              {form.brandStory.paragraphs.map((p, idx) => (
                <div key={idx} className="flex gap-2">
                  <textarea
                    rows={3}
                    value={p}
                    onChange={(e) => {
                      const next = [...form.brandStory.paragraphs];
                      next[idx] = e.target.value;
                      setForm({
                        ...form,
                        brandStory: { ...form.brandStory, paragraphs: next },
                      });
                    }}
                    className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                  {form.brandStory.paragraphs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          brandStory: {
                            ...form.brandStory,
                            paragraphs: form.brandStory.paragraphs.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="self-start rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Key Stats Row (3 columns)
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {form.brandStory.stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2"
                  >
                    <input
                      type="text"
                      value={stat.value}
                      placeholder="Value (e.g. 4,167m)"
                      onChange={(e) => {
                        const next = [...form.brandStory.stats];
                        next[idx] = { ...stat, value: e.target.value };
                        setForm({
                          ...form,
                          brandStory: { ...form.brandStory, stats: next },
                        });
                      }}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-semibold focus:border-zinc-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const next = [...form.brandStory.stats];
                        next[idx] = { ...stat, label: e.target.value };
                        setForm({
                          ...form,
                          brandStory: { ...form.brandStory, stats: next },
                        });
                      }}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Pull Quote
                </span>
                <textarea
                  rows={2}
                  value={form.brandStory.quote}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      brandStory: { ...form.brandStory, quote: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
              <div className="space-y-3">
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Quote Caption
                  </span>
                  <input
                    type="text"
                    value={form.brandStory.quoteAuthor}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        brandStory: {
                          ...form.brandStory,
                          quoteAuthor: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    CTA Button Label
                  </span>
                  <input
                    type="text"
                    value={form.brandStory.ctaLabel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        brandStory: {
                          ...form.brandStory,
                          ctaLabel: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <ImageUploadField
                label="Primary Portrait Photo"
                value={form.brandStory.primaryImageSrc}
                gallery={gallery}
                onChange={(val) =>
                  setForm({
                    ...form,
                    brandStory: { ...form.brandStory, primaryImageSrc: val },
                  })
                }
              />
              <ImageUploadField
                label="Secondary Photo"
                value={form.brandStory.secondaryImageSrc}
                gallery={gallery}
                onChange={(val) =>
                  setForm({
                    ...form,
                    brandStory: { ...form.brandStory, secondaryImageSrc: val },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. PARALLAX FEATURED EXPEDITION BANNER */}
      {activeSection === "banner" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-zinc-900">
            Featured Expedition Parallax Banner (#expeditions)
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Top Badge
              </span>
              <input
                type="text"
                value={form.expeditionBanner.badge}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      badge: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Heading
              </span>
              <input
                type="text"
                value={form.expeditionBanner.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      title: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Italic Accent
              </span>
              <input
                type="text"
                value={form.expeditionBanner.titleItalic}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      titleItalic: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm italic focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Description
            </span>
            <textarea
              rows={3}
              value={form.expeditionBanner.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  expeditionBanner: {
                    ...form.expeditionBanner,
                    description: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Primary Linked Tour
              </span>
              <select
                value={form.expeditionBanner.primaryTourSlug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      primaryTourSlug: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              >
                {tours.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Primary Button Label
              </span>
              <input
                type="text"
                value={form.expeditionBanner.primaryCtaLabel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      primaryCtaLabel: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Secondary Linked Tour (Preview Card)
              </span>
              <select
                value={form.expeditionBanner.secondaryTourSlug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      secondaryTourSlug: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              >
                {tours.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Secondary Button Label
              </span>
              <input
                type="text"
                value={form.expeditionBanner.secondaryCtaLabel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expeditionBanner: {
                      ...form.expeditionBanner,
                      secondaryCtaLabel: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <ImageUploadField
              label="Parallax Background Image"
              value={form.expeditionBanner.backgroundImageSrc}
              gallery={gallery}
              onChange={(val) =>
                setForm({
                  ...form,
                  expeditionBanner: {
                    ...form.expeditionBanner,
                    backgroundImageSrc: val,
                  },
                })
              }
            />
            <ImageUploadField
              label="Secondary Card Thumbnail"
              value={form.expeditionBanner.secondaryCardImageSrc}
              gallery={gallery}
              onChange={(val) =>
                setForm({
                  ...form,
                  expeditionBanner: {
                    ...form.expeditionBanner,
                    secondaryCardImageSrc: val,
                  },
                })
              }
            />
          </div>
        </div>
      )}

      {/* 5. LOOKBOOK STRIP */}
      {activeSection === "lookbook" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-zinc-900">
            Visual Lookbook Strip Header
          </h3>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Eyebrow
            </span>
            <input
              type="text"
              value={form.lookbookSection.eyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  lookbookSection: {
                    ...form.lookbookSection,
                    eyebrow: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Heading
            </span>
            <input
              type="text"
              value={form.lookbookSection.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  lookbookSection: {
                    ...form.lookbookSection,
                    title: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Gallery Link Label
            </span>
            <input
              type="text"
              value={form.lookbookSection.ctaLabel}
              onChange={(e) =>
                setForm({
                  ...form,
                  lookbookSection: {
                    ...form.lookbookSection,
                    ctaLabel: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      )}

      {/* 6. TRUST PILLARS & CLOSING CTA */}
      {activeSection === "trust" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900">
                Why Wander With Us (Trust Pillars)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    trustSection: {
                      ...form.trustSection,
                      pillars: [
                        ...form.trustSection.pillars,
                        {
                          icon: "sparkles",
                          eyebrow: `0${form.trustSection.pillars.length + 1} / Pillar`,
                          title: "New Pillar",
                          description: "",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Pillar
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Eyebrow
                </span>
                <input
                  type="text"
                  value={form.trustSection.eyebrow}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      trustSection: {
                        ...form.trustSection,
                        eyebrow: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Section Heading
                </span>
                <input
                  type="text"
                  value={form.trustSection.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      trustSection: {
                        ...form.trustSection,
                        title: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="space-y-3">
              {form.trustSection.pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={pillar.eyebrow}
                      placeholder="01 / Expertise"
                      onChange={(e) => {
                        const next = [...form.trustSection.pillars];
                        next[idx] = { ...pillar, eyebrow: e.target.value };
                        setForm({
                          ...form,
                          trustSection: { ...form.trustSection, pillars: next },
                        });
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={pillar.title}
                      placeholder="Pillar Title"
                      onChange={(e) => {
                        const next = [...form.trustSection.pillars];
                        next[idx] = { ...pillar, title: e.target.value };
                        setForm({
                          ...form,
                          trustSection: { ...form.trustSection, pillars: next },
                        });
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium focus:border-zinc-900 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={pillar.icon}
                        onChange={(e) => {
                          const next = [...form.trustSection.pillars];
                          next[idx] = {
                            ...pillar,
                            icon: e.target.value as TrustPillar["icon"],
                          };
                          setForm({
                            ...form,
                            trustSection: { ...form.trustSection, pillars: next },
                          });
                        }}
                        className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                      >
                        {PILLAR_ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>
                            Icon: {ic}
                          </option>
                        ))}
                      </select>
                      {form.trustSection.pillars.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              trustSection: {
                                ...form.trustSection,
                                pillars: form.trustSection.pillars.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            })
                          }
                          className="rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={pillar.description}
                    placeholder="Description..."
                    onChange={(e) => {
                      const next = [...form.trustSection.pillars];
                      next[idx] = { ...pillar, description: e.target.value };
                      setForm({
                        ...form,
                        trustSection: { ...form.trustSection, pillars: next },
                      });
                    }}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Closing CTA */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-semibold text-zinc-900">
              Closing Concierge CTA Banner
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Eyebrow
                </span>
                <input
                  type="text"
                  value={form.closingCta.eyebrow}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      closingCta: {
                        ...form.closingCta,
                        eyebrow: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Button Label
                </span>
                <input
                  type="text"
                  value={form.closingCta.primaryCtaLabel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      closingCta: {
                        ...form.closingCta,
                        primaryCtaLabel: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Headline
              </span>
              <input
                type="text"
                value={form.closingCta.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    closingCta: { ...form.closingCta, title: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Description
              </span>
              <textarea
                rows={2}
                value={form.closingCta.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    closingCta: {
                      ...form.closingCta,
                      description: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Prefilled WhatsApp Message
              </span>
              <input
                type="text"
                value={form.closingCta.whatsappMessage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    closingCta: {
                      ...form.closingCta,
                      whatsappMessage: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}
    </form>
  );
}
