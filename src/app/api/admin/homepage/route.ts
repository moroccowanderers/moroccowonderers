import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getHomepageContentFresh, updateHomepageContentCms } from "@/lib/cms";
import type { HomepageContent } from "@/lib/cms-types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const homepage = await getHomepageContentFresh();
    return NextResponse.json({ homepage });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to load homepage content.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as HomepageContent;
    const homepage = await updateHomepageContentCms(body);
    return NextResponse.json({ homepage });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to save homepage content.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
