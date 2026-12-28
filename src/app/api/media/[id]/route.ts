import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema } from "@/lib/validation/schemas";
import { deleteMediaRecord } from "@/services/media.service";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);

    const result = await deleteMediaRecord(validId, user);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
