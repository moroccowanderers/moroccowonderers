"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  MEDIA_CATEGORIES,
  type MediaAsset,
  type MediaCategory,
} from "@/data/media";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface GalleryManagerProps {
  initialGallery: MediaAsset[];
  onGalleryChange: (gallery: MediaAsset[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const VALID_CATEGORIES = MEDIA_CATEGORIES.filter(
  (c): c is Exclude<MediaCategory, "All"> => c !== "All"
);

const ASPECT_OPTIONS: MediaAsset["aspectClass"][] = [
  "aspect-[4/5]",
  "aspect-[3/4]",
  "aspect-[9/13]",
  "aspect-[4/4]",
];

interface PhotoFormState {
  src: string;
  caption: string;
  alt: string;
  location: string;
  category: Exclude<MediaCategory, "All">;
  focalPoint: string;
  aspectClass: MediaAsset["aspectClass"];
}

const EMPTY_PHOTO: PhotoFormState = {
  src: "",
  caption: "",
  alt: "",
  location: "High Atlas, Morocco",
  category: "Berber Valleys",
  focalPoint: "50% 50%",
  aspectClass: "aspect-[4/5]",
};

export function GalleryManager({
  initialGallery,
  onGalleryChange,
  onNotify,
}: GalleryManagerProps) {
  const [gallery, setGallery] = useState<MediaAsset[]>(initialGallery);
  const [category, setCategory] = useState<MediaCategory>("All");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PhotoFormState>(EMPTY_PHOTO);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return gallery.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [gallery, category, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PHOTO);
    setModalOpen(true);
  };

  const openEdit = (item: MediaAsset) => {
    setEditingId(item.id);
    setForm({
      src: item.src,
      caption: item.caption,
      alt: item.alt,
      location: item.location,
      category: item.category,
      focalPoint: item.focalPoint,
      aspectClass: item.aspectClass,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.src.trim()) {
      onNotify("error", "Please upload an image or provide an image URL.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(
          `/api/admin/gallery/${encodeURIComponent(editingId)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          }
        );
        const data = (await res.json()) as {
          item?: MediaAsset;
          error?: string;
        };
        if (!res.ok || !data.item) {
          onNotify("error", data.error || "Failed to update photo.");
          return;
        }
        const next = gallery.map((g) => (g.id === editingId ? data.item! : g));
        setGallery(next);
        onGalleryChange(next);
        onNotify("success", "Gallery photograph updated.");
      } else {
        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = (await res.json()) as {
          item?: MediaAsset;
          error?: string;
        };
        if (!res.ok || !data.item) {
          onNotify("error", data.error || "Failed to add photo.");
          return;
        }
        const next = [data.item, ...gallery];
        setGallery(next);
        onGalleryChange(next);
        onNotify("success", "New photograph added to gallery!");
      }
      setModalOpen(false);
    } catch {
      onNotify("error", "Network error while saving photo.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MediaAsset) => {
    if (!window.confirm(`Delete photograph #${item.id} ("${item.location}")?`)) {
      return;
    }
    setDeletingId(item.id);
    try {
      const res = await fetch(
        `/api/admin/gallery/${encodeURIComponent(item.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify("error", data.error || "Failed to delete photograph.");
        return;
      }
      const next = gallery.filter((g) => g.id !== item.id);
      setGallery(next);
      onGalleryChange(next);
      onNotify("success", "Photograph removed from gallery.");
    } catch {
      onNotify("error", "Network error while deleting photograph.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Gallery Library ({gallery.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Upload new photographs or delete/edit existing lookbook &amp; tour
            images.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Photo
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {MEDIA_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#141416] text-white"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery..."
            className="w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition-all hover:border-zinc-300"
          >
            <div className="relative aspect-[4/3] w-full bg-zinc-100">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
                className="object-cover"
                style={{ objectPosition: item.focalPoint }}
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                #{item.id}
              </span>
              <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit photo ${item.id}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-zinc-800 shadow-sm hover:bg-white cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item)}
                  aria-label={`Delete photo ${item.id}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-60 cursor-pointer"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div className="p-3.5">
              <p className="line-clamp-2 text-xs font-medium text-zinc-900">
                {item.caption}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-[#B06C4E]" />
                  {item.location}
                </span>
                <span className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                  {item.category}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Photo Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <h3 className="text-base font-semibold text-zinc-900">
                {editingId ? `Edit Photograph #${editingId}` : "Add New Photograph"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-6">
              <ImageUploadField
                label="Photograph File or URL *"
                value={form.src}
                onChange={(val) => setForm({ ...form, src: val })}
                helperText="Upload directly (JPG/PNG/WebP/AVIF) or paste an HTTPS URL"
              />

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Caption *
                </span>
                <input
                  type="text"
                  required
                  value={form.caption}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      caption: e.target.value,
                      alt: form.alt || e.target.value,
                    })
                  }
                  placeholder="Sunrise ridge climb toward Mount Toubkal"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Alt Text (SEO &amp; Accessibility)
                </span>
                <input
                  type="text"
                  value={form.alt}
                  onChange={(e) => setForm({ ...form, alt: e.target.value })}
                  placeholder="Descriptive alt text for search engines"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Location
                  </span>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Category
                  </span>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as Exclude<
                          MediaCategory,
                          "All"
                        >,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  >
                    {VALID_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Card Aspect Ratio
                  </span>
                  <select
                    value={form.aspectClass}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        aspectClass: e.target.value as MediaAsset["aspectClass"],
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  >
                    {ASPECT_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a.replace("aspect-[", "").replace("]", "")}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Focal Point (CSS)
                  </span>
                  <input
                    type="text"
                    value={form.focalPoint}
                    onChange={(e) =>
                      setForm({ ...form, focalPoint: e.target.value })
                    }
                    placeholder="50% 50%"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? "Update Photo" : "Add to Gallery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
