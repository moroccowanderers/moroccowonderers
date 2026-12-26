import { NextResponse } from "next/server";
import {
  getAdminSession,
  setAdminSessionCookie,
  updateAdminCredentials,
} from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newEmail?: string;
      newPassword?: string;
    };

    if (!body.currentPassword) {
      return NextResponse.json(
        { error: "Current password is required." },
        { status: 400 }
      );
    }

    const updated = await updateAdminCredentials({
      currentPassword: body.currentPassword,
      newEmail: body.newEmail,
      newPassword: body.newPassword,
    });

    await setAdminSessionCookie(updated.email);
    return NextResponse.json({ ok: true, email: updated.email });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update credentials.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
