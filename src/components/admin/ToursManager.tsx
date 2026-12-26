"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Loader2,
  Mountain,
  Pencil,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  DIFFICULTY_LEVELS,
  DURATION_BUCKETS,
  TOUR_CATEGORIES,
  type DurationBucket,
  type ItineraryDay,
  type TourCategory,
  type TourDifficulty,
} from "@/data/tours";
import type { MediaAsset } from "@/data/media";
import type { CmsTour } from "@/lib/cms-types";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface ToursManagerProps {
  initialTours: CmsTour[];
  gallery: MediaAsset[];
  onToursChange: (tours: CmsTour[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const VALID_CATEGORIES = TOUR_CATEGORIES.filter(
  (c): c is Exclude<TourCategory, "All"> => c !== "All"
);
const VALID_BUCKETS = DURATION_BUCKETS.filter(
  (b): b is Exclude<DurationBucket, "All"> => b !== "All"
);
const VALID_DIFFICULTIES = DIFFICULTY_LEVELS.filter(
  (d): d is TourDifficulty => d !== "All"
);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyTour(defaultImageId: string): CmsTour {
  return {
    slug: "",
    title: "",
    shortTitle: "",
    tagline: "",
    summary: "",
    editorialOverview: [""],
    durationLabel: "2 Days / 1 Night",
    durationDays: 2,
    durationBucket: "2–3 Days",
    elevation: "3,200m",
    difficulty: "Moderate",
    groupType: "Private or Small Group",
    departure: "Marrakech or Imlil",
    startingPriceEur: 220,
    categories: ["Multi-Day Treks"],
    primaryCategory: "Multi-Day Treks",
    badge: { label: "", tone: "olive" },
    featured: false,
    coverImageId: defaultImageId,
    galleryImageIds: [defaultImageId],
    highlights: [""],
    itinerary: [
      {
        day: 1,
        title: "Marrakech to Imlil Valley",
        elevation: "1,740m",
        walkingTime: "4–5 hrs",
        description: "",
      },
    ],
    included: [
      "Private return transfers from Marrakech",
      "Certified English/French-speaking High Atlas guide",
      "All mountain meals and mint tea",
    ],
    notIncluded: ["Personal trekking gear", "Travel insurance", "Tips"],
    bestSeason: "April – November",
  };
}

function resolveImgSrc(idOrUrl: string, gallery: MediaAsset[]): string {
  if (!idOrUrl) return gallery[0]?.src ?? "/images/gallery/01.jpg";
  if (idOrUrl.startsWith("/") || idOrUrl.startsWith("http")) return idOrUrl;
  return gallery.find((g) => g.id === idOrUrl)?.src ?? gallery[0]?.src ?? "/images/gallery/01.jpg";
}

export function ToursManager({
  initialTours,
  gallery,
  onToursChange,
  onNotify,
}: ToursManagerProps) {
  const [tours, setTours] = useState<CmsTour[]>(initialTours);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<TourCategory>("All");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | null>(
    null
  );
  const [form, setForm] = useState<CmsTour>(() =>
    createEmptyTour(gallery[0]?.id ?? "01")
  );
  const [saving, setSaving] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [newGalleryIdInput, setNewGalleryIdInput] = useState("");

  const filteredTours = useMemo(() => {
    return tours.filter((t) => {
      const matchesCat =
        categoryFilter === "All" || t.categories.includes(categoryFilter);
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [tours, search, categoryFilter]);

  const openCreate = () => {
    setEditingOriginalSlug(null);
    setForm(createEmptyTour(gallery[0]?.id ?? "01"));
    setEditorOpen(true);
  };

  const openEdit = (tour: CmsTour) => {
    setEditingOriginalSlug(tour.slug);
    setForm({
      ...tour,
      badge: tour.badge ?? { label: "", tone: "olive" },
      editorialOverview:
        tour.editorialOverview.length > 0 ? [...tour.editorialOverview] : [""],
      highlights: tour.highlights.length > 0 ? [...tour.highlights] : [""],
      included: tour.included.length > 0 ? [...tour.included] : [""],
      notIncluded: tour.notIncluded.length > 0 ? [...tour.notIncluded] : [""],
      galleryImageIds:
        tour.galleryImageIds.length > 0
          ? [...tour.galleryImageIds]
          : [tour.coverImageId],
      itinerary: tour.itinerary.map((d) => ({ ...d })),
    });
    setEditorOpen(true);
  };

  const toggleCategory = (cat: Exclude<TourCategory, "All">) => {
    const exists = form.categories.includes(cat);
    const next = exists
      ? form.categories.filter((c) => c !== cat)
      : [...form.categories, cat];
    if (next.length === 0) return;
    setForm({
      ...form,
      categories: next,
      primaryCategory: next.includes(form.primaryCategory)
        ? form.primaryCategory
        : next[0],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: CmsTour = {
        ...form,
        slug: slugify(form.slug || form.title),
        badge: form.badge?.label?.trim()
          ? { label: form.badge.label.trim(), tone: form.badge.tone }
          : undefined,
      };

      const url = editingOriginalSlug
        ? `/api/admin/tours/${encodeURIComponent(editingOriginalSlug)}`
        : "/api/admin/tours";
      const method = editingOriginalSlug ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { tour?: CmsTour; error?: string };
      if (!res.ok || !data.tour) {
        onNotify("error", data.error || "Failed to save tour.");
        return;
      }

      const next = editingOriginalSlug
        ? tours.map((t) =>
            t.slug === editingOriginalSlug ? data.tour! : t
          )
        : [...tours, data.tour];

      setTours(next);
      onToursChange(next);
      setEditorOpen(false);
      onNotify(
        "success",
        editingOriginalSlug
          ? `Updated "${data.tour.title}"!`
          : `Created new tour "${data.tour.title}"!`
      );
    } catch {
      onNotify("error", "Network error while saving tour.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tour: CmsTour) => {
    if (!window.confirm(`Permanently delete "${tour.title}"?`)) return;
    setDeletingSlug(tour.slug);
    try {
      const res = await fetch(
        `/api/admin/tours/${encodeURIComponent(tour.slug)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify("error", data.error || "Failed to delete tour.");
        return;
      }
      const next = tours.filter((t) => t.slug !== tour.slug);
      setTours(next);
      onToursChange(next);
      onNotify("success", `Deleted "${tour.title}".`);
    } catch {
      onNotify("error", "Network error while deleting tour.");
    } finally {
      setDeletingSlug(null);
    }
  };

  const updateListField = (
    key: "editorialOverview" | "highlights" | "included" | "notIncluded",
    index: number,
    value: string
  ) => {
    const next = [...form[key]];
    next[index] = value;
    setForm({ ...form, [key]: next });
  };

  const addListItem = (
    key: "editorialOverview" | "highlights" | "included" | "notIncluded"
  ) => {
    setForm({ ...form, [key]: [...form[key], ""] });
  };

  const removeListItem = (
    key: "editorialOverview" | "highlights" | "included" | "notIncluded",
    index: number
  ) => {
    setForm({
      ...form,
      [key]: form[key].filter((_, i) => i !== index),
    });
  };

  const updateDay = (index: number, patch: Partial<ItineraryDay>) => {
    const next = [...form.itinerary];
    next[index] = { ...next[index], ...patch };
    setForm({ ...form, itinerary: next });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Tours &amp; Expeditions ({tours.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Create, edit, or delete tours—changes publish instantly to the live
            site.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Tour
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {TOUR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? "bg-[#141416] text-white"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tours..."
            className="w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Tours Table / Cards */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              <tr>
                <th className="px-5 py-3.5">Tour</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Difficulty</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredTours.map((tour) => (
                <tr
                  key={tour.slug}
                  className="transition-colors hover:bg-zinc-50/70"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                        <Image
                          src={resolveImgSrc(tour.coverImageId, gallery)}
                          alt={tour.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate font-medium text-zinc-900">
                            {tour.title}
                          </p>
                          {tour.featured && (
                            <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                          )}
                        </div>
                        <p className="truncate text-xs text-zinc-400">
                          /tours/{tour.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-600">
                    {tour.primaryCategory}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-600">
                    {tour.durationLabel}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                      <Mountain className="h-3 w-3 text-[#B06C4E]" />
                      {tour.difficulty}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-zinc-900">
                    €{tour.startingPriceEur}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/tours/${tour.slug}`}
                        target="_blank"
                        title="View Live Page"
                        className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:border-zinc-400 hover:text-zinc-900"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(tour)}
                        title="Edit Tour"
                        className="rounded-lg border border-zinc-200 p-2 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingSlug === tour.slug}
                        onClick={() => handleDelete(tour)}
                        title="Delete Tour"
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                      >
                        {deletingSlug === tour.slug ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTours.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-zinc-500"
                  >
                    No tours match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL TOUR EDITOR MODAL */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-zinc-900">
                  {editingOriginalSlug
                    ? `Edit Tour: ${form.title || editingOriginalSlug}`
                    : "Create New Tour"}
                </h3>
                <p className="text-xs text-zinc-500">
                  Configure details, pricing, photos, highlights, and day-by-day
                  itinerary.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 space-y-6 overflow-y-auto p-6"
            >
              {/* Section 1: Core Info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Tour Title *
                  </span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm({
                        ...form,
                        title,
                        shortTitle: form.shortTitle || title,
                        slug: editingOriginalSlug ? form.slug : slugify(title),
                      });
                    }}
                    placeholder="3 Days Mount Toubkal Summit"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    URL Slug *
                  </span>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm({ ...form, slug: slugify(e.target.value) })
                    }
                    placeholder="3-days-mount-toubkal-summit"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 font-mono text-xs focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Short Title (for Footer / Cards)
                  </span>
                  <input
                    type="text"
                    value={form.shortTitle}
                    onChange={(e) =>
                      setForm({ ...form, shortTitle: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Tagline
                  </span>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) =>
                      setForm({ ...form, tagline: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Short Summary *
                </span>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              {/* Pricing, Duration, Specs */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Price (€ / guest)
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.startingPriceEur}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        startingPriceEur: Number(e.target.value),
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-semibold focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Duration Label
                  </span>
                  <input
                    type="text"
                    value={form.durationLabel}
                    onChange={(e) =>
                      setForm({ ...form, durationLabel: e.target.value })
                    }
                    placeholder="2 Days / 1 Night"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Days (number)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={form.durationDays}
                    onChange={(e) =>
                      setForm({ ...form, durationDays: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Duration Filter
                  </span>
                  <select
                    value={form.durationBucket}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        durationBucket: e.target.value as Exclude<
                          DurationBucket,
                          "All"
                        >,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  >
                    {VALID_BUCKETS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Difficulty
                  </span>
                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        difficulty: e.target.value as TourDifficulty,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  >
                    {VALID_DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Max Elevation
                  </span>
                  <input
                    type="text"
                    value={form.elevation}
                    onChange={(e) =>
                      setForm({ ...form, elevation: e.target.value })
                    }
                    placeholder="4,167m"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Departure
                  </span>
                  <input
                    type="text"
                    value={form.departure}
                    onChange={(e) =>
                      setForm({ ...form, departure: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Best Season
                  </span>
                  <input
                    type="text"
                    value={form.bestSeason}
                    onChange={(e) =>
                      setForm({ ...form, bestSeason: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              {/* Categories, Badge, Featured */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Categories
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {VALID_CATEGORIES.map((cat) => {
                      const selected = form.categories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                            selected
                              ? "bg-[#141416] text-white"
                              : "border border-zinc-200 bg-white text-zinc-600"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                      Badge Label (Optional)
                    </span>
                    <input
                      type="text"
                      value={form.badge?.label ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          badge: {
                            label: e.target.value,
                            tone: form.badge?.tone ?? "olive",
                          },
                        })
                      }
                      placeholder="Most Popular"
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                      Badge Color
                    </span>
                    <select
                      value={form.badge?.tone ?? "olive"}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          badge: {
                            label: form.badge?.label ?? "",
                            tone: e.target.value as "terracotta" | "olive",
                          },
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                    >
                      <option value="olive">Olive</option>
                      <option value="terracotta">Terracotta</option>
                    </select>
                  </label>

                  <label className="col-span-2 inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.featured)}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#141416]"
                    />
                    Mark as Featured Tour
                  </label>
                </div>
              </div>

              {/* Cover & Gallery Photos */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-4">
                <ImageUploadField
                  label="Cover Photo"
                  value={form.coverImageId}
                  gallery={gallery}
                  returnGalleryId
                  onChange={(val) =>
                    setForm({
                      ...form,
                      coverImageId: val,
                      galleryImageIds: form.galleryImageIds.includes(val)
                        ? form.galleryImageIds
                        : [val, ...form.galleryImageIds],
                    })
                  }
                />

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Tour Gallery Images ({form.galleryImageIds.length})
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.galleryImageIds.map((id, idx) => (
                      <div
                        key={`${id}-${idx}`}
                        className="group relative h-16 w-16 overflow-hidden rounded-xl border border-zinc-200 bg-white"
                      >
                        <Image
                          src={resolveImgSrc(id, gallery)}
                          alt={`Tour photo ${idx + 1}`}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              galleryImageIds: form.galleryImageIds.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <ImageUploadField
                      label="Add another photo to tour gallery"
                      value={newGalleryIdInput}
                      gallery={gallery}
                      returnGalleryId
                      onChange={(val) => {
                        if (!val) return;
                        setForm({
                          ...form,
                          galleryImageIds: [...form.galleryImageIds, val],
                        });
                        setNewGalleryIdInput("");
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Editorial Overview, Highlights, Included, Not Included */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(
                  [
                    ["editorialOverview", "Editorial Overview Paragraphs"],
                    ["highlights", "Tour Highlights"],
                    ["included", "What's Included"],
                    ["notIncluded", "Not Included"],
                  ] as const
                ).map(([fieldKey, title]) => (
                  <div
                    key={fieldKey}
                    className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                        {title}
                      </span>
                      <button
                        type="button"
                        onClick={() => addListItem(fieldKey)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#B06C4E] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>
                    </div>
                    {form[fieldKey].map((line, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          value={line}
                          onChange={(e) =>
                            updateListField(fieldKey, idx, e.target.value)
                          }
                          className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs focus:border-zinc-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem(fieldKey, idx)}
                          className="rounded-lg border border-zinc-200 bg-white px-2 text-zinc-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Day-by-Day Itinerary */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Day-by-Day Itinerary ({form.itinerary.length} days)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        itinerary: [
                          ...form.itinerary,
                          {
                            day: form.itinerary.length + 1,
                            title: `Day ${form.itinerary.length + 1}`,
                            elevation: "",
                            walkingTime: "",
                            description: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Day
                  </button>
                </div>

                {form.itinerary.map((day, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-zinc-200 bg-white p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[70px_1fr_130px_130px_auto]">
                      <input
                        type="number"
                        min={1}
                        value={day.day}
                        onChange={(e) =>
                          updateDay(idx, { day: Number(e.target.value) })
                        }
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={day.title}
                        placeholder="Day title"
                        onChange={(e) =>
                          updateDay(idx, { title: e.target.value })
                        }
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={day.elevation ?? ""}
                        placeholder="Elevation (e.g. 3,207m)"
                        onChange={(e) =>
                          updateDay(idx, { elevation: e.target.value })
                        }
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={day.walkingTime ?? ""}
                        placeholder="Walk time (5–6 hrs)"
                        onChange={(e) =>
                          updateDay(idx, { walkingTime: e.target.value })
                        }
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            itinerary: form.itinerary.filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={day.description}
                      placeholder="Detailed itinerary description..."
                      onChange={(e) =>
                        updateDay(idx, { description: e.target.value })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs focus:border-zinc-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Sticky Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingOriginalSlug
                      ? "Save Tour Changes"
                      : "Create Tour"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
