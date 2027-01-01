import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema } from "@/lib/validation/schemas";
import { getArticleRevisionById } from "@/services/revision.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; revisionId: string }> },
) {
  try {
    const user = await requireAuthenticatedUser();
    const { id, revisionId } = await context.params;
    const validArticleId = objectIdSchema.parse(id);
    const validRevisionId = objectIdSchema.parse(revisionId);

    const result = await getArticleRevisionById(
      validArticleId,
      validRevisionId,
      user,
    );
    return NextResponse.json({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
