import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema } from "@/lib/validation/schemas";
import { transitionNewsWorkflow } from "@/services/news.service";

const scheduleSchema = z.object({
  scheduledAt: z.string().datetime(),
});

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
    const { scheduledAt } = scheduleSchema.parse(body);

    const updated = await transitionNewsWorkflow(
      validId,
      "schedule",
      user,
      undefined,
      scheduledAt,
    );
    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
