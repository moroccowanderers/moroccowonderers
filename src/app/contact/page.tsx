import React from "react";
import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";
import { BreadcrumbJsonLd, ContactPageJsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings, getTours } from "@/lib/cms";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = settings.url.replace(/\/$/, "");
  const title = "Contact & Custom High Atlas Trips";
  const description = `Inquire about private Mount Toubkal ascents, custom High Atlas itineraries, or Imlil day trips departing from Marrakech with ${settings.name}.`;

  return {
    title,
    description,
    alternates: {
      canonical: "/contact",
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/contact`,
      title: `${title} | ${settings.name}`,
      description,
      images: [
        {
          url: settings.ogImage,
          width: 960,
          height: 1280,
          alt: `${settings.name} High Atlas concierge in Marrakech and Imlil`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${settings.name}`,
      description,
      images: [settings.ogImage],
    },
  };
}

export default async function ContactPage() {
  const [tours, settings] = await Promise.all([getTours(), getSiteSettings()]);
  return (
    <>
      <BreadcrumbJsonLd
        settings={settings}
        items={[{ name: "Home", href: "/" }, { name: "Contact" }]}
      />
      <ContactPageJsonLd settings={settings} />
      <ContactClient tours={tours} settings={settings} />
    </>
  );
}
