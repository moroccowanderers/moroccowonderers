import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAdminSession } from "@/lib/admin-auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase() || ".jpg";
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${Date.now()}-${base || "photo"}${ext}`;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, AVIF, and GIF images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 10MB." },
        { status: 400 }
      );
    }

    const filename = sanitizeFilename(file.name);

    // Production & Blob-enabled environments: upload to Vercel Blob
    // Supports both Vercel OIDC (BLOB_STORE_ID + VERCEL_OIDC_TOKEN) and static BLOB_READ_WRITE_TOKEN
    const hasVercelBlob = Boolean(
      process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
        process.env.BLOB_STORE_ID?.trim()
    );

    if (hasVercelBlob) {
      const blob = await put(`morocco-wanderers/${filename}`, file, {
        access: "public",
      });
      return NextResponse.json({ url: blob.url, storage: "vercel-blob" });
    }

    // Local development fallback: save into public/images/uploads
    if (process.env.NODE_ENV !== "production") {
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      await mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, filename), buffer);
      return NextResponse.json({
        url: `/images/uploads/${filename}`,
        storage: "local-dev",
      });
    }

    return NextResponse.json(
      {
        error:
          "Vercel Blob is not configured yet (missing BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN). Connect a Blob Store in Vercel Storage, or paste an external HTTPS image URL.",
      },
      { status: 503 }
    );
  } catch (err) {
    console.error("[Upload Error]", err);
    const msg = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
