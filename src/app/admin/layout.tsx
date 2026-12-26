import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Admin Studio | Morocco Wanderers",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#141416] antialiased">
      {children}
    </div>
  );
}
