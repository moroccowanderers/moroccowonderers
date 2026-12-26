import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import {
  ensureSeeded,
  getGalleryFresh,
  getHomepageContentFresh,
  getSiteSettingsFresh,
  getToursFresh,
} from "@/lib/cms";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  await ensureSeeded();

  const [tours, gallery, settings, homepage] = await Promise.all([
    getToursFresh(),
    getGalleryFresh(),
    getSiteSettingsFresh(),
    getHomepageContentFresh(),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialTours={tours}
      initialGallery={gallery}
      initialSettings={settings}
      initialHomepage={homepage}
    />
  );
}
