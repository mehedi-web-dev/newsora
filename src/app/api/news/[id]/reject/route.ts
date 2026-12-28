import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema, rejectNewsSchema } from "@/lib/validation/schemas";
import { transitionNewsWorkflow } from "@/services/news.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const body = await request.json();
    const { reason } = rejectNewsSchema.parse(body);

    const updated = await transitionNewsWorkflow(validId, "reject", user, reason);
    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
