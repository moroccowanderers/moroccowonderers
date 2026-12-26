import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createTourCms, getToursFresh } from "@/lib/cms";
import type { CmsTour } from "@/lib/cms-types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const tours = await getToursFresh();
    return NextResponse.json({ tours });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load tours.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as Partial<CmsTour>;
    if (!payload.title?.trim()) {
      return NextResponse.json(
        { error: "Tour title is required." },
        { status: 400 }
      );
    }

    const slug = slugify(payload.slug?.trim() || payload.title);
    if (!slug) {
      return NextResponse.json(
        { error: "A valid URL slug is required." },
        { status: 400 }
      );
    }

    const tour: CmsTour = {
      slug,
      title: payload.title.trim(),
      shortTitle: payload.shortTitle?.trim() || payload.title.trim(),
      tagline: payload.tagline?.trim() || "",
      summary: payload.summary?.trim() || "",
      editorialOverview: (payload.editorialOverview ?? []).filter(Boolean),
      durationLabel: payload.durationLabel?.trim() || "1 Day",
      durationDays: Number(payload.durationDays) || 1,
      durationBucket: payload.durationBucket || "1 Day",
      elevation: payload.elevation?.trim() || "1,740m",
      difficulty: payload.difficulty || "Moderate",
      groupType: payload.groupType?.trim() || "Private",
      departure: payload.departure?.trim() || "Marrakech or Imlil",
      startingPriceEur: Number(payload.startingPriceEur) || 0,
      categories:
        payload.categories && payload.categories.length > 0
          ? payload.categories
          : [payload.primaryCategory || "Multi-Day Treks"],
      primaryCategory: payload.primaryCategory || "Multi-Day Treks",
      badge: payload.badge?.label?.trim()
        ? {
            label: payload.badge.label.trim(),
            tone: payload.badge.tone || "olive",
          }
        : undefined,
      featured: Boolean(payload.featured),
      coverImageId: payload.coverImageId?.trim() || "01",
      galleryImageIds:
        payload.galleryImageIds && payload.galleryImageIds.length > 0
          ? payload.galleryImageIds
          : [payload.coverImageId?.trim() || "01"],
      highlights: (payload.highlights ?? []).filter(Boolean),
      itinerary:
        payload.itinerary && payload.itinerary.length > 0
          ? payload.itinerary.map((day, idx) => ({
              day: Number(day.day) || idx + 1,
              title: day.title?.trim() || `Day ${idx + 1}`,
              elevation: day.elevation?.trim() || undefined,
              walkingTime: day.walkingTime?.trim() || undefined,
              description: day.description?.trim() || "",
            }))
          : [
              {
                day: 1,
                title: "High Atlas Experience",
                description: payload.summary?.trim() || "",
              },
            ],
      included: (payload.included ?? []).filter(Boolean),
      notIncluded: (payload.notIncluded ?? []).filter(Boolean),
      bestSeason: payload.bestSeason?.trim() || "Year-round",
      order: payload.order,
    };

    const created = await createTourCms(tour);
    return NextResponse.json({ tour: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create tour.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
