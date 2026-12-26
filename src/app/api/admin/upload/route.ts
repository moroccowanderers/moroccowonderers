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
    const buffer = Buffer.from(await file.arrayBuffer());

    // Production & Blob-enabled environments: upload to Vercel Blob
    // Supports both Vercel OIDC (BLOB_STORE_ID + VERCEL_OIDC_TOKEN) and static BLOB_READ_WRITE_TOKEN
    // Works with both Public and Private Blob stores
    const hasVercelBlob = Boolean(
      process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
        process.env.BLOB_STORE_ID?.trim()
    );

    if (hasVercelBlob) {
      const pathname = `morocco-wanderers/${filename}`;
      try {
        const blob = await put(pathname, buffer, {
          access: "public",
          contentType: file.type,
        });
        return NextResponse.json({ url: blob.url, storage: "vercel-blob" });
      } catch (pubErr) {
        const msg = pubErr instanceof Error ? pubErr.message : "";
        if (/private/i.test(msg)) {
          const blob = await put(pathname, buffer, {
            access: "private",
            contentType: file.type,
          });
          return NextResponse.json({
            url: `/api/media/${blob.pathname}`,
            storage: "vercel-blob-private",
          });
        }
        throw pubErr;
      }
    }

    // Local development fallback: save into public/images/uploads
    if (process.env.NODE_ENV !== "production") {
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      await mkdir(uploadDir, { recursive: true });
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
