import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { AppError, handleApiError } from "@/lib/security/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication required.");
    }
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
