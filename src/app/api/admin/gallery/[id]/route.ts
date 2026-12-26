import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { getAdminSession } from "@/lib/admin-auth";
import { deleteGalleryItemCms, updateGalleryItemCms } from "@/lib/cms";
import type { MediaAsset } from "@/data/media";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const patch = (await request.json()) as Partial<MediaAsset>;
    const updated = await updateGalleryItemCms(id, patch);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to update gallery photo.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const removed = await deleteGalleryItemCms(id);

    // Clean up from Vercel Blob if the image was uploaded there
    const hasVercelBlob = Boolean(
      process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
        process.env.BLOB_STORE_ID?.trim()
    );
    if (hasVercelBlob) {
      const blobTarget = removed.src.startsWith("/api/media/")
        ? removed.src.replace(/^\/api\/media\//, "")
        : removed.src.includes("blob.vercel-storage.com")
          ? removed.src
          : null;

      if (blobTarget) {
        try {
          await del(blobTarget);
        } catch (blobErr) {
          console.warn("[Blob Delete Warning]", blobErr);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to delete gallery photo.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
