"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, Loader2, Search, Upload, X } from "lucide-react";
import type { MediaAsset } from "@/data/media";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  gallery?: MediaAsset[];
  /** When true, picking from gallery returns photo.id instead of photo.src */
  returnGalleryId?: boolean;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  gallery = [],
  returnGalleryId = false,
  helperText,
}: ImageUploadFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");

  const resolvedPreviewSrc = (() => {
    if (!value) return "";
    if (value.startsWith("/") || value.startsWith("http")) return value;
    const match = gallery.find((g) => g.id === value);
    return match?.src ?? "";
  })();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setUploadError("Upload failed. Check your connection.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const filteredGallery = gallery.filter((g) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      g.id.toLowerCase().includes(q) ||
      g.caption.toLowerCase().includes(q) ||
      g.location.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          {gallery.length > 0 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 transition-colors cursor-pointer"
            >
              <ImageIcon className="h-3 w-3" />
              Gallery
            </button>
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#141416] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Upload className="h-3 w-3" />
            )}
            {uploading ? "Uploading..." : "Upload"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
          {resolvedPreviewSrc ? (
            <Image
              src={resolvedPreviewSrc}
              alt={label}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-400">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              returnGalleryId
                ? "Gallery ID (e.g. 01) or image URL"
                : "/images/... or https://..."
            }
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#141416] focus:outline-none"
          />
          {helperText && (
            <p className="text-[11px] text-zinc-400">{helperText}</p>
          )}
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-red-600">{uploadError}</p>
      )}

      {/* Gallery Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <h4 className="font-semibold text-zinc-900">
                  Select from Gallery ({gallery.length})
                </h4>
                <p className="text-xs text-zinc-500">
                  Click any photograph to use it for {label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-zinc-100 px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by location, caption, category, or ID..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
              {filteredGallery.map((item) => {
                const selectedVal = returnGalleryId ? item.id : item.src;
                const isSelected = value === selectedVal;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(selectedVal);
                      setPickerOpen(false);
                    }}
                    className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#B06C4E] ring-2 ring-[#B06C4E]/30"
                        : "border-zinc-200 hover:border-zinc-400"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full bg-zinc-100">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-2">
                      <p className="truncate text-[11px] font-medium text-zinc-900">
                        #{item.id} · {item.location}
                      </p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
