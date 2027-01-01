import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { handleApiError } from "@/lib/security/errors";
import { analyticsQuerySchema } from "@/lib/validation/schemas";
import { getEditorialAnalyticsReport } from "@/services/analytics.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(request.url);
    const query = analyticsQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const data = await getEditorialAnalyticsReport(query, user);
    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}
