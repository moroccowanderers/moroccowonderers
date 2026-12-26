import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { deleteTourCms, getToursFresh, updateTourCms } from "@/lib/cms";
import type { CmsTour } from "@/lib/cms-types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const tours = await getToursFresh();
  const tour = tours.find((t) => t.slug === slug);
  if (!tour) {
    return NextResponse.json({ error: "Tour not found." }, { status: 404 });
  }
  return NextResponse.json({ tour });
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug: originalSlug } = await context.params;
    const payload = (await request.json()) as Partial<CmsTour>;

    if (!payload.title?.trim()) {
      return NextResponse.json(
        { error: "Tour title is required." },
        { status: 400 }
      );
    }

    const nextSlug = slugify(payload.slug?.trim() || originalSlug);
    if (!nextSlug) {
      return NextResponse.json(
        { error: "A valid URL slug is required." },
        { status: 400 }
      );
    }

    const tour: CmsTour = {
      slug: nextSlug,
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
          : [],
      included: (payload.included ?? []).filter(Boolean),
      notIncluded: (payload.notIncluded ?? []).filter(Boolean),
      bestSeason: payload.bestSeason?.trim() || "Year-round",
      order: payload.order,
    };

    const updated = await updateTourCms(originalSlug, tour);
    return NextResponse.json({ tour: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update tour.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    await deleteTourCms(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete tour.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
