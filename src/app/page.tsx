import React from "react";
import { HomeClient } from "@/components/home/HomeClient";
import {
  getGallery,
  getHomepageContent,
  getSiteSettings,
  getTours,
} from "@/lib/cms";

export const revalidate = 3600;

export default async function HomePage() {
  const [tours, gallery, settings, homepage] = await Promise.all([
    getTours(),
    getGallery(),
    getSiteSettings(),
    getHomepageContent(),
  ]);

  return (
    <HomeClient
      tours={tours}
      gallery={gallery}
      settings={settings}
      homepage={homepage}
    />
  );
}
