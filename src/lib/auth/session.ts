import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSessionSecret } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { AppError } from "@/lib/security/errors";
import { SessionModel } from "@/models/Session";
import { UserModel } from "@/models/User";
import type { AuthUser } from "@/types/backend";

export const SESSION_COOKIE_NAME = "newsora_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");
}

export function generateRawSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export async function createUserSession(
  userId: string,
  meta?: { userAgent?: string; ipAddress?: string },
) {
  await connectToDatabase();
  const rawToken = generateRawSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await SessionModel.create({
    userId,
    tokenHash,
    expiresAt,
    userAgent: meta?.userAgent,
    ipAddress: meta?.ipAddress,
  });

  return { rawToken, expiresAt };
}

export async function revokeSessionToken(rawToken: string): Promise<void> {
  await connectToDatabase();
  const tokenHash = hashSessionToken(rawToken);
  await SessionModel.updateOne(
    { tokenHash, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  await connectToDatabase();
  const tokenHash = hashSessionToken(rawToken);
  const session = await SessionModel.findOne({
    tokenHash,
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) {
    return null;
  }

  const user = await UserModel.findById(session.userId).lean();
  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatar: user.avatar,
  };
}

export async function requireAuthenticatedUser(): Promise<AuthUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required.");
  }
  return user;
}
