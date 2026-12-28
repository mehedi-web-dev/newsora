import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  revokeSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);

    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const user = await getAuthenticatedUser();

    if (rawToken) {
      await revokeSessionToken(rawToken);
    }

    if (user) {
      await recordAuditLog({
        actorId: user.id,
        actorRole: user.role,
        action: "AUTH_LOGOUT",
        resourceType: "AUTH",
        resourceId: user.id,
      });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
