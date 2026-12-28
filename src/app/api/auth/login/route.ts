import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { createUserSession, getSessionCookieOptions } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation/schemas";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const rate = await checkRateLimit(
      `login:${clientIp}:${email.toLowerCase()}`,
      5,
      15 * 60 * 1000,
    );
    if (!rate.allowed) {
      throw new AppError(
        429,
        "TOO_MANY_REQUESTS",
        `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
      );
    }

    await connectToDatabase();
    const user = await UserModel.findOne({ email: email.toLowerCase() }).select(
      "+passwordHash",
    );

    if (!user) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    if (user.status !== "ACTIVE") {
      throw new AppError(403, "ACCOUNT_SUSPENDED", "This account is suspended.");
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const { rawToken, expiresAt } = await createUserSession(String(user._id), {
      userAgent: request.headers.get("user-agent") || undefined,
      ipAddress: clientIp,
    });

    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: "AUTH_LOGIN",
      resourceType: "AUTH",
      resourceId: String(user._id),
    });

    const response = NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
      },
    });

    response.cookies.set({
      ...getSessionCookieOptions(expiresAt),
      value: rawToken,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
