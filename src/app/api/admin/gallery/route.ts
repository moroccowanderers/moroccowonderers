import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createGalleryItemCms, getGalleryFresh } from "@/lib/cms";
import type { MediaAsset } from "@/data/media";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const gallery = await getGalleryFresh();
    return NextResponse.json({ gallery });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load gallery.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<MediaAsset>;
    if (!body.src?.trim()) {
      return NextResponse.json(
        { error: "Image URL or uploaded file is required." },
        { status: 400 }
      );
    }

    const created = await createGalleryItemCms({
      src: body.src.trim(),
      width: Number(body.width) || 960,
      height: Number(body.height) || 1280,
      alt: body.alt?.trim() || body.caption?.trim() || "High Atlas photograph",
      caption: body.caption?.trim() || "High Atlas expedition photograph",
      location: body.location?.trim() || "High Atlas, Morocco",
      category: body.category || "Berber Valleys",
      focalPoint: body.focalPoint?.trim() || "50% 50%",
      aspectClass: body.aspectClass || "aspect-[4/5]",
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to add gallery photo.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
