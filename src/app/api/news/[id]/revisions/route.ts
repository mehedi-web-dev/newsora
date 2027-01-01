import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema, revisionQuerySchema } from "@/lib/validation/schemas";
import { listArticleRevisions } from "@/services/revision.service";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuthenticatedUser();
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const { searchParams } = new URL(request.url);
    const query = revisionQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const result = await listArticleRevisions(validId, query, user);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
