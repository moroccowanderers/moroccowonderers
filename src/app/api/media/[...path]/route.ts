import { NextResponse } from "next/server";
import { get } from "@vercel/blob";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { path: segments } = await context.params;
    const pathname = segments.join("/");

    // Only serve uploaded media under our project folder
    if (!pathname || !pathname.startsWith("morocco-wanderers/")) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const result = await get(pathname, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return new NextResponse("Not Found", { status: 404 });
    }

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": result.blob.contentType || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: result.blob.etag,
      },
    });
  } catch (err) {
    console.error("[Media Proxy Error]", err);
    return new NextResponse("Not Found", { status: 404 });
  }
}
