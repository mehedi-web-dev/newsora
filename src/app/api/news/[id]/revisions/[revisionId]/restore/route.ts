import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema, restoreRevisionSchema } from "@/lib/validation/schemas";
import { restoreArticleRevision } from "@/services/revision.service";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string; revisionId: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    const { id, revisionId } = await context.params;
    const validArticleId = objectIdSchema.parse(id);
    const validRevisionId = objectIdSchema.parse(revisionId);

    const rawText = await request.text();
    const parsed = rawText.trim()
      ? restoreRevisionSchema.parse(JSON.parse(rawText))
      : {};

    const result = await restoreArticleRevision(
      validArticleId,
      validRevisionId,
      user,
      parsed.reason,
    );
    return NextResponse.json({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
