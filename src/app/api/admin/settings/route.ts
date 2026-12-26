import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSiteSettingsFresh, updateSiteSettingsCms } from "@/lib/cms";
import type { SiteSettings } from "@/lib/cms-types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settings = await getSiteSettingsFresh();
    return NextResponse.json({ settings });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to load site settings.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as SiteSettings;
    const settings = await updateSiteSettingsCms(body);
    return NextResponse.json({ settings });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to save site settings.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
