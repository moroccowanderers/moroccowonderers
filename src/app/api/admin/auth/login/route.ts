import { NextResponse } from "next/server";
import {
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const result = await verifyAdminCredentials(email, password);
    if (!result.ok) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(result.email);
    return NextResponse.json({ ok: true, email: result.email });
  } catch (err) {
    console.error("[Admin Login Error]", err);
    const detail = err instanceof Error ? err.message : "";

    if (detail.includes("MONGODB_URI is not set")) {
      return NextResponse.json(
        {
          error:
            "MONGODB_URI is not loaded. Restart your Next.js dev server (npm run dev) or add MONGODB_URI in Vercel Environment Variables.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV !== "production" && detail
            ? `Database error: ${detail}`
            : "Unable to connect to MongoDB Atlas. Check MONGODB_URI and Atlas Network Access (allow 0.0.0.0/0).",
      },
      { status: 500 }
    );
  }
}
