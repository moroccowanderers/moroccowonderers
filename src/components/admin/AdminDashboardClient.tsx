"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MapPin,
  Menu,
  Mountain,
  Shield,
  Sliders,
  X,
  AlertCircle,
} from "lucide-react";
import type { MediaAsset } from "@/data/media";
import type {
  CmsTour,
  HomepageContent,
  SiteSettings,
} from "@/lib/cms-types";
import { ToursManager } from "@/components/admin/ToursManager";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { HomepageManager } from "@/components/admin/HomepageManager";
import { SettingsAndMapManager } from "@/components/admin/SettingsAndMapManager";
import { SecurityManager } from "@/components/admin/SecurityManager";

type TabId = "overview" | "tours" | "homepage" | "gallery" | "settings" | "security";

interface AdminDashboardClientProps {
  adminEmail: string;
  initialTours: CmsTour[];
  initialGallery: MediaAsset[];
  initialSettings: SiteSettings;
  initialHomepage: HomepageContent;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tours", label: "Tours & Expeditions", icon: Compass },
  { id: "homepage", label: "Homepage Sections", icon: LayoutTemplate },
  { id: "gallery", label: "Gallery & Media", icon: Images },
  { id: "settings", label: "Site Info & Map", icon: Sliders },
  { id: "security", label: "Admin Security", icon: Shield },
];

export function AdminDashboardClient({
  adminEmail: initialAdminEmail,
  initialTours,
  initialGallery,
  initialSettings,
  initialHomepage,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [tours, setTours] = useState<CmsTour[]>(initialTours);
  const [gallery, setGallery] = useState<MediaAsset[]>(initialGallery);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [homepage, setHomepage] = useState<HomepageContent>(initialHomepage);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const notify = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const featuredCount = tours.filter((t) => t.featured).length;
  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? "Overview";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111215] text-zinc-200">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B06C4E]/20 text-[#E5B89B]">
            <Mountain className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {settings.name}
            </p>
            <p className="text-[11px] text-zinc-400">Admin Studio</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#111215] shadow-xs"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Sign Out */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="rounded-xl bg-white/5 px-3 py-2.5">
          <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
            Signed in as
          </p>
          <p className="mt-0.5 truncate text-xs font-medium text-zinc-200">
            {adminEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F5F2]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200/80 bg-white/85 px-4 sm:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-zinc-900">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-900 transition-colors"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Workspace Canvas */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-8">
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-[#111215] p-7 sm:p-9 text-white">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#B06C4E]/25 blur-3xl" />
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E5B89B]">
                  Live MongoDB CMS
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-white">
                  Welcome back to {settings.name}.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-zinc-400">
                  Every edit you make here saves directly to MongoDB Atlas and
                  updates your live website immediately.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("tours")}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#111215] hover:bg-zinc-100 cursor-pointer"
                  >
                    Manage Tours
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("homepage")}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    Edit Homepage
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    Contact Info &amp; Map
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("tours")}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:border-zinc-400 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-zinc-500">
                    <span className="text-xs font-medium">Total Tours</span>
                    <Compass className="h-4 w-4 text-[#B06C4E]" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold text-zinc-900">
                    {tours.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {featuredCount} marked as featured
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("gallery")}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:border-zinc-400 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-zinc-500">
                    <span className="text-xs font-medium">Gallery Photos</span>
                    <Images className="h-4 w-4 text-[#B06C4E]" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold text-zinc-900">
                    {gallery.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Used across lookbook &amp; tours
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("homepage")}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:border-zinc-400 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-zinc-500">
                    <span className="text-xs font-medium">Hero Slides</span>
                    <LayoutTemplate className="h-4 w-4 text-[#B06C4E]" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold text-zinc-900">
                    {homepage.hero.slides.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    All 6 homepage sections editable
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:border-zinc-400 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-zinc-500">
                    <span className="text-xs font-medium">Interactive Map</span>
                    <MapPin className="h-4 w-4 text-[#B06C4E]" />
                  </div>
                  <p className="mt-3 text-xl font-semibold text-zinc-900">
                    {settings.map.enabled ? "Active" : "Hidden"}
                  </p>
                  <p className="mt-1 truncate text-xs text-zinc-500">
                    {settings.email}
                  </p>
                </button>
              </div>

              {/* Quick Summary Card */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Active Contact Info
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="text-xs font-medium text-[#B06C4E] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                      <dt className="text-zinc-500">Email</dt>
                      <dd className="font-medium text-zinc-900">
                        {settings.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                      <dt className="text-zinc-500">Phone</dt>
                      <dd className="font-medium text-zinc-900">
                        {settings.phoneDisplay}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                      <dt className="text-zinc-500">WhatsApp</dt>
                      <dd className="font-medium text-zinc-900">
                        +{settings.whatsappNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-zinc-500">Base Location</dt>
                      <dd className="font-medium text-zinc-900">
                        {settings.baseLocation}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Recent Expeditions
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("tours")}
                      className="text-xs font-medium text-[#B06C4E] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <ul className="mt-4 divide-y divide-zinc-100 text-xs">
                    {tours.slice(0, 5).map((t) => (
                      <li
                        key={t.slug}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="truncate font-medium text-zinc-900">
                          {t.title}
                        </span>
                        <span className="shrink-0 font-semibold text-zinc-600">
                          €{t.startingPriceEur}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === "tours" && (
            <ToursManager
              initialTours={tours}
              gallery={gallery}
              onToursChange={setTours}
              onNotify={notify}
            />
          )}

          {activeTab === "homepage" && (
            <HomepageManager
              initialHomepage={homepage}
              tours={tours}
              gallery={gallery}
              onSaved={setHomepage}
              onNotify={notify}
            />
          )}

          {activeTab === "gallery" && (
            <GalleryManager
              initialGallery={gallery}
              onGalleryChange={setGallery}
              onNotify={notify}
            />
          )}

          {activeTab === "settings" && (
            <SettingsAndMapManager
              initialSettings={settings}
              gallery={gallery}
              onSaved={setSettings}
              onNotify={notify}
            />
          )}

          {activeTab === "security" && (
            <SecurityManager
              currentEmail={adminEmail}
              onEmailUpdated={setAdminEmail}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-xl backdrop-blur-md ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-950 text-emerald-50"
              : "border-red-200 bg-red-950 text-red-50"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-400" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
