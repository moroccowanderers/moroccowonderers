import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/mongodb";

export const ADMIN_COOKIE_NAME = "mw_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface AdminAuthDoc {
  _id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  updatedAt: string;
}

export interface AdminSession {
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.MONGODB_URI?.trim() ||
    "morocco-wanderers-dev-fallback-secret";
  return crypto.createHash("sha256").update(secret).digest("hex");
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function getOrBootstrapAdminDoc(): Promise<AdminAuthDoc> {
  const db = await getDb();
  const col = db.collection<AdminAuthDoc>("admin_auth");
  const existing = await col.findOne({ _id: "primary_admin" });
  if (existing) return existing;

  const defaultEmail = (
    process.env.ADMIN_EMAIL?.trim() || "moroccowanderers01@gmail.com"
  ).toLowerCase();
  const defaultPassword =
    process.env.ADMIN_PASSWORD?.trim() || "AtlasAdmin2026!";

  const salt = crypto.randomBytes(16).toString("hex");
  const doc: AdminAuthDoc = {
    _id: "primary_admin",
    email: defaultEmail,
    passwordSalt: salt,
    passwordHash: hashPassword(defaultPassword, salt),
    updatedAt: new Date().toISOString(),
  };

  await col.insertOne(doc);
  return doc;
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: true; email: string } | { ok: false }> {
  const admin = await getOrBootstrapAdminDoc();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail !== admin.email.toLowerCase()) {
    return { ok: false };
  }

  const candidateHash = hashPassword(password, admin.passwordSalt);
  if (!timingSafeEqualHex(candidateHash, admin.passwordHash)) {
    return { ok: false };
  }

  return { ok: true, email: admin.email };
}

export async function updateAdminCredentials(params: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
}): Promise<{ email: string }> {
  const admin = await getOrBootstrapAdminDoc();
  const currentHash = hashPassword(params.currentPassword, admin.passwordSalt);
  if (!timingSafeEqualHex(currentHash, admin.passwordHash)) {
    throw new Error("Current password is incorrect.");
  }

  const nextEmail = params.newEmail?.trim()
    ? params.newEmail.trim().toLowerCase()
    : admin.email;

  let nextSalt = admin.passwordSalt;
  let nextHash = admin.passwordHash;

  if (params.newPassword && params.newPassword.trim().length > 0) {
    if (params.newPassword.trim().length < 8) {
      throw new Error("New password must be at least 8 characters.");
    }
    nextSalt = crypto.randomBytes(16).toString("hex");
    nextHash = hashPassword(params.newPassword.trim(), nextSalt);
  }

  const db = await getDb();
  const col = db.collection<AdminAuthDoc>("admin_auth");
  await col.updateOne(
    { _id: "primary_admin" },
    {
      $set: {
        email: nextEmail,
        passwordSalt: nextSalt,
        passwordHash: nextHash,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  return { email: nextEmail };
}

export function createSessionToken(email: string): string {
  const payload: AdminSession = {
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed.email || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const token = createSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
