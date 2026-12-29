"use client";

import React, { useState } from "react";
import { Globe, Loader2, Mail, MapPin, Save, Tag } from "lucide-react";
import type { MediaAsset } from "@/data/media";
import { normalizeMapEmbedUrl, type SiteSettings } from "@/lib/cms-types";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface SettingsAndMapManagerProps {
  initialSettings: SiteSettings;
  gallery: MediaAsset[];
  onSaved: (settings: SiteSettings) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

export function SettingsAndMapManager({
  initialSettings,
  gallery,
  onSaved,
  onNotify,
}: SettingsAndMapManagerProps) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [mapInputRaw, setMapInputRaw] = useState(initialSettings.map.embedUrl);
  const [saving, setSaving] = useState(false);

  const previewEmbedUrl = normalizeMapEmbedUrl(mapInputRaw);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: SiteSettings = {
        ...form,
        map: {
          ...form.map,
          embedUrl: normalizeMapEmbedUrl(mapInputRaw),
        },
      };

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        settings?: SiteSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        onNotify("error", data.error || "Failed to save settings.");
        return;
      }

      setForm(data.settings);
      setMapInputRaw(data.settings.map.embedUrl);
      onSaved(data.settings);
      onNotify("success", "Site information & map updated on live website!");
    } catch {
      onNotify("error", "Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Site Info, Contact &amp; Map
          </h2>
          <p className="text-xs text-zinc-500">
            Updates header, footer, contact page, WhatsApp links, SEO metadata,
            and interactive map across the entire website.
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
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Contact & Brand Information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3">
            <Mail className="h-4 w-4 text-[#B06C4E]" />
            <h3 className="text-sm font-semibold text-zinc-900">
              Contact Details &amp; Channels
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Contact Email
              </span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Phone (Display)
              </span>
              <input
                type="text"
                value={form.phoneDisplay}
                onChange={(e) => {
                  const val = e.target.value;
                  const cleaned = val.replace(/[^\d+]/g, "");
                  setForm({
                    ...form,
                    phoneDisplay: val,
                    phoneHref: cleaned || form.phoneHref,
                  });
                }}
                placeholder="+212 706-718073"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Phone Link (tel:)
              </span>
              <input
                type="text"
                value={form.phoneHref}
                onChange={(e) =>
                  setForm({ ...form, phoneHref: e.target.value })
                }
                placeholder="+212706718073"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                WhatsApp Number (digits only)
              </span>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    whatsappNumber: e.target.value.replace(/[^\d]/g, ""),
                  })
                }
                placeholder="212706718073"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Instagram URL or Handle
            </span>
            <input
              type="text"
              value={form.social.instagram}
              onChange={(e) =>
                setForm({
                  ...form,
                  social: { ...form.social, instagram: e.target.value },
                })
              }
              placeholder="https://www.instagram.com/ismail_i.h01"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Response Hours
            </span>
            <input
              type="text"
              value={form.responseHours}
              onChange={(e) =>
                setForm({ ...form, responseHours: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Base Location Label
            </span>
            <input
              type="text"
              value={form.baseLocation}
              onChange={(e) =>
                setForm({ ...form, baseLocation: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Departure Hubs Description
            </span>
            <textarea
              rows={2}
              value={form.departureHubsText}
              onChange={(e) =>
                setForm({ ...form, departureHubsText: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Brand Identity & Address */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3">
            <Globe className="h-4 w-4 text-[#B06C4E]" />
            <h3 className="text-sm font-semibold text-zinc-900">
              Brand Identity &amp; Address
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Brand Name
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Domain
              </span>
              <input
                type="text"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Tagline
            </span>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Site Description (Footer &amp; SEO)
            </span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block col-span-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Street Address
              </span>
              <input
                type="text"
                value={form.address.street}
                onChange={(e) =>
                  setForm({
                    ...form,
                    address: { ...form.address, street: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                City
              </span>
              <input
                type="text"
                value={form.address.city}
                onChange={(e) =>
                  setForm({
                    ...form,
                    address: { ...form.address, city: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Postal Code
              </span>
              <input
                type="text"
                value={form.address.postalCode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    address: { ...form.address, postalCode: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <ImageUploadField
              label="Brand Logo"
              value={form.logo}
              onChange={(val) => setForm({ ...form, logo: val })}
              gallery={gallery}
            />
            <ImageUploadField
              label="Social Share (OG) Image"
              value={form.ogImage}
              onChange={(val) => setForm({ ...form, ogImage: val })}
              gallery={gallery}
            />
          </div>
        </div>
      </div>

      {/* Public Pricing Display */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Tag className="h-4 w-4 text-[#B06C4E]" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">
                Public Pricing Display
              </h3>
              <p className="text-xs text-zinc-500">
                When turned off, tour prices and estimates are hidden across
                cards, tour pages, inquiry forms, and SEO metadata (visitors
                request a custom quote instead).
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showPrices}
              onChange={(e) =>
                setForm({
                  ...form,
                  showPrices: e.target.checked,
                })
              }
              className="h-4 w-4 rounded accent-[#141416]"
            />
            Show Prices on Website
          </label>
        </div>
      </div>

      {/* Interactive Map Manager */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[#B06C4E]" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">
                Interactive Location Map
              </h3>
              <p className="text-xs text-zinc-500">
                Paste a Google Maps embed code (&lt;iframe&gt;), a Google Maps
                URL, or simply type an address / coordinates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.map.enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    map: { ...form.map, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-[#141416]"
              />
              Enable Map
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.map.showOnHomepage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    map: { ...form.map, showOnHomepage: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-[#141416]"
              />
              Show on Homepage too
            </label>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Map Heading
                </span>
                <input
                  type="text"
                  value={form.map.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      map: { ...form.map, title: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Location Eyebrow
                </span>
                <input
                  type="text"
                  value={form.map.locationName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      map: { ...form.map, locationName: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Subtitle
              </span>
              <textarea
                rows={2}
                value={form.map.subtitle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    map: { ...form.map, subtitle: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Map Location / Google Maps Embed URL / &lt;iframe&gt;
              </span>
              <textarea
                rows={3}
                value={mapInputRaw}
                onChange={(e) => setMapInputRaw(e.target.value)}
                placeholder="Paste Google Maps <iframe>, Google Maps URL, or type e.g. Imlil, High Atlas, Morocco"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 font-mono text-xs focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Address Caption
                </span>
                <input
                  type="text"
                  value={form.map.addressLabel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      map: { ...form.map, addressLabel: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  Coordinates / Elevation Text
                </span>
                <input
                  type="text"
                  value={form.map.coordinatesText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      map: { ...form.map, coordinatesText: e.target.value },
                    })
                  }
                  placeholder="31.1364° N, 7.9192° W · 1,740m"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Directions Link (Open in Google Maps button)
              </span>
              <input
                type="url"
                value={form.map.directionsUrl}
                onChange={(e) =>
                  setForm({
                    ...form,
                    map: { ...form.map, directionsUrl: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          {/* Live Map Preview */}
          <div className="lg:col-span-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Live Map Preview
            </p>
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 h-[360px]">
              {previewEmbedUrl ? (
                <iframe
                  src={previewEmbedUrl}
                  title="Map Preview"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                  Enter a map location or embed URL to preview
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
