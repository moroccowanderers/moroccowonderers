"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import type { CmsTour, SiteSettings } from "@/lib/cms-types";

interface SiteShellProps {
  settings: SiteSettings;
  tours: CmsTour[];
  children: React.ReactNode;
}

export function SiteShell({ settings, tours, children }: SiteShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar settings={settings} />
      <main>{children}</main>
      <Footer settings={settings} tours={tours} />
    </>
  );
}
