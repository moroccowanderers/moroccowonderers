import React from "react";
import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";
import { getSiteSettings, getTours } from "@/lib/cms";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact & Custom High Atlas Trips",
  description:
    "Inquire about private Mount Toubkal ascents, custom High Atlas itineraries, or day trips departing from Marrakech with Morocco Wanderers.",
  alternates: {
    canonical: "/contact/",
  },
};

export default async function ContactPage() {
  const [tours, settings] = await Promise.all([getTours(), getSiteSettings()]);
  return <ContactClient tours={tours} settings={settings} />;
}
