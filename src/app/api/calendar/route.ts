import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { handleApiError } from "@/lib/security/errors";
import { calendarQuerySchema } from "@/lib/validation/schemas";
import { getEditorialCalendarEvents } from "@/services/calendar.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(request.url);
    const query = calendarQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const data = await getEditorialCalendarEvents(query, user);
    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}
